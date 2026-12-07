import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText, type LanguageModel } from "ai";
import { createHmac } from "node:crypto";
import { redactPersonalDetails } from "@/lib/ai-input-sanitizer";
import { getPrismaClient } from "@/lib/db";
import { runProviderFailover } from "@/lib/provider-failover";

export const aiProviders = [
  { id: "gemini", label: "Gemini", baseURL: "https://generativelanguage.googleapis.com/v1beta/openai", envKey: "GEMINI_API_KEY" },
  { id: "openai", label: "OpenAI", baseURL: "https://api.openai.com/v1", envKey: "OPENAI_API_KEY" },
  { id: "claude", label: "Claude", baseURL: null, envKey: "ANTHROPIC_API_KEY" },
  { id: "deepseek", label: "DeepSeek", baseURL: "https://api.deepseek.com/v1", envKey: "DEEPSEEK_API_KEY" },
  { id: "groq", label: "Groq", baseURL: "https://api.groq.com/openai/v1", envKey: "GROQ_API_KEY" },
  { id: "openrouter", label: "OpenRouter", baseURL: "https://openrouter.ai/api/v1", envKey: "OPENROUTER_API_KEY" },
  { id: "xai", label: "xAI", baseURL: "https://api.x.ai/v1", envKey: "XAI_API_KEY" },
  { id: "mistral", label: "Mistral", baseURL: "https://api.mistral.ai/v1", envKey: "MISTRAL_API_KEY" },
  { id: "vercel-gateway", label: "Vercel AI Gateway", baseURL: "https://ai-gateway.vercel.sh/v1", envKey: "AI_GATEWAY_API_KEY" },
] as const;

export type AIProviderId = (typeof aiProviders)[number]["id"];
export type AIService = "chatbot" | "translation";
type ProviderSettings = { enabled?: boolean; model?: string; inputCostPerMillion?: number | null; outputCostPerMillion?: number | null };

export type AIResult = {
  text: string;
  provider: AIProviderId;
  model: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number | null;
  durationMs: number;
};

function validProvider(value: string): value is AIProviderId {
  return aiProviders.some((provider) => provider.id === value);
}

function isSettings(value: unknown): value is ProviderSettings {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

export function providerEnvironmentKey(providerId: AIProviderId) {
  const provider = aiProviders.find((item) => item.id === providerId)!;
  return process.env[provider.envKey] || (providerId === "vercel-gateway" ? process.env.VERCEL_OIDC_TOKEN : "") || "";
}

export function hasProviderEnvironmentKey(providerId: AIProviderId) {
  return Boolean(providerEnvironmentKey(providerId));
}

async function getProvider(providerId: AIProviderId) {
  const db = getPrismaClient();
  const config = await db.integrationConfig.findUnique({ where: { key: `ai-provider:${providerId}` } });
  const settings = isSettings(config?.settings) ? config.settings : {};
  const apiKey = providerEnvironmentKey(providerId);
  const model = (typeof settings.model === "string" && settings.model) || (providerId === "vercel-gateway" ? process.env.AI_GATEWAY_MODEL || "" : "");
  return {
    apiKey,
    enabled: settings.enabled !== false,
    model,
    inputCostPerMillion: typeof settings.inputCostPerMillion === "number" ? settings.inputCostPerMillion : null,
    outputCostPerMillion: typeof settings.outputCostPerMillion === "number" ? settings.outputCostPerMillion : null,
  };
}

function createModel(providerId: AIProviderId, model: string, apiKey: string): LanguageModel {
  const definition = aiProviders.find((provider) => provider.id === providerId)!;
  if (providerId === "claude") return createAnthropic({ apiKey })(model);
  return createOpenAICompatible({ name: providerId, baseURL: definition.baseURL!, apiKey }).chatModel(model);
}

async function routeFor(service: AIService) {
  const db = getPrismaClient();
  const route = await db.aIServiceRoute.findUnique({ where: { service } });
  if (!route) {
    if (hasProviderEnvironmentKey("vercel-gateway")) return ["vercel-gateway"] as AIProviderId[];
    return [];
  }
  const configured = [route.primaryProvider, ...(route.fallbackProvider ? [route.fallbackProvider] : [])];
  return [...new Set(configured.filter(validProvider))];
}

async function writeUsage(service: AIService | "connection-test", result: AIResult, succeeded: boolean) {
  try {
    await getPrismaClient().aIUsageRecord.create({ data: {
      service, provider: result.provider, model: result.model, inputTokens: result.inputTokens,
      outputTokens: result.outputTokens, estimatedCostUsd: result.estimatedCostUsd,
      durationMs: result.durationMs, succeeded,
    } });
  } catch {
    // Usage telemetry must never break a customer or CMS request; prompts and secrets are not logged.
  }
}

async function consumeTranslationBudget() {
  const secret = process.env.ADMIN_AUTH_SECRET;
  if (!secret || secret.length < 32) return false;
  const db = getPrismaClient();
  const now = new Date();
  const windowMs = 60 * 60 * 1000;
  const bucket = Math.floor(now.getTime() / windowMs);
  const key = createHmac("sha256", secret).update(`ai-runtime:translation:${bucket}`).digest("hex");
  const expiresAt = new Date((bucket + 1) * windowMs);
  const rows = await db.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "AuthRateLimit" ("key", "count", "windowEndsAt") VALUES (${key}, 1, ${expiresAt})
    ON CONFLICT ("key") DO UPDATE SET "count" = LEAST("AuthRateLimit"."count" + 1, 101)
    RETURNING "count"
  `;
  return (rows[0]?.count ?? 101) <= 100;
}

async function execute(providerId: AIProviderId, prompt: string, maxOutputTokens: number, timeoutMs: number, system?: string) {
  const config = await getProvider(providerId);
  if (!config.enabled || !config.apiKey || !config.model) throw new Error("AI_PROVIDER_UNAVAILABLE");
  const startedAt = Date.now();
  const response = await generateText({
    model: createModel(providerId, config.model, config.apiKey),
    ...(system ? { system } : {}),
    prompt: redactPersonalDetails(prompt),
    maxOutputTokens: Math.max(1, Math.min(maxOutputTokens, 5000)),
    maxRetries: 0,
    abortSignal: AbortSignal.timeout(timeoutMs),
  });
  const inputTokens = response.usage.inputTokens ?? 0;
  const outputTokens = response.usage.outputTokens ?? 0;
  const ratesAvailable = config.inputCostPerMillion !== null && config.outputCostPerMillion !== null;
  const estimatedCostUsd = ratesAvailable
    ? (inputTokens * config.inputCostPerMillion! + outputTokens * config.outputCostPerMillion!) / 1_000_000
    : null;
  return {
    text: response.text,
    provider: providerId,
    model: config.model,
    inputTokens,
    outputTokens,
    estimatedCostUsd,
    durationMs: Date.now() - startedAt,
  } satisfies AIResult;
}

function mayRetryProvider(error: unknown) {
  if (!error || typeof error !== "object") return true;
  const status = "statusCode" in error ? Number(error.statusCode) : "status" in error ? Number(error.status) : undefined;
  if (!Number.isFinite(status)) return true;
  return status === 408 || status === 409 || status === 429 || (status ?? 0) >= 500;
}

export async function runAIService(service: AIService, prompt: string, maxOutputTokens = 500, system?: string): Promise<AIResult> {
  if (service === "translation" && !await consumeTranslationBudget()) throw new Error("AI_RATE_LIMITED");
  const candidates = await routeFor(service);
  if (!candidates.length) throw new Error("AI_NOT_CONFIGURED");
  try {
    const result = await runProviderFailover(candidates, (providerId) => execute(providerId as AIProviderId, prompt, maxOutputTokens, 5_000, system), mayRetryProvider);
    await writeUsage(service, result, true);
    return result;
  } catch {
    throw new Error("AI_UNAVAILABLE");
  }
}

export async function testAIProvider(providerId: AIProviderId, modelOverride?: string): Promise<AIResult> {
  const config = await getProvider(providerId);
  if (modelOverride && modelOverride !== config.model) {
    const db = getPrismaClient();
    const saved = await db.integrationConfig.findUnique({ where: { key: `ai-provider:${providerId}` } });
    const settings = isSettings(saved?.settings) ? saved.settings : {};
    const apiKey = config.apiKey;
    if (!apiKey) throw new Error("AI_PROVIDER_UNAVAILABLE");
    const startedAt = Date.now();
    const response = await generateText({ model: createModel(providerId, modelOverride, apiKey), prompt: "Reply with the single word OK.", maxOutputTokens: 8, maxRetries: 0, abortSignal: AbortSignal.timeout(12_000) });
    const inputTokens = response.usage.inputTokens ?? 0;
    const outputTokens = response.usage.outputTokens ?? 0;
    const inputRate = typeof settings.inputCostPerMillion === "number" ? settings.inputCostPerMillion : null;
    const outputRate = typeof settings.outputCostPerMillion === "number" ? settings.outputCostPerMillion : null;
    return { text: response.text.slice(0, 40), provider: providerId, model: modelOverride, inputTokens, outputTokens, estimatedCostUsd: inputRate !== null && outputRate !== null ? (inputTokens * inputRate + outputTokens * outputRate) / 1_000_000 : null, durationMs: Date.now() - startedAt };
  }
  const result = await execute(providerId, "Reply with the single word OK.", 8, 12_000);
  return { ...result, text: result.text.slice(0, 40) };
}

export async function configuredAIProviders() {
  const db = getPrismaClient();
  const [configs, routes, usage] = await Promise.all([
    db.integrationConfig.findMany({ where: { key: { startsWith: "ai-provider:" } } }),
    db.aIServiceRoute.findMany(),
    db.aIUsageRecord.findMany({ orderBy: { createdAt: "desc" }, take: 10, select: { id: true, service: true, provider: true, model: true, inputTokens: true, outputTokens: true, estimatedCostUsd: true, durationMs: true, succeeded: true, createdAt: true } }),
  ]);
  const byKey = new Map(configs.map((item) => [item.key, item]));
  const providers = aiProviders.map((provider) => {
    const config = byKey.get(`ai-provider:${provider.id}`);
    const settings = isSettings(config?.settings) ? config.settings : {};
    const hasEnvironmentKey = Boolean(providerEnvironmentKey(provider.id));
    return {
      id: provider.id,
      label: provider.label,
      enabled: settings.enabled !== false,
      model: typeof settings.model === "string" ? settings.model : provider.id === "vercel-gateway" ? process.env.AI_GATEWAY_MODEL ?? "" : "",
      hasKey: hasEnvironmentKey,
      usesEnvironment: hasEnvironmentKey,
      environmentVariable: provider.envKey,
      inputCostPerMillion: typeof settings.inputCostPerMillion === "number" ? settings.inputCostPerMillion : null,
      outputCostPerMillion: typeof settings.outputCostPerMillion === "number" ? settings.outputCostPerMillion : null,
    };
  });
  return {
    providers,
    routes: routes.map(({ service, primaryProvider, fallbackProvider }) => ({ service, primaryProvider, fallbackProvider })),
    usage,
  };
}

export async function hasUsableAIProvider(service: AIService) {
  try {
    for (const providerId of await routeFor(service)) {
      try {
      const config = await getProvider(providerId);
      if (config.enabled && config.apiKey && config.model) return true;
      } catch { continue; }
    }
  } catch { return false; }
  return false;
}

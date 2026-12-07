import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { consumeAIIntegrationAttempt } from "@/lib/admin-integration-rate-limit";
import { verifyAdminPassword } from "@/lib/admin-password";
import { configuredAIProviders, aiProviders, hasProviderEnvironmentKey, testAIProvider, type AIProviderId } from "@/lib/ai-providers";
import { getClientAddress } from "@/lib/client-address";
import { getPrismaClient } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const providerIds = new Set<string>(aiProviders.map(({ id }) => id));
const modelPattern = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$/;

function isProvider(value: unknown): value is AIProviderId {
  return typeof value === "string" && providerIds.has(value);
}

function responseError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

async function requireSuperAdmin(request: NextRequest, sameOrigin: boolean) {
  const authorized = await authorizeAdminRequest(request, sameOrigin);
  if (authorized instanceof NextResponse) return { response: authorized };
  try {
    const user = await getPrismaClient().user.findUnique({
      where: { id: authorized.userId },
      select: { passwordHash: true, isActive: true, sessionVersion: true, roles: { select: { role: { select: { name: true } } } } },
    });
    if (!user?.isActive || user.sessionVersion !== authorized.sessionVersion || !user.roles.some(({ role }) => role.name === "SUPER_ADMIN")) {
      return { response: responseError("Fitur ini hanya dapat dikelola Super Admin.", 403) };
    }
    return { authorized, user };
  } catch {
    return { response: responseError("Layanan pengaturan sedang tidak tersedia.", 503) };
  }
}

export async function GET(request: NextRequest) {
  const access = await requireSuperAdmin(request, false);
  if ("response" in access) return access.response;
  try {
    const data = await configuredAIProviders();
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store", "Pragma": "no-cache" } });
  } catch {
    return responseError("Pengaturan integrasi AI belum dapat dibaca.", 503);
  }
}

export async function POST(request: NextRequest) {
  const access = await requireSuperAdmin(request, true);
  if ("response" in access) return access.response;
  const secret = process.env.ADMIN_AUTH_SECRET;
  if (!secret || secret.length < 32) return responseError("Konfigurasi keamanan admin belum siap.", 503);

  const db = getPrismaClient();
  try {
    if (!await consumeAIIntegrationAttempt(db, access.authorized.userId, getClientAddress(request.headers), secret)) {
      return responseError("Terlalu banyak tindakan integrasi AI. Coba kembali dalam 15 menit.", 429);
    }
  } catch {
    return responseError("Layanan pengaturan sedang tidak tersedia.", 503);
  }

  let body: Record<string, unknown>;
  try {
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 16_384) return responseError("Permintaan terlalu besar.", 413);
    const reader = request.body?.getReader();
    if (!reader) return responseError("Data integrasi tidak valid.", 400);
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > 16_384) {
        await reader.cancel();
        return responseError("Permintaan terlalu besar.", 413);
      }
      chunks.push(value);
    }
    const raw = Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString("utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid body");
    body = parsed as Record<string, unknown>;
  } catch {
    return responseError("Data integrasi tidak valid.", 400);
  }

  const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
  if (currentPassword.length < 1 || currentPassword.length > 128 || !verifyAdminPassword(currentPassword, access.user.passwordHash)) {
    return responseError("Kata sandi tidak cocok. Perubahan tidak disimpan.", 401);
  }

  const action = body.action;
  if (action === "save-provider") {
    const provider = body.provider;
    const model = typeof body.model === "string" ? body.model.trim() : "";
    if (!isProvider(provider) || !modelPattern.test(model)) return responseError("Pilih provider dan ID model yang valid.", 422);
    if ("apiKey" in body) return responseError("API key dikelola melalui secret environment server, bukan dashboard.", 422);
    if (body.enabled !== undefined && typeof body.enabled !== "boolean") return responseError("Status provider tidak valid.", 422);
    const existing = await db.integrationConfig.findUnique({ where: { key: `ai-provider:${provider}` } });
    const asRate = (value: unknown, oldValue: unknown) => {
      if (value === undefined) return typeof oldValue === "number" ? oldValue : null;
      if (value === null || value === "") return null;
      const rate = typeof value === "number" ? value : Number(value);
      return Number.isFinite(rate) && rate >= 0 && rate <= 100_000 ? rate : undefined;
    };
    const previous = existing?.settings && typeof existing.settings === "object" ? existing.settings as Record<string, unknown> : {};
    const inputCostPerMillion = asRate(body.inputCostPerMillion, previous.inputCostPerMillion);
    const outputCostPerMillion = asRate(body.outputCostPerMillion, previous.outputCostPerMillion);
    if (inputCostPerMillion === undefined || outputCostPerMillion === undefined) return responseError("Biaya per satu juta token harus angka nol atau lebih.", 422);
    try {
      await db.$transaction(async (tx) => {
        await tx.integrationConfig.upsert({
          where: { key: `ai-provider:${provider}` },
          create: { key: `ai-provider:${provider}`, settings: { model, enabled: body.enabled !== false, inputCostPerMillion, outputCostPerMillion } },
          update: { settings: { model, enabled: body.enabled !== false, inputCostPerMillion, outputCostPerMillion } },
        });
        await tx.auditLog.create({ data: { userId: access.authorized.userId, action: "AI_PROVIDER_SETTINGS_UPDATED", entityType: "AI_PROVIDER", entityId: provider, metadata: { provider } } });
      });
      return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    } catch {
      return responseError("Pengaturan provider tidak dapat disimpan.", 503);
    }
  }

  if (action === "save-route") {
    const service = body.service;
    const primaryProvider = body.primaryProvider;
    const fallbackProvider = body.fallbackProvider === "" || body.fallbackProvider === null ? null : body.fallbackProvider;
    if ((service !== "chatbot" && service !== "translation") || !isProvider(primaryProvider) || (fallbackProvider !== null && !isProvider(fallbackProvider)) || fallbackProvider === primaryProvider) {
      return responseError("Provider utama atau cadangan tidak valid.", 422);
    }
    try {
      const providerRecords = await db.integrationConfig.findMany({ where: { key: { in: [`ai-provider:${primaryProvider}`, ...(fallbackProvider ? [`ai-provider:${fallbackProvider}`] : [])] } } });
      const enabled = new Set(providerRecords.filter((record) => record.settings && typeof record.settings === "object" && (record.settings as { enabled?: unknown }).enabled !== false).map((record) => record.key.slice("ai-provider:".length)));
      const ready = new Set([primaryProvider, ...(fallbackProvider ? [fallbackProvider] : [])].filter((provider) => isProvider(provider) && enabled.has(provider) && hasProviderEnvironmentKey(provider)));
      if (!ready.has(primaryProvider) || (fallbackProvider && !ready.has(fallbackProvider))) return responseError("Pasang secret provider pada environment server, pilih model, dan aktifkan provider sebelum menjadikannya rute.", 422);
      await db.$transaction(async (tx) => {
        await tx.aIServiceRoute.upsert({ where: { service }, create: { service, primaryProvider, fallbackProvider }, update: { primaryProvider, fallbackProvider } });
        await tx.auditLog.create({ data: { userId: access.authorized.userId, action: "AI_SERVICE_ROUTE_UPDATED", entityType: "AI_SERVICE_ROUTE", entityId: service, metadata: { service, primaryProvider, fallbackProvider } } });
      });
      return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    } catch {
      return responseError("Rute layanan AI tidak dapat disimpan.", 503);
    }
  }

  if (action === "test-connection") {
    const provider = body.provider;
    if (!isProvider(provider)) return responseError("Provider tidak valid.", 422);
    const model = typeof body.model === "string" ? body.model.trim() : undefined;
    if (model !== undefined && !modelPattern.test(model)) return responseError("ID model tidak valid.", 422);
    const testStartedAt = Date.now();
    try {
      const result = await testAIProvider(provider, model);
      await db.$transaction(async (tx) => {
        await tx.aIUsageRecord.create({ data: { service: "connection-test", provider: result.provider, model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, estimatedCostUsd: result.estimatedCostUsd, durationMs: result.durationMs, succeeded: true } });
        await tx.auditLog.create({ data: { userId: access.authorized.userId, action: "AI_PROVIDER_CONNECTION_TESTED", entityType: "AI_PROVIDER", entityId: provider, metadata: { provider, success: true } } });
      });
      return NextResponse.json({ ok: true, provider, model: result.model, durationMs: result.durationMs, inputTokens: result.inputTokens, outputTokens: result.outputTokens, estimatedCostUsd: result.estimatedCostUsd }, { headers: { "Cache-Control": "no-store" } });
    } catch {
      await db.$transaction([
        db.aIUsageRecord.create({ data: { service: "connection-test", provider, model: model ?? "unknown", inputTokens: 0, outputTokens: 0, estimatedCostUsd: null, durationMs: Date.now() - testStartedAt, succeeded: false } }),
        db.auditLog.create({ data: { userId: access.authorized.userId, action: "AI_PROVIDER_CONNECTION_TESTED", entityType: "AI_PROVIDER", entityId: provider, metadata: { provider, success: false } } }),
      ]).catch(() => undefined);
      return responseError("Koneksi gagal. Periksa kredensial, model, atau status provider; secret dan respons provider tidak disimpan.", 502);
    }
  }

  return responseError("Tindakan integrasi tidak dikenal.", 400);
}

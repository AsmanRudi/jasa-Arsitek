/**
 * Resolves the canonical public origin from trusted deployment configuration.
 * Never infer it from a request Host header, which may be attacker controlled.
 */
export function getPublicSiteUrl(): URL | undefined {
  const configuredOrigin = process.env.APP_URL?.trim();
  const vercelProductionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const candidate = configuredOrigin || (vercelProductionHost ? `https://${vercelProductionHost}` : undefined);

  if (!candidate) return undefined;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" && process.env.NODE_ENV === "production") return undefined;
    if (url.username || url.password || url.search || url.hash) return undefined;
    return new URL(url.origin);
  } catch {
    return undefined;
  }
}

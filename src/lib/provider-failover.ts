export async function runProviderFailover<T>(
  candidates: readonly string[],
  run: (provider: string) => Promise<T>,
  retryable: (error: unknown) => boolean = () => true,
) {
  let lastError: unknown;
  let attempted = 0;
  for (const provider of candidates.slice(0, 2)) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      attempted += 1;
      try { return await run(provider); }
      catch (error) {
        lastError = error;
        if (attempt > 0 || !retryable(error)) break;
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }
  }
  if (!attempted) throw new Error("AI_NOT_CONFIGURED");
  throw lastError instanceof Error ? lastError : new Error("AI_UNAVAILABLE");
}

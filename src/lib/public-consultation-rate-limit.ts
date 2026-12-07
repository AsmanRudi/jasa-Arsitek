import { createHmac } from "node:crypto";
import { getPrismaClient } from "@/lib/db";

export async function consumePublicConsultationBudget(address: string) {
  const secret = process.env.CHAT_SESSION_SECRET || process.env.ADMIN_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("Rate limit secret is not configured.");
  const now = Date.now();
  const addressHash = createHmac("sha256", secret).update(address).digest("hex");
  const windows = [
    [`consultation:ip:${addressHash}:${Math.floor(now / 600_000)}`, 5, 600_000],
    [`consultation:daily:${addressHash}:${Math.floor(now / 86_400_000)}`, 20, 86_400_000],
  ] as const;
  const db = getPrismaClient();
  for (const [key, limit, duration] of windows) {
    const rows = await db.$queryRaw<{ count: number }[]>`INSERT INTO "ChatRateLimit" ("key", "count", "expiresAt") VALUES (${key}, 1, ${new Date(now + duration)}) ON CONFLICT ("key") DO UPDATE SET "count" = "ChatRateLimit"."count" + 1 RETURNING "count"`;
    if (rows[0].count > limit) return false;
  }
  await db.$executeRaw`DELETE FROM "ChatRateLimit" WHERE "expiresAt" < NOW()`;
  return true;
}

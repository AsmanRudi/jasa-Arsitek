import { createHmac } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";

const windowMs = 15 * 60 * 1000;
const attemptLimit = 20;

export async function consumeAIIntegrationAttempt(prisma: PrismaClient, userId: string, address: string, secret: string) {
  const now = new Date();
  const bucket = Math.floor(now.getTime() / windowMs);
  const key = createHmac("sha256", secret).update(`ai-integration:${userId}:${address}:${bucket}`).digest("hex");
  const expiresAt = new Date((bucket + 1) * windowMs);
  const rows = await prisma.$transaction(async (transaction) => {
    await transaction.$executeRaw`DELETE FROM "AuthRateLimit" WHERE "windowEndsAt" <= ${now}`;
    return transaction.$queryRaw<Array<{ count: number }>>`
      INSERT INTO "AuthRateLimit" ("key", "count", "windowEndsAt") VALUES (${key}, 1, ${expiresAt})
      ON CONFLICT ("key") DO UPDATE SET "count" = LEAST("AuthRateLimit"."count" + 1, ${attemptLimit + 1})
      RETURNING "count"
    `;
  });
  return (rows[0]?.count ?? attemptLimit + 1) <= attemptLimit;
}

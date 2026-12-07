import { createHmac } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";

const windowMs = 15 * 60 * 1000;
const accountLimit = 10;
const addressLimit = 30;

function bucketKey(secret: string, scope: "account" | "address", value: string) {
  return createHmac("sha256", secret).update(`${scope}:${value}`).digest("hex");
}

async function consumeBucket(prisma: Pick<PrismaClient, "$queryRaw">, key: string, now: Date) {
  const expiresAt = new Date(now.getTime() + windowMs);
  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "AuthRateLimit" ("key", "count", "windowEndsAt")
    VALUES (${key}, 1, ${expiresAt})
    ON CONFLICT ("key") DO UPDATE
    SET "count" = CASE
          WHEN "AuthRateLimit"."windowEndsAt" <= ${now} THEN 1
          ELSE LEAST("AuthRateLimit"."count" + 1, ${addressLimit + 1})
        END,
        "windowEndsAt" = CASE
          WHEN "AuthRateLimit"."windowEndsAt" <= ${now} THEN ${expiresAt}
          ELSE "AuthRateLimit"."windowEndsAt"
        END
    RETURNING "count"
  `;
  return rows[0]?.count ?? addressLimit + 1;
}

export async function consumeAdminLoginAttempt(
  prisma: PrismaClient,
  email: string,
  address: string,
  secret: string,
) {
  const now = new Date();
  const accountKey = bucketKey(secret, "account", email);
  const addressKey = bucketKey(secret, "address", address);

  return prisma.$transaction(async (transaction) => {
    await transaction.$executeRaw`DELETE FROM "AuthRateLimit" WHERE "windowEndsAt" <= ${now}`;
    const accountCount = await consumeBucket(transaction, accountKey, now);
    const addressCount = await consumeBucket(transaction, addressKey, now);
    return accountCount <= accountLimit && addressCount <= addressLimit;
  });
}

export async function clearAdminLoginAttempts(
  prisma: PrismaClient,
  email: string,
  address: string,
  secret: string,
) {
  await prisma.authRateLimit.deleteMany({
    where: {
      key: { in: [bucketKey(secret, "account", email), bucketKey(secret, "address", address)] },
    },
  });
}

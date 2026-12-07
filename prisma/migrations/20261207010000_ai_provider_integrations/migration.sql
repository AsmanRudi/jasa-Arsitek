ALTER TABLE "IntegrationConfig"
  ADD COLUMN "encryptedSecret" TEXT,
  ADD COLUMN "secretIv" VARCHAR(24),
  ADD COLUMN "secretAuthTag" VARCHAR(32);

CREATE TABLE "AIServiceRoute" (
  "service" VARCHAR(24) NOT NULL,
  "primaryProvider" VARCHAR(32) NOT NULL,
  "fallbackProvider" VARCHAR(32),
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AIServiceRoute_pkey" PRIMARY KEY ("service")
);

CREATE TABLE "AIUsageRecord" (
  "id" TEXT NOT NULL,
  "service" VARCHAR(24) NOT NULL,
  "provider" VARCHAR(32) NOT NULL,
  "model" VARCHAR(160) NOT NULL,
  "inputTokens" INTEGER NOT NULL DEFAULT 0,
  "outputTokens" INTEGER NOT NULL DEFAULT 0,
  "estimatedCostUsd" DOUBLE PRECISION,
  "durationMs" INTEGER NOT NULL,
  "succeeded" BOOLEAN NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AIUsageRecord_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AIUsageRecord_service_createdAt_idx" ON "AIUsageRecord"("service", "createdAt");
CREATE INDEX "AIUsageRecord_provider_createdAt_idx" ON "AIUsageRecord"("provider", "createdAt");

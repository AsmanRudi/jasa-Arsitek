CREATE TABLE "SitePageContent" (
    "id" TEXT NOT NULL,
    "pageKey" TEXT NOT NULL,
    "locale" VARCHAR(5) NOT NULL,
    "content" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SitePageContent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SitePageContent_pageKey_locale_key" ON "SitePageContent"("pageKey", "locale");
CREATE INDEX "SitePageContent_pageKey_idx" ON "SitePageContent"("pageKey");

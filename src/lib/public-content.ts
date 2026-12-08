import { getPrismaClient } from "@/lib/db";
import type { ContentKind } from "@/lib/admin-content";

export type PublishedContent = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  authorName: string;
  publishedAt: string | null;
  images: { url: string; altText: string }[];
};

let databaseUnavailableLogged = false;

function logPublicContentError(context: string, error: unknown) {
  if (typeof error === "object" && error !== null && "code" in error && error.code === "P1001") {
    if (!databaseUnavailableLogged) {
      console.warn("Public content is using fallback data because PostgreSQL is unavailable.");
      databaseUnavailableLogged = true;
    }
    return;
  }

  console.error(context, error);
}

export async function getPublicPageCopy(pageKey: string, locale: "id" | "en"): Promise<Record<string, string>> {
  if (!process.env.DATABASE_URL) return {};
  try {
    const row = await getPrismaClient().sitePageContent.findUnique({ where: { pageKey_locale: { pageKey, locale } }, select: { content: true } });
    if (!row || !row.content || typeof row.content !== "object" || Array.isArray(row.content)) return {};
    return Object.fromEntries(Object.entries(row.content).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
  } catch (error) {
    logPublicContentError(`Unable to load public ${pageKey} copy.`, error);
    return {};
  }
}

export async function getPublishedContent(kind: ContentKind, locale: "id" | "en"): Promise<PublishedContent[]> {
  if (!process.env.DATABASE_URL) return [];

  try {
    const items = await getPrismaClient().contentItem.findMany({
      where: {
        kind,
        status: "PUBLISHED",
        ...(kind === "TESTIMONIAL" ? { clientPublicationConsent: true } : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      include: {
        translations: { where: { locale: { in: [locale, "id"] } } },
        media: { orderBy: { position: "asc" }, include: { media: true } },
      },
    });

    return items.flatMap((item) => {
      const translation = item.translations.find((entry) => entry.locale === locale)
        ?? item.translations.find((entry) => entry.locale === "id");
      if (!translation) return [];
      return [{
        id: item.id,
        slug: item.slug,
        title: translation.title,
        summary: translation.summary ?? "",
        body: translation.body ?? "",
        category: item.category ?? "",
        authorName: translation.authorName ?? "",
        publishedAt: item.publishedAt?.toISOString() ?? null,
        images: item.media.map(({ media }) => ({ url: media.publicUrl, altText: media.altText ?? translation.altText ?? translation.title })),
      }];
    });
  } catch (error) {
    logPublicContentError(`Unable to load published ${kind.toLowerCase()} content.`, error);
    return [];
  }
}

import type { MetadataRoute } from "next";
import { getArticles } from "@/features/public/articles";
import { portfolioReferences } from "@/features/public/portfolio-references";
import { serviceSlugs } from "@/features/public/services";
import { getPublicSiteUrl } from "@/lib/site-url";
import { getPublishedContent } from "@/lib/public-content";

export const dynamic = "force-dynamic";

const pages = ["", "about", "services", "construction", "pricing", "portfolio", "insights", "faq", "contact", "testimonials", "pbg-slf", "privacy", "terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getPublicSiteUrl()?.origin;
  if (!baseUrl) return [];

  const [articlesId, articlesEn, portfolioId, portfolioEn] = await Promise.all([
    getPublishedContent("ARTICLE", "id"),
    getPublishedContent("ARTICLE", "en"),
    getPublishedContent("RENOVATION", "id"),
    getPublishedContent("RENOVATION", "en"),
  ]);
  const published = {
    id: { articles: articlesId, portfolio: portfolioId },
    en: { articles: articlesEn, portfolio: portfolioEn },
  };
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of ["id", "en"] as const) {
    for (const page of pages) {
      const path = `/${locale}${page ? `/${page}` : ""}`;
      entries.push({ url: `${baseUrl}${path}`, alternates: { languages: { id: `${baseUrl}/id${page ? `/${page}` : ""}`, en: `${baseUrl}/en${page ? `/${page}` : ""}` } } });
    }
    for (const slug of serviceSlugs) {
      entries.push({ url: `${baseUrl}/${locale}/services/${slug}`, alternates: { languages: { id: `${baseUrl}/id/services/${slug}`, en: `${baseUrl}/en/services/${slug}` } } });
    }

    const cmsPortfolio = published[locale].portfolio;
    if (cmsPortfolio.length) {
      for (const item of cmsPortfolio) {
        entries.push({ url: `${baseUrl}/${locale}/portfolio/${item.slug}`, alternates: { languages: { id: `${baseUrl}/id/portfolio/${item.slug}`, en: `${baseUrl}/en/portfolio/${item.slug}` } } });
      }
    } else {
      const otherLocale = locale === "id" ? "en" : "id";
      for (const [index, item] of portfolioReferences[locale].entries()) {
        const alternate = portfolioReferences[otherLocale][index];
        entries.push({ url: `${baseUrl}/${locale}/portfolio/${item.slug}`, alternates: { languages: { id: `${baseUrl}/id/portfolio/${locale === "id" ? item.slug : alternate.slug}`, en: `${baseUrl}/en/portfolio/${locale === "en" ? item.slug : alternate.slug}` } } });
      }
    }

    const cmsArticles = published[locale].articles;
    if (cmsArticles.length) {
      for (const article of cmsArticles) {
        entries.push({ url: `${baseUrl}/${locale}/insights/${article.slug}`, lastModified: article.publishedAt ?? undefined, alternates: { languages: { id: `${baseUrl}/id/insights/${article.slug}`, en: `${baseUrl}/en/insights/${article.slug}` } } });
      }
      continue;
    }

    const otherLocale = locale === "id" ? "en" : "id";
    for (const [index, article] of getArticles(locale).entries()) {
      const alternate = getArticles(otherLocale)[index];
      entries.push({ url: `${baseUrl}/${locale}/insights/${article.slug}`, lastModified: new Date(`${article.date}T12:00:00Z`), alternates: { languages: { id: `${baseUrl}/id/insights/${locale === "id" ? article.slug : alternate.slug}`, en: `${baseUrl}/en/insights/${locale === "en" ? article.slug : alternate.slug}` } } });
    }
  }

  return entries;
}

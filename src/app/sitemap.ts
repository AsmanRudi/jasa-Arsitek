import type { MetadataRoute } from "next";
import { getArticles } from "@/features/public/articles";
import { portfolioReferences } from "@/features/public/portfolio-references";
import { serviceSlugs } from "@/features/public/services";

const baseUrl = (process.env.APP_URL || "https://ruangreka.example").replace(/\/$/, "");
const pages = ["", "about", "services", "portfolio", "insights", "faq", "contact", "testimonials", "privacy", "terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of ["id", "en"] as const) {
    for (const page of pages) entries.push({ url: `${baseUrl}/${locale}${page ? `/${page}` : ""}`, alternates: { languages: { id: `${baseUrl}/id${page ? `/${page}` : ""}`, en: `${baseUrl}/en${page ? `/${page}` : ""}` } } });
    for (const slug of serviceSlugs) entries.push({ url: `${baseUrl}/${locale}/services/${slug}`, alternates: { languages: { id: `${baseUrl}/id/services/${slug}`, en: `${baseUrl}/en/services/${slug}` } } });
    for (const item of portfolioReferences[locale]) entries.push({ url: `${baseUrl}/${locale}/portfolio/${item.slug}`, alternates: { languages: { id: `${baseUrl}/id/portfolio/${item.slug}`, en: `${baseUrl}/en/portfolio/${item.slug}` } } });
    for (const [index, article] of getArticles(locale).entries()) {
      const indonesianSlug = getArticles("id")[index].slug;
      const englishSlug = getArticles("en")[index].slug;
      entries.push({ url: `${baseUrl}/${locale}/insights/${article.slug}`, lastModified: new Date(`${article.date}T12:00:00Z`), alternates: { languages: { id: `${baseUrl}/id/insights/${indonesianSlug}`, en: `${baseUrl}/en/insights/${englishSlug}` } } });
    }
  }
  return entries;
}

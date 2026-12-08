import type { Metadata } from "next";
import { PublicPageFrame } from "@/components/public-page-frame";
import { InsightsBrowser } from "@/components/insights-browser";
import { fromPublishedContent, getArticles } from "@/features/public/articles";
import { getPublicPageCopy, getPublishedContent } from "@/lib/public-content";

export const dynamic = "force-dynamic";

type InsightsPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: InsightsPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "Insights on Architecture & Interiors", description: "Practical notes on architecture, interiors, planning, and renovation." }
    : { title: "Inspirasi Arsitektur & Interior", description: "Catatan praktis tentang arsitektur, interior, perencanaan, dan renovasi." };
}

export default async function InsightsPage({ params }: InsightsPageProps) {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "id";
  const [copy, published] = await Promise.all([getPublicPageCopy("insights", lang), getPublishedContent("ARTICLE", lang)]);
  const articles = published.length ? published.map(fromPublishedContent) : getArticles(lang);
  return <PublicPageFrame locale={lang}><main className="public-page"><section className="public-page-hero"><p className="eyebrow">{copy["hero.kicker"] || (lang === "id" ? "RUANG ARSITEK / CATATAN" : "RUANG ARSITEK / NOTES")}</p><h1>{copy["hero.title"] || (lang === "id" ? "Gagasan praktis untuk merancang ruang." : "Practical thinking for considered spaces.")}</h1><p>{copy["hero.description"] || (lang === "id" ? "Artikel pengantar untuk membantu Anda menyiapkan percakapan tentang arsitektur, interior, dan renovasi." : "Introductory articles to help you prepare for conversations about architecture, interiors, and renovation.")}</p></section><section className="insights-content"><InsightsBrowser locale={lang} articles={articles}/><p className="insight-editorial-note">{copy["editorial.note"] || (lang === "id" ? "Artikel ini adalah panduan editorial umum, bukan pengganti pemeriksaan teknis untuk proyek tertentu." : "These are general editorial guides, not a substitute for technical assessment of a specific project.")}</p></section></main></PublicPageFrame>;
}

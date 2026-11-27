import type { Metadata } from "next";
import { PublicPageFrame } from "@/components/public-page-frame";
import { InsightsBrowser } from "@/components/insights-browser";
import { getArticles } from "@/features/public/articles";

type InsightsPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: InsightsPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "Insights on Architecture & Interiors | Ruang Reka", description: "Practical notes on architecture, interiors, planning, and renovation." }
    : { title: "Inspirasi Arsitektur & Interior | Ruang Reka", description: "Catatan praktis tentang arsitektur, interior, perencanaan, dan renovasi." };
}

export default async function InsightsPage({ params }: InsightsPageProps) {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "id";
  return <PublicPageFrame locale={lang}><main className="public-page"><section className="public-page-hero"><p className="eyebrow">{lang === "id" ? "RUANG REKA / CATATAN" : "RUANG REKA / NOTES"}</p><h1>{lang === "id" ? "Gagasan praktis untuk merancang ruang." : "Practical thinking for considered spaces."}</h1><p>{lang === "id" ? "Artikel pengantar untuk membantu Anda menyiapkan percakapan tentang arsitektur, interior, dan renovasi." : "Introductory articles to help you prepare for conversations about architecture, interiors, and renovation."}</p></section><section className="insights-content"><InsightsBrowser locale={lang} articles={getArticles(lang)}/><p className="insight-editorial-note">{lang === "id" ? "Artikel ini adalah panduan editorial umum, bukan pengganti pemeriksaan teknis untuk proyek tertentu." : "These are general editorial guides, not a substitute for technical assessment of a specific project."}</p></section></main></PublicPageFrame>;
}

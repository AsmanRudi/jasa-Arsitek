import type { Metadata } from "next";
import { PublicPageFrame } from "@/components/public-page-frame";
import { GlobalSearch } from "@/components/global-search";

type SearchPageProps = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: SearchPageProps): Promise<Metadata> { const { locale } = await params; return { title: locale === "en" ? "Search | Ruang Reka" : "Pencarian | Ruang Reka", robots: { index: false, follow: true }, alternates: { canonical: `/${locale}/search` } }; }
export default async function SearchPage({ params }: SearchPageProps) {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "id";
  return <PublicPageFrame locale={lang}><main className="public-page"><section className="public-page-hero"><p className="eyebrow">RUANG REKA / {lang === "id" ? "PENCARIAN" : "SEARCH"}</p><h1>{lang === "id" ? "Temukan informasi yang Anda perlukan." : "Find the information you need."}</h1><p>{lang === "id" ? "Cari di layanan, artikel, pertanyaan umum, dan referensi visual yang tersedia." : "Search available services, articles, frequently asked questions, and visual references."}</p></section><section className="global-search-content"><GlobalSearch locale={lang}/></section></main></PublicPageFrame>;
}

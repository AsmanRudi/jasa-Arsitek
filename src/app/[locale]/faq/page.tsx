import type { Metadata } from "next";
import { FaqBrowser } from "@/components/faq-browser";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getFaqItems } from "@/features/public/faq";
import { getPublicPageCopy } from "@/lib/public-content";

export const dynamic = "force-dynamic";

type FaqPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: FaqPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? { title: "Frequently Asked Questions", description: "Answers about Ruang Arsitek services, process, and pricing." } : { title: "Pertanyaan Umum", description: "Jawaban tentang layanan, proses, dan harga Ruang Arsitek." };
}

export default async function FaqPage({ params }: FaqPageProps) {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "id";
  const copy = await getPublicPageCopy("faq", lang);
  const items = getFaqItems(lang).map((item, index) => ({
    ...item,
    question: copy[`faq.${index + 1}.question`] || item.question,
    answer: copy[`faq.${index + 1}.answer`] || item.answer,
  }));
  const labels = Object.fromEntries(["all", "services", "process", "pricing", "search", "empty", "related"].map((key) => [key, copy[`faq.${key}`]]).filter((entry) => entry[1])) as Record<string, string>;
  return <PublicPageFrame locale={lang}><main className="public-page"><section className="public-page-hero"><p className="eyebrow">{copy["hero.kicker"] || "RUANG ARSITEK / FAQ"}</p><h1>{copy["hero.title"] || (lang === "id" ? "Jawaban untuk memulai dengan lebih jelas." : "Clear answers before you begin.")}</h1><p>{copy["hero.description"] || (lang === "id" ? "Cari informasi tentang layanan, tahapan kerja, dan harga." : "Find information about services, project stages, and pricing.")}</p></section><section className="faq-page-content"><FaqBrowser locale={lang} items={items} labels={labels}/></section></main></PublicPageFrame>;
}

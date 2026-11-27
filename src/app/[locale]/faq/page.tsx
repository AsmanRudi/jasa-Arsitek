import type { Metadata } from "next";
import { FaqBrowser } from "@/components/faq-browser";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getFaqItems } from "@/features/public/faq";

type FaqPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: FaqPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? { title: "Frequently Asked Questions | Ruang Reka", description: "Answers about Ruang Reka services, process, and pricing." } : { title: "Pertanyaan Umum | Ruang Reka", description: "Jawaban tentang layanan, proses, dan harga Ruang Reka." };
}

export default async function FaqPage({ params }: FaqPageProps) {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "id";
  return <PublicPageFrame locale={lang}><main className="public-page"><section className="public-page-hero"><p className="eyebrow">RUANG REKA / FAQ</p><h1>{lang === "id" ? "Jawaban untuk memulai dengan lebih jelas." : "Clear answers before you begin."}</h1><p>{lang === "id" ? "Cari informasi tentang layanan, tahapan kerja, dan harga." : "Find information about services, project stages, and pricing."}</p></section><section className="faq-page-content"><FaqBrowser locale={lang} items={getFaqItems(lang)}/></section></main></PublicPageFrame>;
}

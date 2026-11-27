import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getPortfolioReference, portfolioReferences } from "@/features/public/portfolio-references";
import { ReferenceGalleryCarousel } from "@/components/reference-gallery-carousel";

type ReferencePageProps = { params: Promise<{ locale: string; slug: string }> };
export function generateStaticParams() { return ["id", "en"].flatMap((locale) => portfolioReferences[locale as "id" | "en"].map(({ slug }) => ({ locale, slug }))); }
export async function generateMetadata({ params }: ReferencePageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = getPortfolioReference(locale === "en" ? "en" : "id", slug);
  return item ? { title: `${item.title} | ${locale === "en" ? "Visual reference" : "Referensi visual"} | Ruang Reka`, description: item.summary, openGraph: { images: ["generatedPair" in item && item.generatedPair ? "/images/portfolio-tropical-renovation-concept.png" : `https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=1200&q=82`] } } : {};
}

export default async function PortfolioReferencePage({ params }: ReferencePageProps) {
  const { locale, slug } = await params;
  const lang = locale === "en" ? "en" : "id";
  const item = getPortfolioReference(lang, slug);
  if (!item) notFound();
  const featuredImage = "generatedPair" in item && item.generatedPair ? "/images/portfolio-tropical-renovation-concept.png" : undefined;
  return <PublicPageFrame locale={lang}><main className="public-page reference-detail-page"><Link className="public-back" href={`/${lang}/portfolio`}><ArrowLeft size={15}/>{lang === "id" ? "Semua inspirasi" : "All inspiration"}</Link><section className="reference-detail-heading"><p className="renovation-kicker">{item.label}</p><h1>{item.title}</h1><p>{item.summary}</p></section><ReferenceGalleryCarousel image={item.image} title={item.title} locale={lang} featuredImage={featuredImage}/><p className="portfolio-disclaimer detail-disclaimer">{lang === "id" ? "Ini adalah referensi visual editorial, bukan proyek klien atau dokumentasi pekerjaan Ruang Reka." : "This is an editorial visual reference, not a client project or documentation of Ruang Reka work."}</p><section className="reference-notes"><p className="eyebrow">{lang === "id" ? "HAL YANG DAPAT DIBAHAS" : "POINTS TO DISCUSS"}</p><ul>{item.notes.map((note) => <li key={note}>{note}</li>)}</ul></section><section className="public-page-cta"><div><p className="eyebrow">{lang === "id" ? "REFERENSI ADALAH AWAL PERCAKAPAN" : "A REFERENCE IS A STARTING POINT"}</p><h2>{lang === "id" ? "Setiap proyek memerlukan responsnya sendiri." : "Every project needs its own response."}</h2></div><Link className="button button-dark" href={`/${lang}/contact`}>{lang === "id" ? "Diskusikan proyek" : "Discuss a project"}<ArrowUpRight size={16}/></Link></section></main></PublicPageFrame>;
}

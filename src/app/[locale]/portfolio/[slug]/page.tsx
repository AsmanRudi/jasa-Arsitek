import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getPortfolioReference } from "@/features/public/portfolio-references";
import { ReferenceGalleryCarousel } from "@/components/reference-gallery-carousel";
import { getPublishedContent } from "@/lib/public-content";
import { siteImages } from "@/features/public/site-images";

export const dynamic = "force-dynamic";

type ReferencePageProps = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: ReferencePageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = locale === "en" ? "en" : "id";
  const publishedItem = (await getPublishedContent("RENOVATION", lang)).find((item) => item.slug === slug);
  if (publishedItem) return { title: publishedItem.title, description: publishedItem.summary || publishedItem.title, openGraph: { images: publishedItem.images[0] ? [publishedItem.images[0].url] : [] } };
  const item = getPortfolioReference(locale === "en" ? "en" : "id", slug);
  return item ? { title: `${item.title} | ${locale === "en" ? "Visual reference" : "Referensi visual"}`, description: item.summary, openGraph: { images: [siteImages.portfolio[item.slug].primary] } } : {};
}

export default async function PortfolioReferencePage({ params }: ReferencePageProps) {
  const { locale, slug } = await params;
  const lang = locale === "en" ? "en" : "id";
  const publishedItem = (await getPublishedContent("RENOVATION", lang)).find((entry) => entry.slug === slug);
  if (publishedItem) return <PublicPageFrame locale={lang}><main className="public-page reference-detail-page"><Link className="public-back" href={`/${lang}/portfolio`}><ArrowLeft size={15}/>{lang === "id" ? "Semua desain" : "All designs"}</Link><section className="reference-detail-heading"><p className="renovation-kicker">{publishedItem.category || (lang === "id" ? "DESAIN RENOVASI" : "RENOVATION DESIGN")}</p><h1>{publishedItem.title}</h1>{publishedItem.summary && <p>{publishedItem.summary}</p>}</section>{publishedItem.images.length > 0 && <ReferenceGalleryCarousel image="" title={publishedItem.title} locale={lang} uploadedImages={publishedItem.images} />}{publishedItem.body && <section className="reference-notes"><p className="eyebrow">{lang === "id" ? "CERITA PROYEK" : "PROJECT STORY"}</p><p className="published-project-body">{publishedItem.body}</p></section>}<section className="public-page-cta"><div><p className="eyebrow">{lang === "id" ? "MULAI DARI KEBUTUHAN RUMAH ANDA" : "START WITH WHAT YOUR HOME NEEDS"}</p><h2>{lang === "id" ? "Mari bicarakan arah renovasi yang tepat." : "Let’s talk about the right renovation direction."}</h2></div><Link className="button button-dark" href={`/${lang}/contact`}>{lang === "id" ? "Diskusikan proyek" : "Discuss a project"}<ArrowUpRight size={16}/></Link></section></main></PublicPageFrame>;
  const item = getPortfolioReference(lang, slug);
  if (!item) notFound();
  const images = siteImages.portfolio[item.slug];
  return <PublicPageFrame locale={lang}><main className="public-page reference-detail-page"><Link className="public-back" href={`/${lang}/portfolio`}><ArrowLeft size={15}/>{lang === "id" ? "Semua inspirasi" : "All inspiration"}</Link><section className="reference-detail-heading"><p className="renovation-kicker">{item.label}</p><h1>{item.title}</h1><p>{item.summary}</p></section><ReferenceGalleryCarousel image={images.primary} secondaryImage={images.secondary} imageDescriptions={item.imageAlt} title={item.title} locale={lang}/><p className="portfolio-disclaimer detail-disclaimer">{lang === "id" ? "Gambar berasal dari arsip desain Ruang Arsitek dan ditampilkan sebagai referensi visual. Pasangan gambar menunjukkan desain yang sama atau referensi sejenis; bukan urutan sebelum dan sesudah." : "Images are from the Ruang Arsitek design archive and are shown as visual references. Paired images show the same design or related references, not a before-and-after sequence."}</p><section className="reference-notes"><p className="eyebrow">{lang === "id" ? "HAL YANG DAPAT DIBAHAS" : "POINTS TO DISCUSS"}</p><ul>{item.notes.map((note) => <li key={note}>{note}</li>)}</ul></section><section className="public-page-cta"><div><p className="eyebrow">{lang === "id" ? "REFERENSI ADALAH AWAL PERCAKAPAN" : "A REFERENCE IS A STARTING POINT"}</p><h2>{lang === "id" ? "Setiap proyek memerlukan responsnya sendiri." : "Every project needs its own response."}</h2></div><Link className="button button-dark" href={`/${lang}/contact`}>{lang === "id" ? "Diskusikan proyek" : "Discuss a project"}<ArrowUpRight size={16}/></Link></section></main></PublicPageFrame>;
}

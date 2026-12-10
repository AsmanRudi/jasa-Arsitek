import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getService, serviceSlugs } from "@/features/public/services";
import { getPublicPageCopy } from "@/lib/public-content";
import { siteImages } from "@/features/public/site-images";

type ServiceDetailPageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return ["id", "en"].flatMap((locale) => serviceSlugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: ServiceDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getService(locale === "en" ? "en" : "id", slug);
  if (!service) return {};
  return { title: service.title, description: service.summary };
}

export default async function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  const { locale, slug } = await params;
  const lang = locale === "en" ? "en" : "id";
  const service = getService(lang, slug);
  if (!service) notFound();
  const copy = await getPublicPageCopy("service-detail", lang);
  const text = (key: string, fallback: string) => copy[key]?.trim() || fallback;
  const labels = lang === "id"
    ? { back: "Semua layanan", scope: "Ruang lingkup", benefits: "Apa yang menjadi perhatian kami", process: "Tahapan kerja", faq: "Pertanyaan umum", cta: "Ceritakan kebutuhan proyek Anda", consult: "Minta konsultasi" }
    : { back: "All services", scope: "Typical scope", benefits: "What we focus on", process: "Project stages", faq: "Common questions", cta: "Tell us what your project needs", consult: "Request a consultation" };
  const serviceImage = siteImages.services[service.slug as keyof typeof siteImages.services];
  const serviceTitle = text(`${service.slug}.title`, service.title);
  const serviceImageAlt = lang === "id"
    ? {
        architecture: "Visual rumah klasik tropis bertingkat dengan kolom putih, balkon, dan pepohonan rindang",
        interior: "Visual kamar tidur modern dengan panel kayu, jendela besar, dan area meja kerja",
        renovation: "Visual ruang dalam rumah dengan dinding bata ekspos, tangga berteralis kaca, dan panel dekoratif",
        construction: "Visual fasad rumah modern dua lantai dengan balkon, bidang putih, dan aksen kayu",
      }[service.slug]
    : {
        architecture: "Classic tropical multi-storey home with white columns, balconies, and mature trees",
        interior: "Modern bedroom with timber panels, a large window, and a compact work area",
        renovation: "Home interior with an exposed brick wall, glass-railed staircase, and decorative panels",
        construction: "Modern two-storey home facade with a balcony, white volumes, and timber accents",
      }[service.slug];
  return <PublicPageFrame locale={lang}><main className="public-page"><Link href={`/${lang}/services`} className="public-back"><ArrowLeft size={15}/>{text("page.back", labels.back)}</Link><section className="service-detail-hero"><div className="public-page-hero service-hero"><p className="eyebrow">{lang === "id" ? "LAYANAN /" : "SERVICE /"} {String(serviceSlugs.indexOf(service.slug) + 1).padStart(2, "0")}</p><h1>{serviceTitle}</h1><p>{text(`${service.slug}.summary`, service.summary)}</p></div><div className="service-detail-image"><Image src={serviceImage} alt={serviceImageAlt} fill priority sizes="(max-width: 700px) 100vw, 45vw"/></div></section><p className="service-image-note">{text("page.imageNote", lang === "id" ? "Gambar referensi dari arsip desain Ruang Arsitek." : "Reference image from the Ruang Arsitek design archive.")}</p><div className="service-content-grid"><section className="service-copy-section"><p className="eyebrow">01 / {text("page.scope", labels.scope)}</p><ul>{service.scope.map((item, index) => <li key={item}>{text(`${service.slug}.scope.${index + 1}`, item)}</li>)}</ul></section><section className="service-copy-section"><p className="eyebrow">02 / {text("page.benefits", labels.benefits)}</p><ul>{service.benefits.map((item, index) => <li key={item}>{text(`${service.slug}.benefits.${index + 1}`, item)}</li>)}</ul></section><section className="service-copy-section"><p className="eyebrow">03 / {text("page.process", labels.process)}</p><ol>{service.stages.map((item, index) => <li key={item}>{text(`${service.slug}.stages.${index + 1}`, item)}</li>)}</ol></section><section className="service-copy-section"><p className="eyebrow">04 / {text("page.faq", labels.faq)}</p>{service.questions.map(({ question, answer }, index) => <article className="service-faq" key={question}><h2>{text(`${service.slug}.questions.${index + 1}.question`, question)}</h2><p>{text(`${service.slug}.questions.${index + 1}.answer`, answer)}</p></article>)}</section></div><section className="public-page-cta"><div><p className="eyebrow">{lang === "id" ? "RUANG ARSITEK / KONSULTASI" : "RUANG ARSITEK / CONSULTATION"}</p><h2>{text("page.cta", labels.cta)}</h2></div><Link className="button button-dark" href={`/${lang}/contact`}>{text("page.consult", labels.consult)}<ArrowUpRight size={16}/></Link></section></main></PublicPageFrame>;
}

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getService, serviceSlugs } from "@/features/public/services";
import { getPublicPageCopy } from "@/lib/public-content";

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
  const serviceImage = { architecture: "photo-1600210492486-724fe5c67fb0", interior: "photo-1600607687939-ce8a6c25118c", renovation: "photo-1600566753086-00f18fb6b3ea", construction: "photo-1504307651254-35680f356dfd" }[service.slug];
  const serviceTitle = text(`${service.slug}.title`, service.title);
  return <PublicPageFrame locale={lang}><main className="public-page"><Link href={`/${lang}/services`} className="public-back"><ArrowLeft size={15}/>{text("page.back", labels.back)}</Link><section className="service-detail-hero"><div className="public-page-hero service-hero"><p className="eyebrow">{lang === "id" ? "LAYANAN /" : "SERVICE /"} {String(serviceSlugs.indexOf(service.slug) + 1).padStart(2, "0")}</p><h1>{serviceTitle}</h1><p>{text(`${service.slug}.summary`, service.summary)}</p></div><div className="service-detail-image"><Image src={`https://images.unsplash.com/${serviceImage}?auto=format&fit=crop&w=1400&q=82`} alt={lang === "id" ? `Referensi visual ${serviceTitle.toLocaleLowerCase()}` : `${serviceTitle} visual reference`} fill priority sizes="(max-width: 700px) 100vw, 45vw"/></div></section><p className="service-image-note">{text("page.imageNote", lang === "id" ? "Referensi visual, bukan dokumentasi proyek klien." : "Visual reference, not client project documentation.")}</p><div className="service-content-grid"><section className="service-copy-section"><p className="eyebrow">01 / {text("page.scope", labels.scope)}</p><ul>{service.scope.map((item, index) => <li key={item}>{text(`${service.slug}.scope.${index + 1}`, item)}</li>)}</ul></section><section className="service-copy-section"><p className="eyebrow">02 / {text("page.benefits", labels.benefits)}</p><ul>{service.benefits.map((item, index) => <li key={item}>{text(`${service.slug}.benefits.${index + 1}`, item)}</li>)}</ul></section><section className="service-copy-section"><p className="eyebrow">03 / {text("page.process", labels.process)}</p><ol>{service.stages.map((item, index) => <li key={item}>{text(`${service.slug}.stages.${index + 1}`, item)}</li>)}</ol></section><section className="service-copy-section"><p className="eyebrow">04 / {text("page.faq", labels.faq)}</p>{service.questions.map(({ question, answer }, index) => <article className="service-faq" key={question}><h2>{text(`${service.slug}.questions.${index + 1}.question`, question)}</h2><p>{text(`${service.slug}.questions.${index + 1}.answer`, answer)}</p></article>)}</section></div><section className="public-page-cta"><div><p className="eyebrow">{lang === "id" ? "RUANG ARSITEK / KONSULTASI" : "RUANG ARSITEK / CONSULTATION"}</p><h2>{text("page.cta", labels.cta)}</h2></div><Link className="button button-dark" href={`/${lang}/contact`}>{text("page.consult", labels.consult)}<ArrowUpRight size={16}/></Link></section></main></PublicPageFrame>;
}

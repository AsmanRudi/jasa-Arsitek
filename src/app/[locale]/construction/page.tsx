import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicPageFrame } from "@/components/public-page-frame";
import { RenovationProjectList } from "@/components/renovation-project-list";
import { getPublicPageCopy } from "@/lib/public-content";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> };
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? { title: "Built Work", description: "See the relationship between design intent and built spaces." } : { title: "Hasil Konstruksi", description: "Lihat hubungan antara gagasan desain dan ruang yang terbangun." };
}
export default async function ConstructionPage({ params, searchParams }: PageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const lang = locale === "en" ? "en" : "id";
  const id = lang === "id";
  const copy = await getPublicPageCopy("construction", lang);
  return <PublicPageFrame locale={lang}><main className="public-page renovation-list-page"><section className="renovation-list-heading"><p className="renovation-kicker">{copy["hero.kicker"] || (id ? "RUANG ARSITEK / HASIL KONSTRUKSI" : "RUANG ARSITEK / BUILT WORK")}</p><h1>{copy["hero.title"] || (id ? "Dari rancangan menuju ruang nyata." : "From a considered design to a real space.")}</h1><p>{copy["hero.description"] || (id ? "Setiap tahap pelaksanaan memerlukan koordinasi yang cermat agar keputusan desain bertemu dengan kondisi di lapangan." : "Every stage needs thoughtful coordination so design decisions meet the realities of the site.")}</p></section><p className="renovation-image-note">{copy["projects.note"] || (id ? "Gambar proyek yang telah diterbitkan oleh Ruang Arsitek." : "Projects published by Ruang Arsitek.")}</p><RenovationProjectList locale={lang} type="construction" page={page}/><section className="renovation-list-cta"><div><p className="renovation-kicker">{copy["cta.kicker"] || (id ? "DISKUSIKAN PEKERJAAN ANDA" : "LET'S TALK ABOUT YOUR PROJECT")}</p><h2>{copy["cta.title"] || (id ? "Ceritakan ruang yang ingin Anda bangun atau perbarui." : "Tell us about the space you want to build or renew.")}</h2></div><Link href={`/${lang}/contact`}>{copy["cta.button"] || (id ? "Konsultasi" : "Get in touch")}<ArrowUpRight size={17}/></Link></section></main></PublicPageFrame>;
}

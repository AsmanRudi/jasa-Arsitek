import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicPageFrame } from "@/components/public-page-frame";
import { RenovationProjectList } from "@/components/renovation-project-list";
import { getPublicPageCopy, getPublishedContent } from "@/lib/public-content";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> };
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? { title: "Renovation Design", description: "Ideas and visual references for home renovation design." } : { title: "Desain Renovasi", description: "Inspirasi dan referensi visual untuk desain renovasi rumah." };
}
export default async function RenovationDesignPage({ params, searchParams }: PageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const lang = locale === "en" ? "en" : "id";
  const id = lang === "id";
  const [publishedItems, copy] = await Promise.all([getPublishedContent("RENOVATION", lang), getPublicPageCopy("portfolio", lang)]);
  const text = (key: string, fallback: string) => copy[key] || fallback;
  return <PublicPageFrame locale={lang}><main className="public-page renovation-list-page"><section className="renovation-list-heading"><p className="renovation-kicker">{text("hero.kicker", id ? "RUANG ARSITEK / DESAIN RENOVASI" : "RUANG ARSITEK / RENOVATION DESIGN")}</p><h1>{text("hero.title", id ? "Ruang lama, kemungkinan yang baru." : "A familiar home, reimagined.")}</h1><p>{text("hero.description", id ? "Lihat beragam gagasan fasad, interior, dan tata ruang untuk menemukan arah renovasi yang terasa paling dekat dengan Anda." : "Explore ideas for facades, interiors, and layouts to find a renovation direction that feels right for you.")}</p></section><RenovationProjectList locale={lang} page={page} publishedItems={publishedItems}/><section className="renovation-list-cta"><div><p className="renovation-kicker">{text("cta.kicker", id ? "PUNYA RENCANA RENOVASI?" : "PLANNING A RENOVATION?")}</p><h2>{text("cta.title", id ? "Mari mulai dengan memahami kebutuhan rumah Anda." : "Let's start by understanding what your home needs.")}</h2></div><Link href={`/${lang}/contact`}>{text("cta.button", id ? "Konsultasi" : "Get in touch")}<ArrowUpRight size={17}/></Link></section></main></PublicPageFrame>;
}

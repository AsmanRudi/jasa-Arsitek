import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getPublicPageCopy } from "@/lib/public-content";

type AboutPageProps = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "About the Studio", description: "Learn about Ruang Arsitek's considered approach to architecture, interiors, and renovation." }
    : { title: "Tentang Studio", description: "Kenali pendekatan Ruang Arsitek dalam arsitektur, interior, dan renovasi." };
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "id";
  const copy = await getPublicPageCopy("about", lang);
  const principles = lang === "id"
    ? [{ title: "Berangkat dari kebutuhan", body: "Kami mulai dengan mendengarkan kebiasaan, tujuan, dan batasan proyek sebelum membentuk gagasan desain." }, { title: "Peka pada konteks", body: "Tapak, iklim, kondisi yang sudah ada, dan lingkungan menjadi bagian dari pertimbangan desain." }, { title: "Jelas dalam proses", body: "Lingkup, tahapan, dan keputusan dibahas bersama agar arah pekerjaan dapat dipahami sejak awal." }]
    : [{ title: "Start with real needs", body: "We begin by listening to routines, goals, and project constraints before shaping a design response." }, { title: "Respond to context", body: "Site, climate, existing conditions, and surroundings inform our design considerations." }, { title: "Keep the process clear", body: "Scope, stages, and decisions are discussed together so the direction is understood from the start." }];
  return <PublicPageFrame locale={lang}><main className="public-page"><section className="public-page-hero"><p className="eyebrow">{copy["hero.kicker"] || (lang === "id" ? "RUANG ARSITEK / TENTANG" : "RUANG ARSITEK / ABOUT")}</p><h1>{copy["hero.title"] || (lang === "id" ? "Merancang ruang yang berangkat dari kehidupan di dalamnya." : "Designing spaces around the life that happens in them.")}</h1><p>{copy["hero.description"] || (lang === "id" ? "Ruang Arsitek adalah studio arsitektur, interior, dan renovasi dengan pendekatan yang dimulai dari percakapan. Kebutuhan dan konteks menjadi dasar untuk menyusun ruang yang terasa personal dan bekerja dengan baik." : "Ruang Arsitek is an architecture, interior, and renovation studio with a conversation-led approach. Needs and context form the basis for spaces that feel personal and work well.")}</p></section><section className="about-principles"><div className="about-section-heading"><p className="eyebrow">{copy["principles.kicker"] || (lang === "id" ? "CARA KAMI BEKERJA" : "HOW WE WORK")}</p><h2>{copy["principles.title"] || (lang === "id" ? "Prinsip yang menjaga setiap keputusan tetap dekat dengan kebutuhan." : "Principles that keep every decision close to what matters.")}</h2></div><div className="about-principle-list">{principles.map((item, index) => <article key={index}><span>0{index + 1}</span><div><h3>{copy[`principles.${index + 1}.title`] || item.title}</h3><p>{copy[`principles.${index + 1}.description`] || item.body}</p></div></article>)}</div></section><section className="about-note"><p className="eyebrow">{copy["studio.kicker"] || (lang === "id" ? "INFORMASI STUDIO" : "STUDIO INFORMATION")}</p><p>{copy["studio.note"] || (lang === "id" ? "Informasi tim, sertifikasi, dan pengalaman akan ditampilkan setelah data resmi tersedia." : "Team, certification, and experience information will be added when verified details are available.")}</p></section><section className="public-page-cta"><div><p className="eyebrow">{copy["cta.kicker"] || (lang === "id" ? "LANGKAH BERIKUTNYA" : "NEXT STEP")}</p><h2>{copy["cta.title"] || (lang === "id" ? "Mari bicarakan kebutuhan ruang Anda." : "Let's talk about what your space needs.")}</h2></div><Link className="button button-dark" href={`/${lang}#contact`}>{copy["cta.button"] || (lang === "id" ? "Diskusikan proyek" : "Discuss a project")}<ArrowUpRight size={16}/></Link></section></main></PublicPageFrame>;
}

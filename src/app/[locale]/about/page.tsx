import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicPageFrame } from "@/components/public-page-frame";

type AboutPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "About the Studio | Ruang Reka", description: "Learn about Ruang Reka's considered approach to architecture, interiors, and renovation." }
    : { title: "Tentang Studio | Ruang Reka", description: "Kenali pendekatan Ruang Reka dalam arsitektur, interior, dan renovasi." };
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "id";
  const principles = lang === "id"
    ? [{ title: "Berangkat dari kebutuhan", body: "Kami mulai dengan mendengarkan kebiasaan, tujuan, dan batasan proyek sebelum membentuk gagasan desain." }, { title: "Peka pada konteks", body: "Tapak, iklim, kondisi yang sudah ada, dan lingkungan menjadi bagian dari pertimbangan desain." }, { title: "Jelas dalam proses", body: "Lingkup, tahapan, dan keputusan dibahas bersama agar arah pekerjaan dapat dipahami sejak awal." }]
    : [{ title: "Start with real needs", body: "We begin by listening to routines, goals, and project constraints before shaping a design response." }, { title: "Respond to context", body: "Site, climate, existing conditions, and surroundings inform our design considerations." }, { title: "Keep the process clear", body: "Scope, stages, and decisions are discussed together so the direction is understood from the start." }];
  return <PublicPageFrame locale={lang}><main className="public-page"><section className="public-page-hero"><p className="eyebrow">{lang === "id" ? "RUANG REKA / TENTANG" : "RUANG REKA / ABOUT"}</p><h1>{lang === "id" ? "Merancang ruang yang berangkat dari kehidupan di dalamnya." : "Designing spaces around the life that happens in them."}</h1><p>{lang === "id" ? "Ruang Reka adalah studio arsitektur, interior, dan renovasi dengan pendekatan yang dimulai dari percakapan. Kebutuhan dan konteks menjadi dasar untuk menyusun ruang yang terasa personal dan bekerja dengan baik." : "Ruang Reka is an architecture, interior, and renovation studio with a conversation-led approach. Needs and context form the basis for spaces that feel personal and work well."}</p></section><section className="about-principles"><div className="about-section-heading"><p className="eyebrow">{lang === "id" ? "CARA KAMI BEKERJA" : "HOW WE WORK"}</p><h2>{lang === "id" ? "Prinsip yang menjaga setiap keputusan tetap dekat dengan kebutuhan." : "Principles that keep every decision close to what matters."}</h2></div><div className="about-principle-list">{principles.map((item, index) => <article key={item.title}><span>0{index + 1}</span><div><h3>{item.title}</h3><p>{item.body}</p></div></article>)}</div></section><section className="about-note"><p className="eyebrow">{lang === "id" ? "INFORMASI STUDIO" : "STUDIO INFORMATION"}</p><p>{lang === "id" ? "Informasi tim, sertifikasi, dan pengalaman akan ditampilkan setelah data resmi tersedia." : "Team, certification, and experience information will be added when verified details are available."}</p></section><section className="public-page-cta"><div><p className="eyebrow">{lang === "id" ? "LANGKAH BERIKUTNYA" : "NEXT STEP"}</p><h2>{lang === "id" ? "Mari bicarakan kebutuhan ruang Anda." : "Let's talk about what your space needs."}</h2></div><Link className="button button-dark" href={`/${lang}#contact`}>{lang === "id" ? "Diskusikan proyek" : "Discuss a project"}<ArrowUpRight size={16}/></Link></section></main></PublicPageFrame>;
}

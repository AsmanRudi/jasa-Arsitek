import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getServices } from "@/features/public/services";
import { getPublicPageCopy } from "@/lib/public-content";
import { siteImages } from "@/features/public/site-images";

export const dynamic = "force-dynamic";

type ServicesPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: ServicesPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "Architecture, Interior & Renovation Services", description: "Explore architecture, interior design, renovation, and construction support." }
    : { title: "Layanan Arsitektur, Interior & Renovasi", description: "Jelajahi layanan arsitektur, desain interior, renovasi, dan pendampingan konstruksi." };
}

export default async function ServicesPage({ params }: ServicesPageProps) {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "id";
  const services = getServices(lang);
  const copy = await getPublicPageCopy("services", lang);
  const text = (key: string, fallback: string) => copy[key] || fallback;

  return (
    <PublicPageFrame locale={lang}>
      <main className="public-page services-page">
        <section className="public-page-hero service-page-hero">
          <Image
            className="service-page-hero-image"
            src={siteImages.servicesHero}
            alt=""
            fill
            priority
            sizes="100vw"
          />
          <div className="service-page-hero-overlay" aria-hidden="true" />
          <div className="service-page-hero-copy">
            <p className="eyebrow">
              {text("hero.kicker", lang === "id" ? "RUANG ARSITEK / LAYANAN" : "RUANG ARSITEK / SERVICES")}
            </p>
            <h1>
              {text("hero.title", lang === "id" ? "Satu proses, dari gagasan hingga ruang terwujud." : "One process, from first thought to finished space.")}
            </h1>
            <p>
              {text("hero.description", lang === "id" ? "Pilih lingkup yang sesuai dengan kebutuhan ruang Anda. Kami menyusun tahap dan keluaran proyek bersama sebelum pekerjaan dimulai." : "Choose a scope that fits your space. We agree on project stages and deliverables together before work begins.")}
            </p>
          </div>
        </section>

        <section className="service-detail-grid" aria-label={lang === "id" ? "Daftar layanan" : "Services list"}>
          {services.map((service, index) => (
            <Link className="service-detail-card" href={`/${lang}/services/${service.slug}`} key={service.slug}>
              <span className="service-number">0{index + 1} / 04</span>
              <h2>{text(`services.${service.slug}.title`, service.title)}</h2>
              <p>{text(`services.${service.slug}.summary`, service.summary)}</p>
              <span className="service-detail-link">
                {lang === "id" ? "Lihat lingkup layanan" : "Explore service scope"}
                <ArrowUpRight size={16} />
              </span>
            </Link>
          ))}
        </section>

        <section className="public-page-cta">
          <div>
            <p className="eyebrow">{text("cta.kicker", lang === "id" ? "LANGKAH BERIKUTNYA" : "NEXT STEP")}</p>
            <h2>{text("cta.title", lang === "id" ? "Mari mulai dengan percakapan." : "Start with a conversation.")}</h2>
          </div>
          <Link className="button button-dark" href={`/${lang}#contact`}>
            {text("cta.button", lang === "id" ? "Diskusikan proyek" : "Discuss a project")}
            <ArrowUpRight size={16} />
          </Link>
        </section>
      </main>
    </PublicPageFrame>
  );
}

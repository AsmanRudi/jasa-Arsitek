import type { Metadata } from "next";
import Image from "next/image";
import { MapPin, MessageCircle } from "lucide-react";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getWhatsAppContactHref } from "@/components/whatsapp-contact";
import { getPublicPageCopy } from "@/lib/public-content";
import { siteImages } from "@/features/public/site-images";

export const dynamic = "force-dynamic";

type ContactPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "Contact", description: "Contact Ruang Arsitek in Padang, West Sumatra, through WhatsApp." }
    : { title: "Kontak", description: "Hubungi Ruang Arsitek di Kota Padang, Sumatera Barat melalui WhatsApp." };
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale: requestedLocale } = await params;
  const locale = requestedLocale === "en" ? "en" : "id";
  const id = locale === "id";
  const copy = await getPublicPageCopy("contact", locale);

  return <PublicPageFrame locale={locale}>
    <main className="public-page contact-page">
      <h1 className="sr-only">{copy["contact.title"] || (id ? "Kontak Ruang Arsitek" : "Contact Ruang Arsitek")}</h1>
      <section className="contact-simple-card" aria-labelledby="contact-studio-name">
        <h2 id="contact-studio-name">{copy["contact.title"] || "RUANG ARSITEK"}</h2>
        <p><MapPin size={19} aria-hidden="true"/><span>{copy["contact.address"] || (id ? "Kota Padang, Sumatera Barat, Indonesia" : "Padang, West Sumatra, Indonesia")}</span></p>
        <a className="button contact-whatsapp-button" href={getWhatsAppContactHref(locale)} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={18} aria-hidden="true"/>{copy["contact.whatsappLabel"] || (id ? "WA Konsultasi" : "WhatsApp consultation")}
        </a>
      </section>
      <section className="contact-profile" aria-labelledby="contact-profile-title">
        <div className="contact-profile-image">
          <Image src={siteImages.contact} alt={id ? "Rumah modern dengan taman tropis" : "Modern home with a tropical garden"} fill sizes="(max-width: 700px) 100vw, 32vw"/>
        </div>
        <div className="contact-profile-copy">
          <p className="eyebrow">{copy["contact.profileKicker"] || "RUANG ARSITEK / STUDIO"}</p>
          <h2 id="contact-profile-title">{copy["contact.profileTitle"] || (id ? "Ruang yang dirancang dari kebutuhan Anda." : "Spaces shaped around what matters to you.")}</h2>
          <p>{copy["contact.profileDescription"] || (id ? "Kami memulai setiap percakapan dengan memahami kebutuhan, karakter ruang, dan konteks proyek. Dari sana, arah desain disusun agar terasa personal, nyaman, dan sesuai tujuan Anda." : "We begin each conversation by understanding your needs, the character of the space, and the project context. From there, we shape a design direction that feels personal, comfortable, and suited to your goals.")}</p>
          <p>{copy["contact.cta"] || (id ? "Diskusikan ide awal Anda bersama Ruang Arsitek melalui WhatsApp." : "Discuss your initial ideas with Ruang Arsitek on WhatsApp.")}</p>
          <a className="text-link" href={getWhatsAppContactHref(locale)} target="_blank" rel="noopener noreferrer">{copy["contact.consultLabel"] || (id ? "Mulai konsultasi" : "Start a consultation")}</a>
        </div>
        <aside className="contact-profile-note">
          <div className="contact-studio-document" aria-label={id ? "Pratinjau profil studio" : "Studio profile preview"}>
            <div className="contact-studio-document-head"><span className="contact-profile-note-mark" aria-hidden="true">RR</span><div><strong>RUANG ARSITEK</strong><small>{id ? "ARSITEKTUR · RENOVASI" : "ARCHITECTURE · RENOVATION"}</small></div></div>
            <span className="eyebrow">{id ? "PROFIL STUDIO" : "STUDIO PROFILE"}</span>
            <div className="contact-document-lines" aria-hidden="true"><i/><i/><i/><i/></div>
            <p>{copy["contact.profileNote"] || (id ? "Informasi profil tim dan sertifikasi akan ditambahkan setelah data resmi tersedia." : "Team profile and certification details will be added when verified information is available.")}</p>
          </div>
          <span className="contact-document-caption">{copy["contact.profileCaption"] || (id ? "Profil Ruang Arsitek" : "Ruang Arsitek studio profile")}</span>
        </aside>
      </section>
    </main>
  </PublicPageFrame>;
}

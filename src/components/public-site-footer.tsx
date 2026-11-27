import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { getWhatsAppContactHref } from "@/components/whatsapp-contact";

export function PublicSiteFooter({ locale }: { locale: "id" | "en" }) {
  const id = locale === "id";
  const menu = id
    ? [
        ["Desain Renovasi", "portfolio"],
        ["Hasil Konstruksi", "construction"],
        ["Harga", "pricing"],
        ["Galeri Kegiatan", "gallery"],
        ["Testimoni Klien", "testimonials"],
        ["Layanan", "services"],
        ["Kontak", "contact"],
      ]
    : [
        ["Renovation Design", "portfolio"],
        ["Built Work", "construction"],
        ["Pricing", "pricing"],
        ["Project Gallery", "gallery"],
        ["Client Stories", "testimonials"],
        ["Services", "services"],
        ["Contact", "contact"],
      ];

  return <footer className="site-footer renovation-footer">
    <div className="renovation-footer-main">
      <section className="renovation-footer-brand" aria-label={id ? "Tentang Ruang Reka" : "About Ruang Reka"}>
        <Link className="wordmark" href={`/${locale}`}>Ruang Reka<span>®</span></Link>
        <p>{id ? "Ruang yang dirancang untuk kehidupan nyata." : "Spaces designed for real life."}</p>
        <ul>
          <li>{id ? "Konsultasi arsitektur, interior, dan renovasi." : "Architecture, interior, and renovation consultations."}</li>
          <li>{id ? "Rencana desain yang berangkat dari kebutuhan Anda." : "Design plans shaped around your needs."}</li>
        </ul>
      </section>

      <nav className="renovation-footer-menu" aria-label={id ? "Menu footer" : "Footer menu"}>
        <h2>{id ? "Menu" : "Explore"}</h2>
        {menu.map(([label, path]) => <Link key={path} href={`/${locale}/${path}`}><span aria-hidden="true">›</span>{label}</Link>)}
      </nav>

      <section className="renovation-footer-office">
        <h2>{id ? "Kantor Kami" : "Our Office"}</h2>
        <p><MapPin size={19} aria-hidden="true"/><span>{id ? "Kota Padang, Sumatera Barat, Indonesia" : "Padang City, West Sumatra, Indonesia"}</span></p>
      </section>

      <section className="renovation-footer-contact">
        <h2>{id ? "Kontak Kami" : "Get in Touch"}</h2>
        <a href={getWhatsAppContactHref(locale)} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} aria-hidden="true"/><span>{id ? "Hubungi melalui WhatsApp" : "Contact us on WhatsApp"}</span><ArrowUpRight size={15} aria-hidden="true"/></a>
      </section>
    </div>

    <div className="renovation-footer-bottom">
      <small>© 2026 Ruang Reka · {id ? "Semua hak dilindungi." : "All rights reserved."} | RUDI ASMAN SALIM</small>
      <div><Link href={`/${locale}/privacy`}>{id ? "Privasi" : "Privacy"}</Link><Link href={`/${locale}/terms`}>{id ? "Ketentuan" : "Terms"}</Link></div>
    </div>
  </footer>;
}

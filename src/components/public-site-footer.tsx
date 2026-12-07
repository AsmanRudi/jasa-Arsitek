import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { getWhatsAppContactHref } from "@/components/whatsapp-contact";
import { BrandMark } from "@/components/brand-mark";

export function PublicSiteFooter({ locale }: { locale: "id" | "en" }) {
  const id = locale === "id";
  const menu = id
    ? [
        ["BERANDA", ""],
        ["LAYANAN", "services"],
        ["GALERI DESAIN", "gallery"],
        ["HASIL KONSTRUKSI", "construction"],
        ["HARGA", "pricing"],
        ["PBG / SLF", "pbg-slf"],
        ["TESTIMONI KLIEN", "testimonials"],
        ["KONTAK", "contact"],
        ["TENTANG KAMI", "about"],
      ]
    : [
        ["HOME", ""],
        ["SERVICES", "services"],
        ["DESIGN GALLERY", "gallery"],
        ["BUILT WORK", "construction"],
        ["PRICING", "pricing"],
        ["PBG / SLF", "pbg-slf"],
        ["CLIENT STORIES", "testimonials"],
        ["CONTACT", "contact"],
        ["ABOUT US", "about"],
      ];

  return <footer className="site-footer renovation-footer">
    <div className="renovation-footer-main">
      <section className="renovation-footer-brand" aria-label={id ? "Tentang Ruang Arsitek" : "About Ruang Arsitek"}>
        <Link className="wordmark" href={`/${locale}`}><BrandMark className="brand-mark--footer"/><span>Ruang Arsitek</span></Link>
        <p>{id ? "Ruang yang dirancang untuk kehidupan nyata." : "Spaces designed for real life."}</p>
        <ul>
          <li>{id ? "Konsultasi arsitektur, interior, dan renovasi." : "Architecture, interior, and renovation consultations."}</li>
          <li>{id ? "Rencana desain yang berangkat dari kebutuhan Anda." : "Design plans shaped around your needs."}</li>
        </ul>
      </section>

      <nav className="renovation-footer-menu" aria-label={id ? "Menu footer" : "Footer menu"}>
        <h2>{id ? "Menu" : "Explore"}</h2>
        {menu.map(([label, path]) => <Link key={path || "home"} href={`/${locale}${path ? `/${path}` : ""}`}><span aria-hidden="true">›</span>{label}</Link>)}
      </nav>

      <section className="renovation-footer-office">
        <h2>{id ? "Kantor Kami" : "Our Office"}</h2>
        <a className="renovation-office-map" href="https://www.google.com/maps/search/?api=1&query=Kota%20Padang%2C%20Sumatera%20Barat%2C%20Indonesia" target="_blank" rel="noopener noreferrer" aria-label={id ? "Kota Padang, Sumatera Barat, Indonesia — lihat di Google Maps" : "Padang City, West Sumatra, Indonesia — view on Google Maps"}>
          <MapPin size={19} aria-hidden="true"/><span>{id ? "Kota Padang, Sumatera Barat, Indonesia" : "Padang City, West Sumatra, Indonesia"}</span><ArrowUpRight size={15} aria-hidden="true"/>
        </a>
      </section>

      <section className="renovation-footer-contact">
        <h2>{id ? "Kontak Kami" : "Get in Touch"}</h2>
        <a href={getWhatsAppContactHref(locale)} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} aria-hidden="true"/><span>{id ? "Hubungi melalui WhatsApp" : "Contact us on WhatsApp"}</span><ArrowUpRight size={15} aria-hidden="true"/></a>
      </section>
    </div>

    <div className="renovation-footer-bottom">
      <small>© 2026 Ruang Arsitek · {id ? "Semua hak dilindungi." : "All rights reserved."} | RUDI ASMAN SALIM</small>
      <div><Link href={`/${locale}/privacy`}>{id ? "Privasi" : "Privacy"}</Link><Link href={`/${locale}/terms`}>{id ? "Ketentuan" : "Terms"}</Link></div>
    </div>
  </footer>;
}

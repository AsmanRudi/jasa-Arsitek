import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { getWhatsAppContactHref } from "@/components/whatsapp-contact";
import { BrandMark } from "@/components/brand-mark";
import { getPublicPageCopy } from "@/lib/public-content";

export async function PublicSiteFooter({ locale }: { locale: "id" | "en" }) {
  const id = locale === "id";
  const [copy, navigation] = await Promise.all([getPublicPageCopy("footer", locale), getPublicPageCopy("navigation", locale)]);
  const menu = id
    ? [["home", "BERANDA", ""], ["design", "LAYANAN", "services"], ["gallery", "GALERI DESAIN", "gallery"], ["construction", "HASIL KONSTRUKSI", "construction"], ["pricing", "HARGA", "pricing"], ["pbg-slf", "PBG / SLF", "pbg-slf"], ["testimonials", "TESTIMONI KLIEN", "testimonials"], ["contact", "KONTAK", "contact"], ["about", "TENTANG KAMI", "about"]]
    : [["home", "HOME", ""], ["design", "SERVICES", "services"], ["gallery", "DESIGN GALLERY", "gallery"], ["construction", "BUILT WORK", "construction"], ["pricing", "PRICING", "pricing"], ["pbg-slf", "PBG / SLF", "pbg-slf"], ["testimonials", "CLIENT STORIES", "testimonials"], ["contact", "CONTACT", "contact"], ["about", "ABOUT US", "about"]];

  return <footer className="site-footer renovation-footer">
    <div className="renovation-footer-main">
      <section className="renovation-footer-brand" aria-label={id ? "Tentang Ruang Arsitek" : "About Ruang Arsitek"}>
        <Link className="wordmark" href={`/${locale}`}><BrandMark className="brand-mark--footer"/><span>Ruang Arsitek</span></Link>
        <p>{copy.tagline || (id ? "Ruang yang dirancang untuk kehidupan nyata." : "Spaces designed for real life.")}</p>
        <ul>
          <li>{copy.serviceLine || (id ? "Konsultasi arsitektur, interior, dan renovasi." : "Architecture, interior, and renovation consultations.")}</li>
          <li>{copy.approachLine || (id ? "Rencana desain yang berangkat dari kebutuhan Anda." : "Design plans shaped around your needs.")}</li>
        </ul>
      </section>

      <nav className="renovation-footer-menu" aria-label={id ? "Menu footer" : "Footer menu"}>
        <h2>{copy.menuTitle || (id ? "Menu" : "Explore")}</h2>
        {menu.map(([key, fallback, path]) => <Link key={key} href={`/${locale}${path ? `/${path}` : ""}`}><span aria-hidden="true">›</span>{navigation[`${key}.label`]?.trim() || copy[`menu.${key}`] || fallback}</Link>)}
      </nav>

      <section className="renovation-footer-office">
        <h2>{copy.officeTitle || (id ? "Kantor Kami" : "Our Office")}</h2>
        <a className="renovation-office-map" href="https://www.google.com/maps/search/?api=1&query=Kota%20Padang%2C%20Sumatera%20Barat%2C%20Indonesia" target="_blank" rel="noopener noreferrer" aria-label={id ? "Kota Padang, Sumatera Barat, Indonesia — lihat di Google Maps" : "Padang City, West Sumatra, Indonesia — view on Google Maps"}>
          <MapPin size={19} aria-hidden="true"/><span>{copy.address || (id ? "Kota Padang, Sumatera Barat, Indonesia" : "Padang City, West Sumatra, Indonesia")}</span><ArrowUpRight size={15} aria-hidden="true"/>
        </a>
      </section>

      <section className="renovation-footer-contact">
        <h2>{copy.contactTitle || (id ? "Kontak Kami" : "Get in Touch")}</h2>
        <a href={getWhatsAppContactHref(locale)} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} aria-hidden="true"/><span>{copy.contactLink || (id ? "Hubungi melalui WhatsApp" : "Contact us on WhatsApp")}</span><ArrowUpRight size={15} aria-hidden="true"/></a>
      </section>
    </div>

    <div className="renovation-footer-bottom">
      <small>{copy.copyright || `© 2026 Ruang Arsitek · ${id ? "Semua hak dilindungi." : "All rights reserved."} | RUDI ASMAN SALIM`}</small>
      <div><Link href={`/${locale}/privacy`}>{copy.privacyLink || (id ? "Privasi" : "Privacy")}</Link><Link href={`/${locale}/terms`}>{copy.termsLink || (id ? "Ketentuan" : "Terms")}</Link></div>
    </div>
  </footer>;
}

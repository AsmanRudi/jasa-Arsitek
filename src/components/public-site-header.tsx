"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { LanguageSwitch } from "@/components/language-switch";

export function PublicSiteHeader({ locale }: { locale: "id" | "en" }) {
  const [open, setOpen] = useState(false);
  const copy = locale === "id"
    ? { home: "BERANDA", design: "DESAIN RENOVASI", construction: "HASIL KONSTRUKSI", price: "HARGA", gallery: "GALERI", testimonials: "TESTIMONI KLIEN", contact: "KONTAK", menu: "Buka navigasi", close: "Tutup navigasi", logoAlt: "Ruang Reka · Arsitektur dan Renovasi" }
    : { home: "HOME", design: "RENOVATION DESIGN", construction: "BUILT WORK", price: "PRICING", gallery: "GALLERY", testimonials: "CLIENT STORIES", contact: "CONTACT", menu: "Open navigation", close: "Close navigation", logoAlt: "Ruang Reka · Architecture and Renovation" };
  const links = [
    [`/${locale}`, copy.home], [`/${locale}/portfolio`, copy.design], [`/${locale}/construction`, copy.construction],
    [`/${locale}/pricing`, copy.price], [`/${locale}/gallery`, copy.gallery], [`/${locale}/testimonials`, copy.testimonials], [`/${locale}/contact`, copy.contact],
  ];

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) { if (event.key === "Escape") setOpen(false); }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return <>
    <a className="skip-link" href="#main-content">{locale === "id" ? "Lewati ke konten" : "Skip to content"}</a>
    <header className="site-header renovation-header">
      <Link className="wordmark" href={`/${locale}`} aria-label={copy.logoAlt} onClick={() => setOpen(false)}>Ruang Reka<span>®</span><small>ARSITEKTUR · RENOVASI</small></Link>
      <nav className="desktop-nav renovation-nav" aria-label={locale === "id" ? "Navigasi utama" : "Main navigation"}>{links.map(([href, label], i) => <Link href={href} key={`${href}-${i}`}>{label}</Link>)}</nav>
      <div className="header-actions renovation-actions"><Link className="header-search-link" aria-label={locale === "id" ? "Cari situs" : "Search site"} href={`/${locale}/search`}><Search size={18}/></Link><LanguageSwitch/></div>
      <button className="menu-toggle" type="button" aria-label={open ? copy.close : copy.menu} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen((value) => !value)}>{open ? <X size={21}/> : <Menu size={21}/>}</button>
      <nav id="mobile-navigation" className={`mobile-nav ${open ? "is-open" : ""}`} aria-label={locale === "id" ? "Navigasi seluler" : "Mobile navigation"} inert={!open}>{links.map(([href, label], i) => <Link href={href} key={`${href}-${i}`} onClick={() => setOpen(false)}>{label}</Link>)}<Link href={`/${locale}/search`} onClick={() => setOpen(false)}>{locale === "id" ? "CARI" : "SEARCH"}</Link></nav>
    </header>
  </>;
}

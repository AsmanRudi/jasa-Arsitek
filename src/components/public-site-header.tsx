import { PublicSiteHeaderClient, type PublicNavigationLink } from "@/components/public-site-header-client";
import { getPublicPageCopy } from "@/lib/public-content";

const navigationItems = {
  id: [
    ["home", "BERANDA", ""],
    ["design", "LAYANAN", "/services"],
    ["gallery", "GALERI DESAIN", "/gallery"],
    ["construction", "HASIL KONSTRUKSI", "/construction"],
    ["pricing", "HARGA", "/pricing"],
    ["pbg-slf", "PBG / SLF", "/pbg-slf"],
    ["testimonials", "TESTIMONI KLIEN", "/testimonials"],
    ["contact", "KONTAK", "/contact"],
    ["about", "TENTANG KAMI", "/about"],
  ],
  en: [
    ["home", "HOME", ""],
    ["design", "SERVICES", "/services"],
    ["gallery", "DESIGN GALLERY", "/gallery"],
    ["construction", "BUILT WORK", "/construction"],
    ["pricing", "PRICING", "/pricing"],
    ["pbg-slf", "PBG / SLF", "/pbg-slf"],
    ["testimonials", "CLIENT STORIES", "/testimonials"],
    ["contact", "CONTACT", "/contact"],
    ["about", "ABOUT US", "/about"],
  ],
} as const;

export async function PublicSiteHeader({ locale }: { locale: "id" | "en" }) {
  const copy = await getPublicPageCopy("navigation", locale);
  const links: PublicNavigationLink[] = navigationItems[locale].map(([key, defaultLabel, path]) => ({
    href: `/${locale}${path}`,
    label: copy[`${key}.label`]?.trim() || defaultLabel,
  }));

  return <PublicSiteHeaderClient locale={locale} links={links}/>;
}

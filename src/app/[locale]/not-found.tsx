import Link from "next/link";
import { getLocale } from "next-intl/server";
import { PublicPageFrame } from "@/components/public-page-frame";

export default async function LocaleNotFound() {
  const locale = (await getLocale()) === "en" ? "en" : "id";
  return <PublicPageFrame locale={locale}><main className="public-page not-found-page"><p className="eyebrow">RUANG ARSITEK / 404</p><h1>{locale === "id" ? "Halaman ini belum ditemukan." : "This page could not be found."}</h1><p>{locale === "id" ? "Alamat mungkin berubah atau halaman yang Anda cari belum tersedia." : "The address may have changed, or the page you are looking for is not available."}</p><Link className="button button-dark" href={`/${locale}`}>{locale === "id" ? "Kembali ke beranda" : "Return to home"}</Link></main></PublicPageFrame>;
}

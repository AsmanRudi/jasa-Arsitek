import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Open_Sans } from "next/font/google";
import { routing } from "@/i18n/routing";
import { getPublicSiteUrl } from "@/lib/site-url";
import "../globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-open-sans",
});
export const metadata: Metadata = {
  metadataBase: getPublicSiteUrl(),
  title: { default: "Ruang Arsitek | Architecture, Interiors & Renovation", template: "%s | Ruang Arsitek" },
  description: "Architecture, interior design, renovation, and construction support shaped around how people use their spaces.",
  applicationName: "Ruang Arsitek",
  icons: { icon: "/images/ruang-arsitek-mark.png", shortcut: "/images/ruang-arsitek-mark.png", apple: "/images/ruang-arsitek-mark.png" },
  openGraph: { siteName: "Ruang Arsitek", type: "website", title: "Ruang Arsitek", description: "Architecture, interiors, and renovation shaped around real needs." },
};
export function generateStaticParams() { return routing.locales.map((locale) => ({ locale })); }
export const dynamic = "force-dynamic";
export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  return <html lang={locale}><body className={openSans.variable}><NextIntlClientProvider locale={locale} messages={messages}>{children}</NextIntlClientProvider></body></html>;
}

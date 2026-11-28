import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import "../globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "https://ruangreka.example"),
  title: { default: "Ruang Reka | Architecture, Interiors & Renovation", template: "%s | Ruang Reka" },
  description: "Architecture, interior design, renovation, and construction support shaped around how people use their spaces.",
  applicationName: "Ruang Reka",
  openGraph: { siteName: "Ruang Reka", type: "website", title: "Ruang Reka", description: "Architecture, interiors, and renovation shaped around real needs." },
};
export function generateStaticParams() { return routing.locales.map((locale) => ({ locale })); }
export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  return <html lang={locale}><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/></head><body><NextIntlClientProvider locale={locale} messages={messages}>{children}</NextIntlClientProvider></body></html>;
}

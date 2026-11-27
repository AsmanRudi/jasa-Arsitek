import { PublicSiteHeader } from "@/components/public-site-header";
import { WhatsAppContact } from "@/components/whatsapp-contact";
import { PublicSiteFooter } from "@/components/public-site-footer";

export function PublicPageFrame({ locale, children }: { locale: "id" | "en"; children: React.ReactNode }) {
  return <><PublicSiteHeader locale={locale}/><div id="main-content" tabIndex={-1}>{children}</div><PublicSiteFooter locale={locale}/><WhatsAppContact locale={locale}/></>;
}

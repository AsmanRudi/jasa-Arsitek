import { CustomerChat } from "@/components/customer-chat";

export function getWhatsAppContactHref(locale: "id" | "en", customMessage?: string) {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6282388587200").replace(/\D/g, "");
  const message = customMessage || (locale === "id" ? "Halo, saya ingin berdiskusi tentang proyek arsitektur atau renovasi." : "Hello, I would like to discuss an architecture or renovation project.");
  const validNumber = number && number.length >= 8 ? number : null;
  return validNumber
    ? `https://wa.me/${validNumber}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function WhatsAppContact({ locale }: { locale: "id" | "en" }) {
  const href = getWhatsAppContactHref(locale);

  return <CustomerChat locale={locale} whatsappHref={href}/>;
}

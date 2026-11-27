import { MessageCircle } from "lucide-react";

export function getWhatsAppContactHref(locale: "id" | "en") {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6282388587200").replace(/\D/g, "");
  const message = locale === "id" ? "Halo, saya ingin berdiskusi tentang proyek arsitektur atau renovasi." : "Hello, I would like to discuss an architecture or renovation project.";
  const validNumber = number && number.length >= 8 ? number : null;
  return validNumber
    ? `https://wa.me/${validNumber}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function WhatsAppContact({ locale }: { locale: "id" | "en" }) {
  const href = getWhatsAppContactHref(locale);

  return <a className="floating-whatsapp" href={href} target="_blank" rel="noopener noreferrer" aria-label={locale === "id" ? "Mulai chat konsultasi melalui WhatsApp" : "Start a consultation chat on WhatsApp"}>
    <MessageCircle size={19}/><span>{locale === "id" ? "Chat WhatsApp" : "Chat on WhatsApp"}</span>
  </a>;
}

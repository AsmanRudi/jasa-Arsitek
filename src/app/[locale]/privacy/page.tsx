import type { Metadata } from "next";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getPublicPageCopy } from "@/lib/public-content";

export const dynamic = "force-dynamic";

type PolicyPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PolicyPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? { title: "Privacy Information" } : { title: "Informasi Privasi" };
}

export default async function PrivacyPage({ params }: PolicyPageProps) {
  const { locale: requestedLocale } = await params;
  const id = requestedLocale !== "en";
  const locale = id ? "id" : "en";
  const copy = await getPublicPageCopy("privacy", locale);
  const defaults = id ? [
    ["Informasi yang Anda berikan", "Saat meminta konsultasi, Anda dapat memberikan nama, nomor telepon, lokasi proyek, serta kebutuhan renovasi atau pembangunan. Berikan hanya informasi yang diperlukan dan jangan mengirimkan kata sandi, data keuangan, atau informasi sensitif lainnya."],
    ["Cara informasi digunakan", "Informasi digunakan untuk memahami kebutuhan proyek, menjawab pertanyaan, dan menindaklanjuti permintaan Anda. Permintaan dari formulir PBG / SLF disimpan pada sistem konsultasi yang hanya dapat diakses oleh tim berwenang. Pesan yang dikirim melalui asisten virtual dapat diproses oleh penyedia layanan yang mendukung fitur tersebut. Percakapan hanya disimpan setelah Anda menyetujui pemberitahuan privasi di chat."],
    ["Berbagi informasi dan WhatsApp", "Kami tidak menjual informasi pribadi Anda. Informasi yang diperlukan dapat ditangani oleh penyedia layanan yang membantu menjalankan komunikasi di situs. Jika Anda memilih WhatsApp, pesan diproses oleh WhatsApp sesuai kebijakan privasi mereka dan baru terkirim setelah Anda meninjaunya serta menekan tombol kirim."],
    ["Permintaan dan pertanyaan privasi", "Anda dapat meminta koreksi atau penghapusan informasi konsultasi dengan menghubungi Ruang Arsitek melalui kanal WhatsApp yang tersedia di situs ini. Kami akan meninjau permintaan tersebut dan menindaklanjutinya sesuai kewajiban yang berlaku."],
  ] : [
    ["Information you provide", "When requesting a consultation, you may share your name, phone number, project location, and renovation or construction needs. Please provide only what is needed and do not send passwords, financial details, or other sensitive information."],
    ["How we use information", "We use this information to understand your project, answer questions, and follow up on your request. Requests submitted through the PBG / SLF form are stored in the consultation system, which is accessible only to authorized team members. Messages sent through the virtual assistant may be processed by service providers that support the feature. Conversations are stored only after you agree to the privacy notice shown in the chat."],
    ["Information sharing and WhatsApp", "We do not sell your personal information. Information needed to provide the site’s communication features may be handled by service providers. If you choose WhatsApp, your message is processed by WhatsApp under its privacy policy and is sent only after you review it and press send."],
    ["Privacy requests and questions", "You may request correction or deletion of consultation information by contacting Ruang Arsitek through the WhatsApp channel available on this website. We will review and handle your request in line with applicable obligations."],
  ];
  const sections = defaults.map(([title, body], index) => ({
    title: copy[`sections.${index + 1}.title`] || title,
    body: copy[`sections.${index + 1}.body`] || body,
  }));

  return <PublicPageFrame locale={locale}><main className="public-page legal-page"><section className="public-page-hero"><p className="eyebrow">RUANG ARSITEK / {id ? "PRIVASI" : "PRIVACY"}</p><h1>{copy["hero.title"] || (id ? "Informasi privasi Anda." : "Your privacy.")}</h1><p>{copy["hero.description"] || (id ? "Informasi tentang data yang Anda bagikan saat menghubungi Ruang Arsitek." : "How we handle information you share when contacting Ruang Arsitek.")}</p></section><div className="legal-sections">{sections.map(({ title, body }, index) => <section key={title}><span>0{index + 1}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main></PublicPageFrame>;
}

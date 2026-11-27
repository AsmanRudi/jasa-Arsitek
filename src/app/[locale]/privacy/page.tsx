import type { Metadata } from "next";
import { PublicPageFrame } from "@/components/public-page-frame";

type PolicyPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PolicyPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? { title: "Privacy Information | Ruang Reka" } : { title: "Informasi Privasi | Ruang Reka" };
}

export default async function PrivacyPage({ params }: PolicyPageProps) {
  const { locale: requestedLocale } = await params;
  const id = requestedLocale !== "en";
  const locale = id ? "id" : "en";
  const sections = id ? [
    ["Informasi yang Anda bagikan", "Situs ini tidak menyediakan formulir konsultasi atau akun pelanggan. Tombol WhatsApp hanya membuka percakapan dengan pesan awal; informasi tidak terkirim sampai Anda memilih mengirimkannya."],
    ["WhatsApp", "Jika Anda mengirim pesan, informasi akan diproses melalui WhatsApp dan diterima oleh nomor tujuan yang Anda pilih. Penggunaan WhatsApp mengikuti kebijakan privasi dan ketentuan layanan WhatsApp."],
    ["Penyimpanan situs", "Situs presentasi ini tidak menyimpan permintaan konsultasi atau data pelanggan ke dalam basis data. Jangan membagikan informasi sensitif yang tidak diperlukan melalui kanal komunikasi."],
    ["Pembaruan", "Informasi badan usaha dan kontak pengelola data perlu dilengkapi oleh pemilik usaha sebelum publikasi final. Halaman ini merupakan draf informasi awal."],
  ] : [
    ["Information you share", "This site does not provide a consultation form or customer accounts. The WhatsApp button only opens a conversation with a starter message; no information is sent until you choose to send it."],
    ["WhatsApp", "If you send a message, it is processed through WhatsApp and received by the destination number you choose. WhatsApp's privacy policy and terms apply to your use of that service."],
    ["Website storage", "This presentation site does not store consultation requests or customer data in a database. Avoid sharing sensitive information that is not needed for your inquiry."],
    ["Updates", "Business entity and data contact details should be completed by the business owner before final publication. This page is an initial draft."],
  ];

  return <PublicPageFrame locale={locale}><main className="public-page legal-page"><section className="public-page-hero"><p className="eyebrow">RUANG REKA / {id ? "PRIVASI" : "PRIVACY"}</p><h1>{id ? "Informasi privasi dan komunikasi." : "Privacy and communication."}</h1><p>{id ? "Ringkasan tentang kanal komunikasi pada situs presentasi Ruang Reka." : "A summary of communication channels on the Ruang Reka presentation site."}</p></section><p className="legal-review-note">{id ? "Draf awal — tinjau dan lengkapi dengan pemilik usaha sebelum publikasi." : "Initial draft — review and complete with the business owner before publication."}</p><div className="legal-sections">{sections.map(([title, body], index) => <section key={title}><span>0{index + 1}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main></PublicPageFrame>;
}

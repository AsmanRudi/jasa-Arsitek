import type { Metadata } from "next";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getPublicPageCopy } from "@/lib/public-content";

export const dynamic = "force-dynamic";

type TermsPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: TermsPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? { title: "Website Terms" } : { title: "Ketentuan Situs" };
}

export default async function TermsPage({ params }: TermsPageProps) {
  const { locale: requestedLocale } = await params;
  const id = requestedLocale !== "en";
  const locale = id ? "id" : "en";
  const copy = await getPublicPageCopy("terms", locale);
  const sections = id ? [
    ["Informasi layanan", "Konten situs menjelaskan layanan secara umum. Lingkup, keluaran, biaya, jadwal, dan tanggung jawab proyek ditentukan dalam penawaran dan persetujuan tertulis."],
    ["Harga dan konsultasi", "Informasi harga pada situs bersifat awal dan perlu dikonfirmasi sesuai lingkup proyek. Formulir PBG / SLF mengirim permintaan ke sistem konsultasi Ruang Arsitek untuk ditindaklanjuti tim. Formulir tidak mengirim pesan WhatsApp secara otomatis; tautan WhatsApp hanya digunakan jika Anda memilihnya."],
    ["Referensi visual", "Sebagian gambar merupakan visual konsep atau referensi editorial, bukan dokumentasi proyek klien. Testimoni hanya akan ditampilkan setelah konten dan izin publikasinya diverifikasi."],
    ["Hak penggunaan konten", "Teks dan materi visual di situs ini disediakan untuk membantu pengunjung mengenal Ruang Arsitek. Penggunaan ulang materi memerlukan izin dari pemilik hak terkait."],
    ["Pembaruan ketentuan", "Ketentuan ini merupakan draf awal dan perlu ditinjau pemilik usaha sebelum publikasi final."],
  ] : [
    ["Service information", "Website content describes services in general terms. Project scope, deliverables, fees, schedule, and responsibilities are set out in a proposal and written agreement."],
    ["Pricing and consultation", "Prices on this site are preliminary and must be confirmed against the project scope. The PBG / SLF form sends a request to Ruang Arsitek’s consultation system for team follow-up. It does not send an automatic WhatsApp message; WhatsApp links are used only when you choose them."],
    ["Visual references", "Some images are design concepts or editorial references, not documentation of client projects. Testimonials will be shown only after their content and publication permission are verified."],
    ["Use of content", "Text and visual materials are provided to help visitors learn about Ruang Arsitek. Reuse requires permission from the relevant rights holder."],
    ["Updates to these terms", "These terms are an initial draft and should be reviewed by the business owner before final publication."],
  ];

  return <PublicPageFrame locale={locale}><main className="public-page legal-page"><section className="public-page-hero"><p className="eyebrow">RUANG ARSITEK / {id ? "KETENTUAN" : "TERMS"}</p><h1>{copy["hero.title"] || (id ? "Panduan menggunakan situs ini." : "Using this website.")}</h1><p>{copy["hero.description"] || (id ? "Ketentuan awal untuk informasi dan materi pada situs Ruang Arsitek." : "Initial terms for information and materials on the Ruang Arsitek site.")}</p></section><p className="legal-review-note">{copy["review.note"] || (id ? "Draf awal — tinjau bersama pemilik usaha sebelum publikasi." : "Initial draft — review with the business owner before publication.")}</p><div className="legal-sections">{sections.map(([fallbackTitle, fallbackBody], index) => { const title = copy[`sections.${index + 1}.title`] || fallbackTitle; const body = copy[`sections.${index + 1}.body`] || fallbackBody; return <section key={title}><span>0{index + 1}</span><div><h2>{title}</h2><p>{body}</p></div></section>; })}</div></main></PublicPageFrame>;
}

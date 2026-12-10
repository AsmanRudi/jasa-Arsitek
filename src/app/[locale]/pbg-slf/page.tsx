import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import { PublicPageFrame } from "@/components/public-page-frame";
import { PbgSlfInquiryForm } from "@/components/pbg-slf-inquiry-form";
import { getPublicPageCopy } from "@/lib/public-content";
import { siteImages } from "@/features/public/site-images";

type PbgSlfPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PbgSlfPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "PBG & SLF Guidance", description: "Understand common PBG and SLF preparation steps and discuss your building needs." }
    : { title: "Persiapan PBG & SLF", description: "Kenali persiapan umum PBG dan SLF, lalu diskusikan kebutuhan bangunan Anda." };
}

export default async function PbgSlfPage({ params }: PbgSlfPageProps) {
  const { locale: requestedLocale } = await params;
  const locale = requestedLocale === "en" ? "en" : "id";
  const id = locale === "id";
  const copy = await getPublicPageCopy("pbg-slf", locale);
  const text = (key: string, fallback: string) => copy[key]?.trim() || fallback;
  const checklist = id
    ? ["Identitas pemohon dan data pemilik bangunan", "Bukti penguasaan atau kepemilikan tanah", "Dokumen kesesuaian pemanfaatan ruang (KRK / KKPR) dan dokumen lingkungan yang dipersyaratkan", "Rencana teknis: arsitektur, struktur, serta mekanikal, elektrikal, dan plumbing (MEP)"]
    : ["Applicant and building-owner information", "Land ownership or use evidence", "Spatial-use documents (KRK / KKPR) and required environmental documents", "Technical plans: architecture, structure, and mechanical, electrical, and plumbing (MEP)"];
  const slfChecklist = id
    ? ["Data pemilik dan kondisi bangunan", "Dokumen PBG / IMB atau rencana teknis yang tersedia", "Gambar bangunan terbangun (as-built drawing) dan dokumen pemeriksaan sesuai kondisi bangunan"]
    : ["Owner details and building condition", "Available PBG / IMB or technical plans", "As-built drawings and inspection documents relevant to the building"];

  return <PublicPageFrame locale={locale}>
    <main className="public-page pbg-slf-page">
      <section className="pbg-slf-hero">
        <div className="pbg-slf-hero-background" aria-hidden="true">
          <Image className="pbg-slf-hero-image" src={siteImages.pbg} alt="" fill priority sizes="100vw" />
        </div>
        <p className="eyebrow">RUANG ARSITEK / {text("hero.kicker", id ? "PERSIAPAN PERIZINAN" : "BUILDING APPROVAL GUIDANCE")}</p>
        <h1>{text("hero.title", id ? "Persiapan PBG dan SLF, dimulai dengan memahami kondisi bangunan." : "PBG and SLF preparation starts with understanding your building.")}</h1>
        <p>{text("hero.description", id ? "Kenali dokumen awal dan jalur konsultasi yang sesuai. Persyaratan akhir mengikuti jenis bangunan, kondisi proyek, dan ketentuan pemerintah daerah." : "Review common documents and discuss the right next step. Final requirements depend on building type, project conditions, and local government rules.")}</p>
        <a className="button button-dark" href="#konsultasi">{text("hero.cta", id ? "Cek kebutuhan awal" : "Review initial needs")}<ArrowUpRight size={16}/></a>
      </section>

      <section className="pbg-slf-definitions" aria-label={id ? "Perbedaan PBG dan SLF" : "PBG and SLF explained"}>
        <article><p className="eyebrow">01 / PBG</p><h2>{text("definition.pbg.title", id ? "Persetujuan sebelum pekerjaan bangunan." : "Approval before building work.")}</h2><p>{text("definition.pbg.body", id ? "PBG berkaitan dengan pembangunan baru, perubahan, perluasan, pengurangan, atau perawatan bangunan sesuai standar teknis." : "PBG concerns new construction, alteration, expansion, reduction, or maintenance in line with technical standards.")}</p></article>
        <article><p className="eyebrow">02 / SLF</p><h2>{text("definition.slf.title", id ? "Pernyataan bahwa bangunan aman dan layak digunakan." : "Confirmation that a building is safe to use.")}</h2><p>{text("definition.slf.body", id ? "SLF diterbitkan pemerintah setelah bangunan dinilai memenuhi persyaratan keselamatan dan fungsi bangunan. Jika bangunan yang sudah ada belum memiliki PBG, mungkin diperlukan proses PBG dan SLF secara bersamaan." : "The government issues an SLF after a building is checked against safety and functional requirements. Existing buildings without PBG may require PBG and SLF processing together.")}</p></article>
      </section>

      <section className="pbg-document-sections">
        <div className="pbg-section-heading"><p className="eyebrow">{text("documents.kicker", id ? "GAMBARAN DOKUMEN" : "DOCUMENT OVERVIEW")}</p><h2>{text("documents.title", id ? "Apa yang sebaiknya disiapkan?" : "What should you prepare?")}</h2><p>{text("documents.description", id ? "Daftar ini adalah panduan awal, bukan daftar resmi lengkap. SIMBG dan dinas teknis setempat menentukan persyaratan sesuai permohonan." : "This is an initial guide, not a complete official checklist. SIMBG and the local technical agency determine requirements for each application.")}</p></div>
        <div className="pbg-checklist-columns">
          <article><p className="eyebrow">PBG / {id ? "RENCANA" : "PLANNED WORK"}</p><h3>{text("documents.pbg.title", id ? "Untuk pembangunan atau perubahan" : "For construction or alterations")}</h3><ul>{checklist.map((item, index) => <li key={item}><Check size={17}/>{text(`documents.pbg.${index + 1}`, item)}</li>)}</ul></article>
          <article><p className="eyebrow">SLF / {id ? "BANGUNAN SELESAI" : "COMPLETED BUILDING"}</p><h3>{text("documents.slf.title", id ? "Untuk pemeriksaan keselamatan dan fungsi" : "For a building safety and function assessment")}</h3><ul>{slfChecklist.map((item, index) => <li key={item}><Check size={17}/>{text(`documents.slf.${index + 1}`, item)}</li>)}</ul></article>
        </div>
      </section>

      <section className="pbg-steps"><p className="eyebrow">{text("steps.kicker", id ? "ALUR SINGKAT" : "HOW IT WORKS")}</p><h2>{text("steps.title", id ? "Mulai dari pengecekan kebutuhan." : "Start with a needs review.")}</h2><div>{[[id ? "Ceritakan proyek" : "Describe your project", id ? "Isi data awal dan hal yang ingin ditanyakan." : "Share basic details and your questions."], [id ? "Tinjau dokumen" : "Review documents", id ? "Kami bantu mengidentifikasi dokumen yang perlu diperiksa lebih lanjut." : "We help identify which documents may need further review."], [id ? "Lanjutkan melalui SIMBG" : "Continue through SIMBG", id ? "Permohonan resmi diajukan daring melalui SIMBG dan diproses pemerintah kabupaten/kota." : "Official applications are submitted online through SIMBG and processed by the relevant local government."]].map(([title, description], index) => <article key={index}><span>0{index + 1}</span><h3>{text(`steps.${index + 1}.title`, title)}</h3><p>{text(`steps.${index + 1}.description`, description)}</p></article>)}</div></section>

      <section id="konsultasi" className="pbg-consultation"><PbgSlfInquiryForm locale={locale}/><aside><p className="eyebrow">{text("consultation.kicker", id ? "PENTING DIKETAHUI" : "PLEASE NOTE")}</p><h2>{text("consultation.title", id ? "Formulir ini untuk konsultasi awal." : "This form is for an initial consultation.")}</h2><p>{text("consultation.description", id ? "Formulir ini bukan permohonan resmi PBG atau SLF. Pengajuan dilakukan melalui SIMBG, sedangkan pemeriksaan dan penerbitan berada pada pemerintah sesuai kewenangannya." : "This is not an official PBG or SLF application. Applications go through SIMBG; assessment and issuance are handled by the government authority.")}</p><a href="https://simbg.pu.go.id/" target="_blank" rel="noopener noreferrer">{text("consultation.simbgLink", id ? "Buka portal resmi SIMBG" : "Open the official SIMBG portal")}<ArrowUpRight size={15}/></a><a href="https://sahabat.pu.go.id/post/id/layanan-kami/konsultasi-perizinan/konsultasi-uu-bangunan-gedung-dan-simbg" target="_blank" rel="noopener noreferrer">{text("consultation.ministryLink", id ? "Baca informasi dari Kementerian PU" : "Read Ministry of Public Works guidance")}<ArrowUpRight size={15}/></a></aside></section>
    </main>
  </PublicPageFrame>;
}

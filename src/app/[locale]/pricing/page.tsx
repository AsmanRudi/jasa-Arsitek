import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getPublicPageCopy } from "@/lib/public-content";
import { siteImages } from "@/features/public/site-images";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ locale: string }> };
type Localized = { id: string; en: string };
type TechnicalCategory = { title: Localized; items: Localized[] };

const areaFees = [
  ["0–250 m²", "Rp 42.000.000"], ["251–300 m²", "Rp 49.600.000"],
  ["301–350 m²", "Rp 57.200.000"], ["351–400 m²", "Rp 65.200.000"],
  ["401–450 m²", "Rp 72.000.000"], ["451–500 m²", "Rp 80.000.000"],
  ["501–600 m²", "Rp 92.000.000"], ["601–700 m²", "Rp 112.000.000"],
  ["701–800 m²", "Rp 132.000.000"], ["801–900 m²", "Rp 152.000.000"],
  ["901–1.000 m²", "Rp 176.000.000"], ["> 1.000 m²", "Rp 176.000/m²"],
];

const inclusions: Localized[] = [
  { id: "Konsultasi awal tanpa biaya", en: "Complimentary initial consultation" },
  { id: "Survey dan pengukuran bangunan yang sudah ada", en: "Survey and measurement of the existing building" },
  { id: "Pengembangan konsep denah dan sketsa", en: "Floor plan concept and sketch development" },
  { id: "Denah arsitektur dalam format CAD", en: "Architectural floor plans in CAD format" },
  { id: "Model arsitektur tiga dimensi", en: "Three-dimensional architectural model" },
  { id: "Visual eksterior 3D (10–30 sudut pandang)", en: "3D exterior views (10–30 viewpoints)" },
  { id: "Visual final (3–5 sudut pandang)", en: "Final visuals (3–5 viewpoints)" },
  { id: "Gambar teknis arsitektur, struktur, serta titik elektrikal dan pipa", en: "Architectural and structural drawings, plus electrical and plumbing layouts" },
  { id: "Rencana Anggaran Biaya (RAB)", en: "Project cost estimate / bill of quantities" },
  { id: "Satu set gambar cetak dan file digital yang dikirim melalui JNE, J&T, POS, atau kurir instan", en: "One printed set and digital files delivered through courier services" },
];

const technicalCategories: TechnicalCategory[] = [
  {
    title: { id: "Gambar teknis arsitektur", en: "Architectural technical drawings" },
    items: [
      { id: "Denah lantai dasar kondisi awal dan rancangan baru", en: "Existing and proposed ground-floor plans" },
      { id: "Denah lantai satu kondisi awal dan rancangan baru", en: "Existing and proposed first-floor plans" },
      { id: "Denah lantai dua dan seterusnya, kondisi awal serta rancangan baru", en: "Existing and proposed second-floor and upper-level plans" },
      { id: "Denah atap", en: "Roof plan" },
      { id: "Tampak depan", en: "Front elevation" },
      { id: "Tampak sisi kanan", en: "Right-side elevation" },
      { id: "Tampak sisi kiri", en: "Left-side elevation" },
      { id: "Tampak belakang", en: "Rear elevation" },
      { id: "Potongan bangunan A–A", en: "Building section A–A" },
      { id: "Potongan bangunan B–B", en: "Building section B–B" },
      { id: "Potongan bangunan C–C", en: "Building section C–C" },
      { id: "Potongan bangunan D–D", en: "Building section D–D" },
      { id: "Rencana kusen pintu dan jendela untuk lantai dasar", en: "Ground-floor door and window schedule" },
      { id: "Rencana kusen pintu dan jendela untuk lantai satu", en: "First-floor door and window schedule" },
      { id: "Rencana kusen pintu dan jendela untuk lantai dua dan seterusnya", en: "Door and window schedule for upper floors" },
      { id: "Rencana kusen pintu dan jendela pada area atap", en: "Door and window schedule for roof level" },
      { id: "Detail kusen: denah, tampak, dan potongan", en: "Joinery details: plan, elevation, and section" },
      { id: "Rencana plafon lantai dasar", en: "Ground-floor ceiling plan" },
      { id: "Rencana plafon lantai satu", en: "First-floor ceiling plan" },
      { id: "Rencana plafon lantai dua dan seterusnya", en: "Ceiling plan for upper floors" },
      { id: "Rencana pola lantai dasar", en: "Ground-floor finish plan" },
      { id: "Rencana pola lantai satu", en: "First-floor finish plan" },
      { id: "Rencana pola lantai dua dan seterusnya", en: "Floor finish plan for upper floors" },
      { id: "Denah untuk semua kamar mandi", en: "Plans for all bathrooms" },
      { id: "Detail kamar mandi, potongan A–A", en: "Bathroom detail, section A–A" },
      { id: "Detail kamar mandi, potongan B–B", en: "Bathroom detail, section B–B" },
      { id: "Detail kamar mandi, potongan C–C", en: "Bathroom detail, section C–C" },
      { id: "Detail kamar mandi, potongan D–D", en: "Bathroom detail, section D–D" },
      { id: "Denah tangga untuk tiap lantai", en: "Stair plans for each floor" },
      { id: "Detail tangga untuk tiap lantai", en: "Stair details for each floor" },
      { id: "Detail pagar", en: "Fence detail" },
    ],
  },
  {
    title: { id: "Gambar teknis struktur bangunan", en: "Structural engineering drawings" },
    items: [
      { id: "Denah pondasi telapak atau bore pile", en: "Spread-footing or bored-pile foundation plan" },
      { id: "Denah pondasi batu kali", en: "Stone-masonry foundation plan" },
      { id: "Rencana tie beam dan kolom lantai dasar", en: "Ground-floor tie-beam and column plan" },
      { id: "Rencana balok dan kolom lantai satu", en: "First-floor beam and column plan" },
      { id: "Rencana balok dan kolom lantai dua dan seterusnya", en: "Beam and column plans for upper floors" },
      { id: "Rencana balok atap dan talang", en: "Roof beam and gutter plan" },
      { id: "Rencana pembesian pelat lantai dasar", en: "Ground-floor slab reinforcement plan" },
      { id: "Rencana pembesian pelat lantai satu", en: "First-floor slab reinforcement plan" },
      { id: "Rencana pembesian pelat lantai dua dan seterusnya", en: "Slab reinforcement plans for upper floors" },
      { id: "Rencana pembesian pelat atap dan talang", en: "Roof and gutter slab reinforcement plan" },
      { id: "Detail pondasi telapak atau bore pile", en: "Spread-footing or bored-pile foundation detail" },
      { id: "Detail pondasi batu kali", en: "Stone-masonry foundation detail" },
      { id: "Detail penulangan kolom", en: "Column reinforcement detail" },
      { id: "Detail penulangan tie beam", en: "Tie-beam reinforcement detail" },
      { id: "Detail penulangan balok", en: "Beam reinforcement detail" },
      { id: "Denah, potongan, dan pembesian struktur tangga", en: "Stair structure plan, section, and reinforcement" },
    ],
  },
  {
    title: { id: "Gambar teknis elektrikal dan plumbing", en: "Electrical and plumbing drawings" },
    items: [
      { id: "Rencana titik lampu dan saklar lantai dasar", en: "Ground-floor lighting and switch layout" },
      { id: "Rencana titik lampu dan saklar lantai satu", en: "First-floor lighting and switch layout" },
      { id: "Rencana titik lampu dan saklar lantai dua dan seterusnya", en: "Lighting and switch layouts for upper floors" },
      { id: "Rencana stop kontak dan AC lantai dasar", en: "Ground-floor socket and air-conditioning layout" },
      { id: "Rencana stop kontak dan AC lantai satu", en: "First-floor socket and air-conditioning layout" },
      { id: "Rencana stop kontak dan AC lantai dua dan seterusnya", en: "Socket and air-conditioning layouts for upper floors" },
      { id: "Rencana stop kontak dan AC area atap", en: "Roof-level socket and air-conditioning layout" },
      { id: "Denah sistem penangkal petir", en: "Lightning-protection system plan" },
      { id: "Detail sistem penangkal petir", en: "Lightning-protection system detail" },
      { id: "Instalasi air bersih dan air panas lantai dasar", en: "Ground-floor cold- and hot-water layout" },
      { id: "Instalasi air bersih dan air panas lantai satu", en: "First-floor cold- and hot-water layout" },
      { id: "Instalasi air bersih dan air panas lantai dua dan seterusnya", en: "Cold- and hot-water layouts for upper floors" },
      { id: "Instalasi air bersih dan air panas area atap", en: "Roof-level cold- and hot-water layout" },
      { id: "Instalasi air kotor, buangan, dan air hujan lantai dasar", en: "Ground-floor wastewater, drainage, and rainwater layout" },
      { id: "Instalasi air kotor, buangan, dan air hujan lantai satu", en: "First-floor wastewater, drainage, and rainwater layout" },
      { id: "Instalasi air kotor, buangan, dan air hujan lantai dua dan seterusnya", en: "Wastewater, drainage, and rainwater layouts for upper floors" },
      { id: "Instalasi air kotor, buangan, dan air hujan area atap", en: "Roof-level wastewater, drainage, and rainwater layout" },
      { id: "Detail septic tank atau bio tank", en: "Septic-tank or bio-tank detail" },
      { id: "Detail control box dan biopori", en: "Control-box and biopore detail" },
      { id: "Detail ground tank", en: "Ground-tank detail" },
      { id: "Rencana instalasi pipa kolam renang", en: "Swimming-pool piping layout" },
    ],
  },
];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "Home Renovation Design Pricing", description: "Review reference price tiers and the design drawing package for home renovation." }
    : { title: "Harga Jasa Desain Renovasi Rumah", description: "Tinjau tarif acuan dan kelengkapan gambar desain renovasi rumah." };
}

export default async function PricingPage({ params }: PageProps) {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "id";
  const id = lang === "id";
  const copy = await getPublicPageCopy("pricing", lang);
  const t = (key: string, fallback: string) => copy[key] || fallback;
  return <PublicPageFrame locale={lang}><main className="public-page renovation-pricing-page">
    <header className="pricing-page-intro">
      <div className="pricing-page-intro-background" aria-hidden="true">
        <Image className="pricing-page-intro-image" src={siteImages.pricing.hero} alt="" fill priority sizes="100vw" />
      </div>
      <div><p className="renovation-kicker">{t("hero.kicker", id ? "RENCANA BIAYA RENOVASI" : "RENOVATION DESIGN FEES")}</p><h1>{t("hero.title", id ? "Harga jasa desain renovasi rumah" : "Home renovation design fees")}</h1></div>
      <p>{t("hero.description", id ? "Lihat kisaran biaya dan lingkup desain untuk merencanakan renovasi dengan lebih tenang." : "Explore design fee ranges and scope to plan your renovation with clarity.")}</p>
    </header>

    <section className="renovation-pricing-table-wrap renovation-area-pricing">
      <div className="renovation-pricing-table-title"><p className="renovation-kicker">{t("fees.kicker", id ? "TARIF ACUAN" : "REFERENCE RATES")}</p><h2>{t("fees.title", id ? "Biaya desain arsitektur" : "Architectural design fees")}</h2><p className="pricing-table-intro">{t("fees.description", id ? "Besaran biaya mengikuti luas bangunan. Tarif akhir dibahas setelah kebutuhan dan lingkup pekerjaan dipahami." : "Fees follow the building area. Final pricing is discussed after the project needs and scope are understood.")}</p></div>
      <div className="renovation-pricing-table-scroll"><table className="renovation-pricing-table"><thead><tr><th>{t("fees.areaLabel", id ? "Luas bangunan" : "Building area")}</th><th>{t("fees.amountLabel", id ? "Biaya desain" : "Design fee")}</th></tr></thead><tbody>{areaFees.map(([area, fee], index)=><tr key={area}><th scope="row">{copy[`fees.${index + 1}.area`] || area}</th><td data-label={t("fees.amountLabel", id ? "Biaya desain" : "Design fee")}>{copy[`fees.${index + 1}.amount`] || fee}</td></tr>)}</tbody></table></div>
      <p className="renovation-pricing-note">{t("fees.note", id ? "Tarif dan cakupan ini merupakan materi acuan untuk review klien, bukan penawaran resmi Ruang Arsitek. Harga final mengikuti lingkup proyek yang disepakati." : "These rates and inclusions are reference material for client review, not an official Ruang Arsitek quote. Final pricing depends on the agreed project scope.")}</p>
    </section>

    <section className="renovation-deliverables renovation-pricing-deliverables">
      <div><p className="renovation-kicker">{t("deliverables.kicker", id ? "LINGKUP DESAIN" : "DESIGN SCOPE")}</p><h2>{t("deliverables.title", id ? "Apa saja yang Anda dapatkan" : "What your design package includes")}</h2><p>{t("deliverables.description", id ? "Setiap tahap membantu mengubah kebutuhan ruang menjadi rencana renovasi yang lebih jelas." : "Each stage turns your spatial needs into a clearer renovation plan.")}</p></div>
      <div className="renovation-pricing-deliverable-content">
        <ol className="renovation-inclusion-list">{inclusions.map((item, i)=><li key={item.id}><span>{String(i+1).padStart(2,"0")}</span>{copy[`deliverables.${i + 1}`] || item[lang]}</li>)}</ol>
        <div className="pricing-design-samples">
          {[
            { src: siteImages.pricing.floorPlan, title: ["4. Gambar Teknis Arsitektur", "4. Architectural Drawings"], caption: ["Contoh denah ruang rapat, ruang duduk, dan musala", "Sample meeting room, sitting area, and prayer room plan"], alt: ["Denah Mini Aula Polada berisi ruang rapat, ruang duduk, musala, dan ukuran bangunan", "Mini Aula Polada floor plan with a meeting room, sitting area, prayer room, and dimensions"] },
            { src: siteImages.pricing.model, title: ["5. Model 3D Arsitektur", "5. Architectural 3D Model"], caption: ["Visual rumah, kolam, dan halaman dari atas", "Aerial view of a home, pool, and garden"], alt: ["Model 3D rumah tampak atas dengan kolam renang, area parkir, dan halaman", "Aerial 3D home model with a swimming pool, parking area, and garden"] },
            { src: siteImages.pricing.exterior, title: ["6. Visual Eksterior 3D", "6. 3D Exterior Visual"], caption: ["Visual fasad hunian Genery Residence tipe 75", "Genery Residence type 75 facade visualization"], alt: ["Fasad Genery Residence tipe 75 dengan atap gelap dan aksen horizontal kuning", "Genery Residence type 75 facade with a dark roof and yellow horizontal accent"] },
            { src: siteImages.pricing.final, title: ["7. Visual Final", "7. Final Visual"], caption: ["Visual hunian A-frame dengan bukaan kaca dan tanaman tropis", "A-frame home visualization with glazed openings and tropical planting"], alt: ["Fasad hunian A-frame dengan bukaan kaca tinggi, aksen kayu, dan pohon palem", "A-frame home facade with tall glazed openings, timber accents, and palm trees"] },
          ].map((sample, index) => <figure className={`pricing-design-sample${index === 2 ? " pricing-design-sample-exterior" : ""}${index === 3 ? " pricing-design-sample-final" : ""}`} key={sample.src}><figcaption><strong>{t(`samples.${index + 1}.title`, sample.title[id ? 0 : 1])}</strong><span>{t(`samples.${index + 1}.caption`, sample.caption[id ? 0 : 1])}</span></figcaption><div><Image src={sample.src} alt={sample.alt[id ? 0 : 1]} fill sizes="(max-width: 760px) 100vw, 88vw"/></div></figure>)}
        </div>
        <p className="renovation-list-note">{t("deliverables.note", id ? "Gambar pilihan dari arsip desain Ruang Arsitek sebagai contoh visual. Gambar denah ini bukan dokumen konstruksi atau gambar kerja untuk pelaksanaan." : "Selected images from the Ruang Arsitek design archive are shown as visual examples. The floor plan is not a construction document or executable working drawing.")}</p>
      </div>
    </section>

    <section className="renovation-price-service-notes"><article><p className="renovation-kicker">{t("consultation.online.title", id ? "KONSULTASI & DESAIN" : "CONSULTATION & DESIGN")}</p><p>{t("consultation.online.body", id ? "Konsultasi dan pembahasan desain dapat dilakukan secara online untuk kebutuhan proyek di Indonesia." : "Consultation and design discussions can be held online for projects across Indonesia.")}</p></article><article><p className="renovation-kicker">{t("consultation.survey.title", id ? "MEETING & SURVEY" : "MEETINGS & SURVEYS")}</p><p>{t("consultation.survey.body", id ? "Meeting, survey, dan pengukuran langsung dibahas berdasarkan lokasi serta ketentuan yang disepakati." : "In-person meetings, surveys, and measurements are arranged according to location and agreed terms.")}</p></article></section>

    <section className="renovation-technical-specs"><div className="renovation-section-heading"><div><p className="renovation-kicker">{t("technical.kicker", id ? "RINCIAN DOKUMEN" : "DRAWING SCHEDULE")}</p><h2>{t("technical.title", id ? "Daftar gambar teknis" : "Technical drawing schedule")}</h2></div><p>{t("technical.description", id ? "Daftar berikut merupakan acuan lingkup gambar dan perlu disesuaikan dengan kebutuhan tiap proyek." : "The following schedule is a reference and should be tailored to each project’s needs.")}</p></div><div className="renovation-technical-list">{technicalCategories.map((category, categoryIndex)=><details className="renovation-technical-category" key={category.title.id}><summary><span>0{categoryIndex+1}</span><strong>{t(`technical.${categoryIndex+1}.title`, category.title[lang])}</strong><small>{category.items.length} {id ? "item" : "items"}</small></summary><ol>{category.items.map((item, index)=><li key={item.id}><span>{String(index+1).padStart(2,"0")}</span>{t(`technical.${categoryIndex+1}.${index+1}`, item[lang])}</li>)}</ol></details>)}</div></section>

    <section className="renovation-list-cta"><div><p className="renovation-kicker">{t("cta.kicker", id ? "KONSULTASIKAN KEBUTUHAN ANDA" : "DISCUSS YOUR PROJECT")}</p><h2>{t("cta.title", id ? "Minta rincian penawaran setelah lingkup Ruang Arsitek ditetapkan." : "Request a detailed quote after Ruang Arsitek’s scope is defined.")}</h2></div><Link href={`/${lang}/contact`}>{t("cta.button", id ? "Konsultasi" : "Get in touch")}<ArrowUpRight size={17}/></Link></section>
  </main></PublicPageFrame>;
}

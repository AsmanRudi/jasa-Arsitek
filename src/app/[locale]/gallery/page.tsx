import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getPublicPageCopy, getPublishedContent } from "@/lib/public-content";
import { siteImages } from "@/features/public/site-images";
import { curatedGallery } from "@/features/public/curated-gallery";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> };
const pageSize = 6;
const gallery = [
  { tile: 0, id: "Interior Taman Indoor dengan panel geometris", en: "Taman Indoor with geometric interior details" },
  { tile: 1, id: "Gerbang 7A Residence dengan lanskap tropis", en: "The 7A Residence entrance in a tropical setting" },
  { tile: 2, id: "Ruang keluarga dengan tata duduk formal", en: "A formal living room arrangement" },
  { tile: 3, id: "Interior Uncu Caffe dengan dinding grafis", en: "Uncu Caffe interior with a graphic feature wall" },
  { tile: 4, id: "Townhouse modern dengan panel geometris", en: "Modern townhouses with geometric screens" },
  { tile: 5, id: "Denah ruang rapat, ruang duduk, dan musala", en: "Floor plan for a meeting room, sitting area, and prayer room" },
  { tile: 6, id: "Model 3D rumah, kolam, dan halaman", en: "3D model of a home, pool, and garden" },
  { tile: 7, id: "Fasad Genery Residence tipe 50", en: "Genery Residence type 50 facade" },
  { tile: 8, id: "Kafe kontainer dengan area duduk terbuka", en: "Container café with open-air seating" },
].map((item) => ({ ...item, image: siteImages.gallery[item.tile]! }));
const allGalleryImages = [
  ...gallery,
  ...curatedGallery.map((item, index) => ({ ...item, tile: gallery.length + index })),
];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "Renovation Inspiration", description: "Explore architectural, interior, and landscape design visuals from the Ruang Arsitek archive." }
    : { title: "Inspirasi Renovasi", description: "Jelajahi visual desain arsitektur, interior, dan lanskap dari arsip Ruang Arsitek." };
}

export default async function GalleryPage({ params, searchParams }: PageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const lang = locale === "en" ? "en" : "id";
  const id = lang === "id";
  const [publishedItems, copy] = await Promise.all([getPublishedContent("GALLERY", lang), getPublicPageCopy("gallery", lang)]);
  const uploadedImages = publishedItems.flatMap((item) => item.images.map((image) => ({ item, image })));
  const total = allGalleryImages.length + uploadedImages.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const parsedPage = Number.parseInt(query.page ?? "1", 10);
  const currentPage = Number.isFinite(parsedPage) ? Math.min(Math.max(parsedPage, 1), pageCount) : 1;
  const pageStart = (currentPage - 1) * pageSize;
  const visibleUploads = uploadedImages.map((entry, index) => ({ type: "upload" as const, ...entry, index }));
  const visibleConcepts = allGalleryImages.map((item, index) => ({ type: "concept" as const, item, index: uploadedImages.length + index }));
  const visibleItems = [...visibleUploads, ...visibleConcepts].slice(pageStart, pageStart + pageSize);
  const pageNumbers: (number | "ellipsis")[] = pageCount <= 5
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : [...new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount].filter((value) => value >= 1 && value <= pageCount))]
        .sort((a, b) => a - b)
        .flatMap((value, index, values) => index > 0 && value - values[index - 1] > 1 ? ["ellipsis", value] : [value]);
  const galleryLabels = id
    ? { pages: "Halaman galeri", previous: "Halaman sebelumnya", next: "Halaman berikutnya", showing: "Menampilkan", of: "dari" }
    : { pages: "Gallery pages", previous: "Previous page", next: "Next page", showing: "Showing", of: "of" };

  return <PublicPageFrame locale={lang}>
    <main className="public-page renovation-list-page reference-gallery-page">
      <section className="renovation-list-heading reference-gallery-heading">
        <p className="renovation-kicker">{copy["hero.kicker"] || (id ? "RUANG ARSITEK / INSPIRASI RENOVASI" : "RUANG ARSITEK / RENOVATION INSPIRATION")}</p>
        <h1>{copy["hero.title"] || (id ? "Rumah yang lebih pas dimulai dari sebuah gagasan." : "A home that fits you starts with an idea.")}</h1>
      </section>
      <p className="renovation-list-note">{copy["gallery.note"] || (id ? "Pilihan gambar dari arsip desain Ruang Arsitek." : "Selected images from the Ruang Arsitek design archive.")}</p>
      <p className="reference-gallery-count" aria-live="polite">{galleryLabels.showing} {total ? pageStart + 1 : 0}–{Math.min(pageStart + pageSize, total)} {galleryLabels.of} {total} {id ? "visual" : "visuals"}</p>
      <div className="reference-gallery-grid">
        {visibleItems.map((entry) => entry.type === "concept" ? (() => {
          const { item, index } = entry;
          return <figure className="reference-gallery-card" key={`concept-${item.tile}`}>
            <div className="reference-gallery-image"><Image src={item.image} alt={item[lang]} fill sizes="(max-width: 760px) 100vw, 33vw" /></div>
            <figcaption><span>{String(index + 1).padStart(2, "0")}</span><strong>{copy[`gallery.${item.tile}.title`] || item[lang]}</strong><ArrowUpRight size={17} aria-hidden="true"/></figcaption>
          </figure>;
        })() : <figure className="reference-gallery-card" key={`${entry.item.id}-${entry.index}`}>
          <div className="reference-gallery-image is-uploaded" role="img" aria-label={entry.image.altText}>
            <Image src={entry.image.url} alt={entry.image.altText} fill sizes="(max-width: 760px) 100vw, 33vw" unoptimized />
          </div>
          <figcaption><span>{String(entry.index + 1).padStart(2, "0")}</span><strong>{entry.item.title}</strong><ArrowUpRight size={17} aria-hidden="true"/></figcaption>
        </figure>)}
      </div>
      {pageCount > 1 && <nav className="renovation-pagination" aria-label={galleryLabels.pages}>
        <Link className={currentPage === 1 ? "is-disabled" : ""} href={`/${lang}/gallery?page=${Math.max(1, currentPage - 1)}`} aria-label={galleryLabels.previous} aria-disabled={currentPage === 1}><ChevronLeft size={18}/></Link>
        {pageNumbers.map((pageNumber, index) => pageNumber === "ellipsis"
          ? <span className="gallery-pagination-ellipsis" key={`ellipsis-${index}`} aria-hidden="true">…</span>
          : <Link key={pageNumber} className={pageNumber === currentPage ? "is-current" : ""} href={`/${lang}/gallery?page=${pageNumber}`} aria-current={pageNumber === currentPage ? "page" : undefined} aria-label={`${id ? "Halaman" : "Page"} ${pageNumber}`}>{pageNumber}</Link>)}
        <Link className={currentPage === pageCount ? "is-disabled" : ""} href={`/${lang}/gallery?page=${Math.min(pageCount, currentPage + 1)}`} aria-label={galleryLabels.next} aria-disabled={currentPage === pageCount}><ChevronRight size={18}/></Link>
      </nav>}
      <section className="reference-gallery-cta">
        <p className="renovation-kicker">{copy["cta.kicker"] || (id ? "PUNYA RENCANA RENOVASI?" : "PLANNING A RENOVATION?")}</p>
        <h2>{copy["cta.title"] || (id ? "Mari cari arah desain yang terasa seperti rumah Anda." : "Let’s find a design direction that feels like home.")}</h2>
        <Link href={`/${lang}/contact`}>{copy["cta.button"] || (id ? "Ceritakan rencana Anda" : "Tell us what you have in mind")}<ArrowUpRight size={17}/></Link>
      </section>
    </main>
  </PublicPageFrame>;
}

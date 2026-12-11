import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { portfolioReferences } from "@/features/public/portfolio-references";
import { siteImages } from "@/features/public/site-images";
import type { PublishedContent } from "@/lib/public-content";

const pageSize = 4;

export function RenovationProjectList({ locale, type = "design", page = 1, publishedItems = [] }: { locale: "id" | "en"; type?: "design" | "construction"; page?: number; publishedItems?: PublishedContent[] }) {
  const isId = locale === "id";
  const items = portfolioReferences[locale];
  const itemCount = publishedItems.length || items.length;
  const pageCount = Math.ceil(itemCount / pageSize);
  const currentPage = Math.min(Math.max(page, 1), pageCount);
  const pageItems = items.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const publishedPageItems = publishedItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const pagePath = type === "design" ? "portfolio" : "construction";
  const labels = isId
    ? { designImage: "GAMBAR DESAIN", count: "gambar desain", detail: "Lihat inspirasi", previous: "Halaman sebelumnya", next: "Halaman berikutnya", page: "Halaman" }
    : { designImage: "DESIGN IMAGE", count: "design images", detail: "View inspiration", previous: "Previous page", next: "Next page", page: "Page" };

  return <>
    {publishedItems.length > 0 && <p className="renovation-list-note">{isId ? "Karya renovasi yang diterbitkan oleh Ruang Arsitek." : "Renovation projects published by Ruang Arsitek."}</p>}
    <p className="renovation-list-count">{itemCount} {labels.count}<span> · {labels.page} {currentPage} / {pageCount}</span></p>
    <div className="renovation-list-grid">
      {publishedItems.length ? publishedPageItems.map((item, index) => {
        const imageSources = item.images.slice(0, 2).map(({ url }) => url);
        const isWideFinalCard = index === publishedPageItems.length - 1 && (
          (type === "design" && publishedPageItems.length % 2 === 1) ||
          (type === "construction" && publishedPageItems.length % 2 === 0)
        );
        if (!imageSources.length) imageSources.push(siteImages.homeProjects[0]);
        return <article className={`renovation-list-card${type === "construction" ? " renovation-list-card--construction" : ""}${isWideFinalCard ? " renovation-list-card--wide" : ""}`} style={isWideFinalCard ? { gridColumn: "1 / -1" } : undefined} key={item.id}>
          <Link href={`/${locale}/portfolio/${item.slug}`}>
            <div className={`renovation-list-pair${imageSources.length === 1 ? " renovation-list-pair--single" : ""}`}>
              {imageSources.map((image, index) => <figure key={`${image}-${index}`}><div><Image src={image} alt={item.images[index]?.altText || `${item.title} — ${labels.designImage}`} fill sizes="(max-width: 700px) 100vw, 50vw" unoptimized /><figcaption>{labels.designImage}</figcaption></div></figure>)}
            </div>
            <div className="renovation-list-caption"><div>{item.publishedAt && <time dateTime={item.publishedAt}>{new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { dateStyle: "long" }).format(new Date(item.publishedAt))}</time>}<h2>{item.title}</h2><p>{item.category || item.summary}</p></div><ArrowUpRight size={17}/></div>
          </Link>
        </article>;
      }) : pageItems.map((item, index) => {
        const images = siteImages.portfolio[item.slug];
        const imageSources = [images.primary, images.secondary].filter((image): image is string => Boolean(image));
        const isWideFinalCard = index === pageItems.length - 1 && (
          (type === "design" && pageItems.length % 2 === 1) ||
          (type === "construction" && pageItems.length % 2 === 0)
        );
        return <article className={`renovation-list-card${type === "construction" ? " renovation-list-card--construction" : ""}${isWideFinalCard ? " renovation-list-card--wide" : ""}`} style={isWideFinalCard ? { gridColumn: "1 / -1" } : undefined} key={item.slug}>
          <Link href={`/${locale}/portfolio/${item.slug}`}>
            <div className={`renovation-list-pair${imageSources.length === 1 ? " renovation-list-pair--single" : ""}`}>
              {imageSources.map((image, index) => <figure key={image}><div><Image src={image} alt={item.imageAlt[index] ?? item.imageAlt[0]} fill sizes="(max-width: 700px) 100vw, 50vw"/><figcaption>{labels.designImage}</figcaption></div></figure>)}
            </div>
            <div className="renovation-list-caption"><div><h2>{item.title}</h2><p>{item.label}</p></div><ArrowUpRight size={17}/></div>
          </Link>
        </article>;
      })}
    </div>
    {pageCount > 1 && <nav className="renovation-pagination" aria-label={locale === "id" ? "Navigasi halaman desain" : "Design pages"}>
      <Link href={`/${locale}/${pagePath}?page=${Math.max(1, currentPage - 1)}`} aria-label={labels.previous} aria-disabled={currentPage === 1} className={currentPage === 1 ? "is-disabled" : ""}><ChevronLeft size={18}/></Link>
      {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => <Link key={pageNumber} href={`/${locale}/${pagePath}?page=${pageNumber}`} aria-label={`${labels.page} ${pageNumber}`} aria-current={pageNumber === currentPage ? "page" : undefined} className={pageNumber === currentPage ? "is-current" : ""}>{pageNumber}</Link>)}
      <Link href={`/${locale}/${pagePath}?page=${Math.min(pageCount, currentPage + 1)}`} aria-label={labels.next} aria-disabled={currentPage === pageCount} className={currentPage === pageCount ? "is-disabled" : ""}><ChevronRight size={18}/></Link>
    </nav>}
  </>;
}

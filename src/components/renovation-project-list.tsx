import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { portfolioReferences } from "@/features/public/portfolio-references";
import type { PublishedContent } from "@/lib/public-content";

const alternateImages = ["photo-1600210492486-724fe5c67fb0", "photo-1600607687939-ce8a6c25118c", "photo-1600566753086-00f18fb6b3ea"];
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
    ? { before: "SEBELUM", design: "DESAIN RENOVASI", built: "HASIL KONSTRUKSI", note: "Semua visual merupakan konsep inspirasi, bukan dokumentasi proyek klien Ruang Arsitek.", count: "inspirasi visual", detail: "Lihat inspirasi", previous: "Halaman sebelumnya", next: "Halaman berikutnya", page: "Halaman" }
    : { before: "BEFORE", design: "RENOVATION DESIGN", built: "BUILT RESULT", note: "All visuals are inspiration concepts, not documentation of Ruang Arsitek client projects.", count: "visual references", detail: "View inspiration", previous: "Previous page", next: "Next page", page: "Page" };

  return <>
    <p className="renovation-list-note">{publishedItems.length ? (isId ? "Karya renovasi yang diterbitkan oleh Ruang Arsitek." : "Renovation projects published by Ruang Arsitek.") : labels.note}</p>
    <p className="renovation-list-count">{itemCount} {labels.count}<span> · {labels.page} {currentPage} / {pageCount}</span></p>
    <div className="renovation-list-grid">
      {publishedItems.length ? publishedPageItems.map((item) => {
        const firstImage = item.images[0]?.url ?? "/images/portfolio-tropical-renovation-concept.png";
        const secondImage = item.images[1]?.url ?? firstImage;
        return <article className="renovation-list-card" key={item.id}>
          <Link href={`/${locale}/portfolio/${item.slug}`}>
            <div className="renovation-list-pair">
              {[firstImage, secondImage].map((image, index) => <figure key={`${image}-${index}`}><div><Image src={image} alt={`${item.title} — ${index === 0 ? labels.before : labels.design}`} fill sizes="(max-width: 700px) 100vw, 50vw" unoptimized /></div><figcaption>{index === 0 ? labels.before : labels.design}</figcaption></figure>)}
            </div>
            <div className="renovation-list-caption"><div><h2>{item.title}</h2><p>{item.category || item.summary}</p></div><ArrowUpRight size={17}/></div>
          </Link>
        </article>;
      }) : pageItems.map((item, index) => {
        const absoluteIndex = (currentPage - 1) * pageSize + index;
        const second = alternateImages[(absoluteIndex + 1) % alternateImages.length];
        const generatedPair = "generatedPair" in item && item.generatedPair;
        const visualTile = "visualTile" in item ? item.visualTile : undefined;
        const generatedPairUrl = "/images/portfolio-tropical-renovation-concept.png";
        const tilePosition = visualTile === undefined ? "0% 0%" : `${(visualTile % 3) * 50}% ${Math.floor(visualTile / 3) * 50}%`;
        return <article className="renovation-list-card" key={item.slug}>
          <Link href={`/${locale}/portfolio/${item.slug}`}>
            <div className="renovation-list-pair">
              <figure><div>{generatedPair ? <span className="renovation-generated-pair is-before" role="img" aria-label={`${item.title} — ${labels.before}`} style={{ backgroundImage: `url('${generatedPairUrl}')` }}/> : <Image src={`https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=1000&q=82`} alt={`${item.title} — ${labels.before}`} fill sizes="(max-width: 700px) 100vw, 50vw"/>}</div><figcaption>{labels.before}</figcaption></figure>
              <figure><div>{generatedPair ? <span className="renovation-generated-pair is-after" role="img" aria-label={`${item.title} — ${labels.design}`} style={{ backgroundImage: `url('${generatedPairUrl}')` }}/> : visualTile !== undefined ? <span className="renovation-generated-tile" role="img" aria-label={`${item.title} — ${labels.design}`} style={{ backgroundImage: "url('/images/renovation-gallery-contact-sheet.png')", backgroundPosition: tilePosition }}/> : <Image src={`https://images.unsplash.com/${second}?auto=format&fit=crop&w=1000&q=82`} alt={`${item.title} — ${type === "design" ? labels.design : labels.built}`} fill sizes="(max-width: 700px) 100vw, 50vw"/>}</div><figcaption>{type === "design" ? labels.design : labels.built}</figcaption></figure>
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

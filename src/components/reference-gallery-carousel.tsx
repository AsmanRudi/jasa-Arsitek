"use client";

import Image from "next/image";
import { useState, type TouchEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const editorialImages = [
  "photo-1600210492486-724fe5c67fb0",
  "photo-1600607687939-ce8a6c25118c",
  "photo-1600566753086-00f18fb6b3ea",
  "photo-1600585154340-be6161a56a0c",
];

export function ReferenceGalleryCarousel({ image, title, locale, featuredImage, uploadedImages }: { image: string; title: string; locale: "id" | "en"; featuredImage?: string; uploadedImages?: { url: string; altText: string }[] }) {
  const images = uploadedImages?.length ? uploadedImages.map(({ url, altText }) => ({ src: url, alt: altText })) : [featuredImage ?? image, ...editorialImages.filter((src) => src !== image)].map((src) => ({ src, alt: "" }));
  const imageSrc = (src: string, width: number) => src.startsWith("/") || /^https?:\/\//i.test(src) ? src : `https://images.unsplash.com/${src}?auto=format&fit=crop&w=${width}&q=${width > 500 ? 84 : 70}`;
  const [index, setIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const move = (delta: number) => setIndex((current) => (current + delta + images.length) % images.length);
  const touchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStart === null) return;
    const delta = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1);
    setTouchStart(null);
  };

  return <section className="reference-gallery" aria-label={locale === "id" ? "Galeri gambar proyek" : "Project image gallery"}>
    <div className="reference-gallery-viewport" onTouchStart={(event) => setTouchStart(event.touches[0].clientX)} onTouchEnd={touchEnd}>
      <div className="reference-gallery-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {images.map(({ src, alt }, i) => <figure className="reference-gallery-slide" key={`${src}-${i}`} aria-hidden={i !== index}>
          <Image src={imageSrc(src, 2000)} alt={alt || `${title} — ${locale === "id" ? "referensi visual" : "visual reference"} ${i + 1}`} fill priority={i === 0} sizes="94vw" unoptimized={Boolean(uploadedImages?.length)} />
        </figure>)}
      </div>
      <span className="reference-gallery-count" aria-live="polite">{String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
      <button className="reference-gallery-control is-previous" onClick={() => move(-1)} aria-label={locale === "id" ? "Gambar sebelumnya" : "Previous image"} disabled={index === 0}><ArrowLeft size={19}/></button>
      <button className="reference-gallery-control is-next" onClick={() => move(1)} aria-label={locale === "id" ? "Gambar berikutnya" : "Next image"}><ArrowRight size={19}/></button>
    </div>
    <div className="reference-gallery-caption">{title}</div>
    <div className="reference-gallery-thumbnails">{images.map(({ src }, i)=><button key={`${src}-thumb`} onClick={()=>setIndex(i)} aria-label={`${locale === "id" ? "Tampilkan gambar" : "Show image"} ${i+1}`} aria-current={i === index}><Image src={imageSrc(src, 360)} alt="" fill sizes="(max-width: 700px) 25vw, 18vw" unoptimized={Boolean(uploadedImages?.length)}/></button>)}</div>
  </section>;
}

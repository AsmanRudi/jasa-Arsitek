"use client";

import Image from "next/image";
import { useState, type TouchEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export function ReferenceGalleryCarousel({ image, secondaryImage, title, locale, uploadedImages, imageDescriptions }: { image: string; secondaryImage?: string; title: string; locale: "id" | "en"; uploadedImages?: { url: string; altText: string }[]; imageDescriptions?: readonly string[] }) {
  const images = uploadedImages?.length
    ? uploadedImages.map(({ url, altText }) => ({ src: url, alt: altText }))
    : [image, secondaryImage].filter((src): src is string => Boolean(src)).map((src, imageIndex) => ({ src, alt: imageDescriptions?.[imageIndex] ?? "" }));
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
          <Image src={src} alt={alt || `${title} — ${locale === "id" ? "referensi visual" : "visual reference"} ${i + 1}`} fill priority={i === 0} sizes="94vw" unoptimized={Boolean(uploadedImages?.length)} />
        </figure>)}
      </div>
      <span className="reference-gallery-count" aria-live="polite">{String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
      <button className="reference-gallery-control is-previous" onClick={() => move(-1)} aria-label={locale === "id" ? "Gambar sebelumnya" : "Previous image"} disabled={index === 0}><ArrowLeft size={19}/></button>
      <button className="reference-gallery-control is-next" onClick={() => move(1)} aria-label={locale === "id" ? "Gambar berikutnya" : "Next image"}><ArrowRight size={19}/></button>
    </div>
    <div className="reference-gallery-caption">{title}</div>
    <div className="reference-gallery-thumbnails">{images.map(({ src }, i)=><button key={`${src}-thumb`} onClick={()=>setIndex(i)} aria-label={`${locale === "id" ? "Tampilkan gambar" : "Show image"} ${i+1}`} aria-current={i === index}><Image src={src} alt="" fill sizes="(max-width: 700px) 25vw, 18vw" unoptimized={Boolean(uploadedImages?.length)}/></button>)}</div>
  </section>;
}

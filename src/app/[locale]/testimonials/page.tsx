import type { Metadata } from "next";
import Image from "next/image";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getPublicPageCopy, getPublishedContent } from "@/lib/public-content";
import { siteImages } from "@/features/public/site-images";

export const dynamic = "force-dynamic";

type TestimonialsPageProps = { params: Promise<{ locale: string }> };

const stories = [
  { id: "Fasad rumah dua lantai dengan balkon", en: "Two-storey home facade with balconies" },
  { id: "Rumah bertingkat bergaya klasik", en: "A classical multi-storey residence" },
  { id: "Gerbang 7A Residence dengan pilar geometris", en: "7A Residence gate with geometric pillars" },
  { id: "Ruang keluarga dengan sofa dan kursi aksen", en: "Living room with sofas and accent chairs" },
  { id: "Kafe kontainer dengan teras terbuka", en: "Container café with an open-air terrace" },
];

export async function generateMetadata({ params }: TestimonialsPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "Client Stories", description: "Explore design inspiration from Ruang Arsitek." }
    : { title: "Testimoni Klien", description: "Lihat inspirasi desain Ruang Arsitek dan cerita klien." };
}

export default async function TestimonialsPage({ params }: TestimonialsPageProps) {
  const { locale: requestedLocale } = await params;
  const locale = requestedLocale === "en" ? "en" : "id";
  const id = locale === "id";
  const [publishedItems, copy] = await Promise.all([getPublishedContent("TESTIMONIAL", locale), getPublicPageCopy("testimonials", locale)]);

  return <PublicPageFrame locale={locale}>
    <main className="public-page testimonials-page">
      <section className="testimonials-heading">
        <p className="eyebrow">{copy["hero.kicker"] || (id ? "RUANG ARSITEK / CERITA KLIEN" : "RUANG ARSITEK / CLIENT STORIES")}</p>
        <h1>{copy["hero.title"] || (id ? "Testimoni Klien" : "Client stories")}</h1>
        <p>{copy["hero.description"] || (id ? "Setiap rumah punya cerita dan kebutuhan yang berbeda. Jelajahi inspirasi desain yang dapat menjadi awal percakapan tentang ruang Anda." : "Every home has its own story and needs. Explore design inspiration as a starting point for a conversation about your space.")}</p>
      </section>
      <section id="cerita-klien" className="testimonials-grid" aria-label={id ? "Inspirasi desain" : "Design inspiration"}>
        {stories.map((story, index) => <article className={`testimonial-card testimonial-card-${index + 1}`} key={story.id}>
          <Image className="testimonial-card-photo" src={siteImages.testimonials[index]!} alt={id ? `Referensi desain: ${story.id}` : `Design reference: ${story.en}`} fill sizes="(max-width: 760px) 100vw, 50vw" />
          <div className="testimonial-card-overlay"><span>{copy["stories.label"] || (id ? "REFERENSI DESAIN" : "DESIGN REFERENCES")}</span><h2>{copy[`stories.${index + 1}.title`] || (id ? story.id : story.en)}</h2></div>
        </article>)}
        {publishedItems.map((item, index) => <article className={`testimonial-card testimonial-card-${Math.min(index + 1, 5)} testimonial-card-published`} key={item.id}>
          {item.images[0] ? <Image className="testimonial-card-photo testimonial-published-photo" src={item.images[0].url} alt={item.images[0].altText} fill sizes="(max-width: 760px) 100vw, 50vw" unoptimized /> : <div className="testimonial-card-photo testimonial-published-placeholder" aria-hidden="true" />}
          <div className="testimonial-card-overlay"><span>{item.authorName || (id ? "CERITA KLIEN" : "CLIENT STORY")}</span><h2>{item.title}</h2>{item.body && <p>{item.body}</p>}</div>
        </article>)}
      </section>
      <p className="testimonials-note">{copy["testimonials.note"] || (id ? "Gambar pada kartu merupakan visual dari arsip desain, bukan pernyataan klien. Testimoni asli hanya ditampilkan setelah izin publikasi dicatat." : "Images on these cards come from the design archive and are not client statements. Client testimonials are shown only after publication consent is recorded.")}</p>
    </main>
  </PublicPageFrame>;
}

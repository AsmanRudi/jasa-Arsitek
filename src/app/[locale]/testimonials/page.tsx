import type { Metadata } from "next";
import Image from "next/image";
import { PublicPageFrame } from "@/components/public-page-frame";
import { getPublicPageCopy, getPublishedContent } from "@/lib/public-content";

export const dynamic = "force-dynamic";

type TestimonialsPageProps = { params: Promise<{ locale: string }> };

const stories = [
  { photo: 1, id: "Serah terima konsep desain", en: "A design concept, ready to take shape" },
  { photo: 2, id: "Membahas detail bersama arsitek", en: "Working through details with an architect" },
  { photo: 3, id: "Rencana rumah untuk keluarga", en: "A home plan shaped around family" },
  { photo: 4, id: "Memilih material dengan cermat", en: "Choosing materials with care" },
  { photo: 5, id: "Kolaborasi dari awal hingga rencana", en: "Collaboration from first idea to plan" },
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
        {stories.map((story, index) => <article className={`testimonial-card testimonial-card-${index + 1}`} key={story.photo}>
          <div className={`testimonial-card-photo testimonial-photo-${story.photo}`} role="img" aria-label={id ? `Visual ilustrasi: ${story.id}` : `Illustrative image: ${story.en}`}/>
          <div className="testimonial-card-overlay"><span>{copy["stories.label"] || (id ? "CERITA RUANG" : "SPACE STORIES")}</span><h2>{copy[`stories.${index + 1}.title`] || (id ? story.id : story.en)}</h2></div>
        </article>)}
        {publishedItems.map((item, index) => <article className={`testimonial-card testimonial-card-${Math.min(index + 1, 5)} testimonial-card-published`} key={item.id}>
          {item.images[0] ? <Image className="testimonial-card-photo testimonial-published-photo" src={item.images[0].url} alt={item.images[0].altText} fill sizes="(max-width: 760px) 100vw, 50vw" unoptimized /> : <div className="testimonial-card-photo testimonial-published-placeholder" aria-hidden="true" />}
          <div className="testimonial-card-overlay"><span>{item.authorName || (id ? "CERITA KLIEN" : "CLIENT STORY")}</span><h2>{item.title}</h2>{item.body && <p>{item.body}</p>}</div>
        </article>)}
      </section>
      <p className="testimonials-note">{copy["testimonials.note"] || (id ? "Kartu visual konsep merupakan inspirasi editorial. Testimoni asli hanya ditampilkan setelah persetujuan publikasi dicatat." : "Concept cards are editorial inspiration. Client testimonials are shown only after publication consent is recorded.")}</p>
    </main>
  </PublicPageFrame>;
}

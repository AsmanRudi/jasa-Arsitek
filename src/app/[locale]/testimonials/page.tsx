import type { Metadata } from "next";
import { PublicPageFrame } from "@/components/public-page-frame";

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
    ? { title: "Client Stories | Ruang Reka", description: "Explore design inspiration from Ruang Reka." }
    : { title: "Testimoni Klien | Ruang Reka", description: "Lihat inspirasi desain Ruang Reka dan cerita klien." };
}

export default async function TestimonialsPage({ params }: TestimonialsPageProps) {
  const { locale: requestedLocale } = await params;
  const locale = requestedLocale === "en" ? "en" : "id";
  const id = locale === "id";

  return <PublicPageFrame locale={locale}>
    <main className="public-page testimonials-page">
      <section className="testimonials-heading">
        <p className="eyebrow">RUANG REKA / {id ? "CERITA KLIEN" : "CLIENT STORIES"}</p>
        <h1>{id ? "Testimoni Klien" : "Client stories"}</h1>
        <p>{id ? "Setiap rumah punya cerita dan kebutuhan yang berbeda. Jelajahi inspirasi desain yang dapat menjadi awal percakapan tentang ruang Anda." : "Every home has its own story and needs. Explore design inspiration as a starting point for a conversation about your space."}</p>
      </section>
      <section className="testimonials-grid" aria-label={id ? "Inspirasi desain" : "Design inspiration"}>
        {stories.map((story, index) => <article className={`testimonial-card testimonial-card-${index + 1}`} key={story.photo}>
          <div className={`testimonial-card-photo testimonial-photo-${story.photo}`} role="img" aria-label={id ? `Visual ilustrasi: ${story.id}` : `Illustrative image: ${story.en}`}/>
          <div className="testimonial-card-overlay"><span>{id ? "CERITA RUANG" : "SPACE STORIES"}</span><h2>{id ? story.id : story.en}</h2></div>
        </article>)}
      </section>
      <p className="testimonials-note">{id ? "Gambar pada halaman ini adalah visual konsep, bukan dokumentasi proyek klien. Testimoni dan foto klien akan ditampilkan setelah mendapat persetujuan publikasi." : "Images on this page are design concepts, not client project documentation. Client stories and photos will be published with permission."}</p>
    </main>
  </PublicPageFrame>;
}

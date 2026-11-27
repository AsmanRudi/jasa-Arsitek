import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicPageFrame } from "@/components/public-page-frame";

type PageProps = { params: Promise<{ locale: string }> };
const gallery = [
  { tile: 0, id: "Awal dari rumah yang ada", en: "A thoughtful start with the home you have" },
  { tile: 1, id: "Fasad tropis yang menyambut", en: "A welcoming tropical facade" },
  { tile: 2, id: "Ruang keluarga yang lebih lapang", en: "A brighter, more open living space" },
  { tile: 3, id: "Dapur hangat untuk berkumpul", en: "A warm kitchen made for gathering" },
  { tile: 4, id: "Keanggunan klasik yang terasa nyaman", en: "Classic character with an inviting feel" },
  { tile: 5, id: "Denah yang mengikuti keseharian", en: "A floor plan shaped around daily life" },
  { tile: 6, id: "Model 3D untuk melihat bentuk ruang", en: "A 3D model to explore the design" },
  { tile: 7, id: "Eksterior modern berbalut taman", en: "Modern architecture framed by greenery" },
  { tile: 8, id: "Visual akhir dengan suasana senja", en: "A finished vision in the evening light" },
];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "Renovation Inspiration", description: "Explore nine original visual concepts for a more thoughtful home renovation." }
    : { title: "Inspirasi Renovasi", description: "Jelajahi sembilan visual konsep untuk memulai rencana renovasi rumah." };
}

export default async function GalleryPage({ params }: PageProps) {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "id";
  const id = lang === "id";

  return <PublicPageFrame locale={lang}>
    <main className="public-page renovation-list-page reference-gallery-page">
      <section className="renovation-list-heading reference-gallery-heading">
        <p className="renovation-kicker">RUANG REKA / {id ? "INSPIRASI RENOVASI" : "RENOVATION INSPIRATION"}</p>
        <h1>{id ? "Rumah yang lebih pas dimulai dari sebuah gagasan." : "A home that fits you starts with an idea."}</h1>
        <p>{id ? "Jelajahi sembilan arah visual untuk membayangkan suasana, ruang, dan karakter rumah yang ingin Anda wujudkan." : "Explore nine visual directions to imagine the mood, spaces, and character of the home you want to create."}</p>
      </section>
      <p className="renovation-list-note">{id ? "Visual konsep orisinal untuk inspirasi. Gambar ini bukan dokumentasi proyek Ruang Reka." : "Original concept visuals for inspiration. These images are not documentation of Ruang Reka projects."}</p>
      <div className="reference-gallery-grid">
        {gallery.map((item, index) => {
          const position = `${(item.tile % 3) * 50}% ${Math.floor(item.tile / 3) * 50}%`;
          const style = { backgroundImage: "url('/images/renovation-gallery-contact-sheet.png')", backgroundPosition: position } as CSSProperties;
          return <figure className="reference-gallery-card" key={item.tile}>
            <div className="reference-gallery-image" role="img" aria-label={item[lang]} style={style} />
            <figcaption><span>0{index + 1}</span><strong>{item[lang]}</strong><ArrowUpRight size={17} aria-hidden="true"/></figcaption>
          </figure>;
        })}
      </div>
      <section className="reference-gallery-cta">
        <p className="renovation-kicker">{id ? "PUNYA RENCANA RENOVASI?" : "PLANNING A RENOVATION?"}</p>
        <h2>{id ? "Mari cari arah desain yang terasa seperti rumah Anda." : "Let’s find a design direction that feels like home."}</h2>
        <Link href={`/${lang}/contact`}>{id ? "Ceritakan rencana Anda" : "Tell us what you have in mind"}<ArrowUpRight size={17}/></Link>
      </section>
    </main>
  </PublicPageFrame>;
}

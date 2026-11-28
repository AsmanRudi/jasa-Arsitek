import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import { PublicSiteHeader } from "@/components/public-site-header";
import { PublicSiteFooter } from "@/components/public-site-footer";
import { WhatsAppContact } from "@/components/whatsapp-contact";
import { ScrollReveal } from "@/components/scroll-reveal";

const projects = [
  { title: { id: "Rumah dengan Cahaya Alami", en: "A Home Shaped by Daylight" }, location: { id: "Desain hunian · Indonesia", en: "Residential design · Indonesia" }, before: "photo-1600607687939-ce8a6c25118c", after: "photo-1600210492486-724fe5c67fb0" },
  { title: { id: "Ruang Hidup yang Lebih Terbuka", en: "A More Open Living Space" }, location: { id: "Inspirasi renovasi · Indonesia", en: "Renovation inspiration · Indonesia" }, before: "photo-1600566753086-00f18fb6b3ea", after: "photo-1600607687939-ce8a6c25118c" },
  { title: { id: "Fasad Rumah Tropis", en: "A Tropical Home Facade" }, location: { id: "Konsep arsitektur · Indonesia", en: "Architecture concept · Indonesia" }, before: "photo-1600585154340-be6161a56a0c", after: "photo-1600607687939-ce8a6c25118c" },
];

const renovationServices = [
  {
    title: { id: "Renovasi total, dari tata ruang hingga tampilan baru", en: "A complete renovation, from layout to a fresh new look" },
    description: { id: "Rencanakan perubahan rumah secara menyeluruh dengan prioritas yang jelas—mulai dari kebutuhan ruang hingga karakter desain yang ingin Anda hadirkan.", en: "Plan a whole-home transformation with clear priorities, from the way each space works to the character you want your home to have." },
  },
  {
    title: { id: "Renovasi sebagian, fokus pada ruang yang paling dibutuhkan", en: "A focused renovation for the spaces that matter most" },
    description: { id: "Perbarui dapur, kamar mandi, atau ruang keluarga tanpa harus mengubah seluruh rumah. Lingkup desain disusun mengikuti kebutuhan dan rencana Anda.", en: "Refresh your kitchen, bathroom, or living room without changing the entire home. We shape the design scope around your needs and plans." },
  },
  {
    title: { id: "Perluasan ruang untuk kebutuhan yang terus berkembang", en: "More room for the way your life is growing" },
    description: { id: "Tambahkan ruang kerja, kamar, atau area berkumpul dengan rancangan yang mempertimbangkan bangunan yang sudah ada dan aktivitas keluarga.", en: "Add a home office, bedroom, or gathering space with a design that considers the existing house and your family’s everyday routines." },
  },
  {
    title: { id: "Penyegaran fasad untuk kesan baru sejak pandangan pertama", en: "A refreshed facade that makes a new first impression" },
    description: { id: "Selaraskan proporsi, material, dan detail tampak depan agar rumah terasa lebih sesuai dengan selera Anda, tanpa harus mengubah tata ruang di dalam.", en: "Bring the proportions, materials, and details of your facade into a style that feels like you, without necessarily changing the interior layout." },
  },
];

const renovationAdvantages = [
  {
    image: "premium",
    alt: { id: "Rumah tropis modern dengan material batu alam dan taman rindang", en: "Modern tropical home with natural stone and a leafy garden" },
    title: { id: "Nuansa istimewa, nyaman untuk keseharian", en: "A distinctive home that feels good every day" },
    paragraphs: [
      { id: "Rumah yang menawan tetap perlu terasa nyaman saat dijalani. Kami merancang suasana, pencahayaan, dan hubungan antarruang agar tampil berkelas tanpa kehilangan rasa hangat.", en: "A beautiful home should feel comfortable to live in. We shape its atmosphere, lighting, and room connections to feel refined without losing warmth." },
      { id: "Pilihan material dan detail diarahkan pada karakter yang Anda sukai, lalu diselaraskan dengan kebutuhan keluarga dan kebiasaan sehari-hari.", en: "Materials and details follow the character you like, then come together around your family’s needs and everyday routines." },
    ],
  },
  {
    image: "compact",
    alt: { id: "Rumah kompak bertingkat di lingkungan perkotaan tropis", en: "Compact multi-storey home in a tropical urban neighborhood" },
    title: { id: "Ruang terasa lega, berapa pun ukuran lahannya", en: "Make every part of your site work harder" },
    paragraphs: [
      { id: "Lahan terbatas bukan berarti pilihan ruang ikut terbatas. Tata letak yang cermat membantu setiap sudut punya fungsi, sirkulasi tetap nyaman, dan cahaya alami bisa masuk.", en: "A smaller site does not have to mean fewer possibilities. A thoughtful layout gives each corner a purpose while keeping movement comfortable and daylight within reach." },
      { id: "Untuk lahan yang lebih luas, zonasi yang baik membantu rumah terasa menyatu tanpa mengorbankan privasi setiap penghuninya.", en: "On a larger site, clear zoning helps the home feel cohesive while giving everyone room for privacy." },
    ],
  },
  {
    image: "style",
    alt: { id: "Rumah tropis dengan kisi kayu, batu bertekstur, dan halaman hijau", en: "Tropical home with timber screens, textured stone, and a green courtyard" },
    title: { id: "Gaya yang terasa paling dekat dengan Anda", en: "A design style that feels like you" },
    paragraphs: [
      { id: "Modern tropis, minimalis, klasik, atau perpaduan yang lebih personal—arah desain dibangun dari selera Anda, bukan sekadar mengikuti tren.", en: "Modern tropical, minimal, classic, or a more personal mix—the design direction starts with your taste, not just a passing trend." },
      { id: "Proporsi, warna, dan material kemudian dirangkai agar tampilan rumah terasa selaras dari fasad hingga ruang di dalam.", en: "Proportion, color, and materials are then brought together so the home feels consistent from its facade to the rooms inside." },
    ],
  },
  {
    image: "redesign",
    alt: { id: "Pembaruan fasad rumah tropis dengan teras teduh dan aksen terracotta", en: "Updated tropical facade with a shaded porch and terracotta accents" },
    title: { id: "Kesempatan menyempurnakan desain sepanjang proses", en: "Room to refine the design as it takes shape" },
    paragraphs: [
      { id: "Gagasan pertama berkembang lewat diskusi. Anda dapat menyampaikan masukan pada tahapan desain yang disepakati agar hasilnya makin mendekati kebutuhan dan bayangan Anda.", en: "The first idea grows through conversation. Share feedback at the agreed design stages so the result moves closer to your needs and vision." },
      { id: "Setiap perubahan dibahas dengan jelas—termasuk dampaknya pada tampilan, fungsi, waktu, dan lingkup pekerjaan.", en: "We discuss each change clearly, including its effect on appearance, function, timing, and project scope." },
    ],
  },
  {
    image: "3d",
    alt: { id: "Visualisasi tiga dimensi rumah modern tropis dengan bentuk dan material realistis", en: "Three-dimensional visualization of a modern tropical home with realistic forms and materials" },
    title: { id: "Bayangkan hasilnya sebelum pekerjaan dimulai", en: "See the design take shape before work begins" },
    paragraphs: [
      { id: "Visual 3D membantu Anda membaca bentuk, warna, material, dan suasana rumah dengan lebih mudah sebelum keputusan desain ditetapkan.", en: "3D visuals make it easier to understand the home’s form, colors, materials, and atmosphere before design decisions are finalized." },
      { id: "Dengan gambaran yang lebih nyata, detail yang perlu dibicarakan dapat ditemukan lebih awal bersama tim desain.", en: "A more tangible view helps you and the design team spot details to discuss earlier in the process." },
    ],
  },
  {
    image: "buildable",
    alt: { id: "Rumah keluarga tropis dengan atap lebar, ventilasi silang, dan proporsi praktis", en: "Family home with broad eaves, cross ventilation, and practical proportions" },
    title: { id: "Rencana yang mempertimbangkan kondisi nyata", en: "Plans shaped around real site conditions" },
    paragraphs: [
      { id: "Arah desain mempertimbangkan ukuran lahan, kondisi bangunan, kebutuhan ruang, dan iklim setempat sejak awal perencanaan.", en: "The design direction considers site dimensions, the existing building, room needs, and local climate from the start." },
      { id: "Koordinasi gambar dan kebutuhan teknis dibicarakan sesuai lingkup proyek, sehingga keputusan penting lebih mudah ditinjau sebelum pelaksanaan.", en: "Drawing coordination and technical needs are discussed within the project scope, making key decisions easier to review before work begins." },
    ],
  },
  {
    image: "process",
    alt: { id: "Model rumah dan sampel material di meja studio arsitektur yang terang", en: "House model and material samples on a bright architecture studio table" },
    title: { id: "Tahapan kerja dan hasil desain jelas sejak awal", en: "A clear process, from the first conversation" },
    paragraphs: [
      { id: "Kebutuhan Anda diterjemahkan menjadi ruang lingkup, urutan kerja, dan hasil desain yang dibicarakan bersama sebelum proyek berjalan.", en: "Your needs are translated into a scope, a sequence of work, and design deliverables to discuss together before the project moves ahead." },
      { id: "Anda dapat mengikuti perkembangan dan memahami keputusan yang perlu dibuat di setiap tahap.", en: "You can follow progress and understand which decisions are needed at each stage." },
    ],
  },
  {
    image: "guidance",
    alt: { id: "Rumah modern dengan teras teduh dan taman tropis pada suasana senja", en: "Modern home with a shaded terrace and tropical garden at dusk" },
    title: { id: "Ada tempat bertanya saat desain mulai diwujudkan", en: "Support as the design moves toward reality" },
    paragraphs: [
      { id: "Saat pelaksanaan dimulai, pertanyaan tentang gambar dan detail desain dapat dibahas bersama sesuai lingkup pendampingan yang disepakati.", en: "As work begins, questions about drawings and design details can be discussed within the agreed support scope." },
      { id: "Komunikasi yang terbuka membantu menjaga tujuan desain tetap dipahami oleh pihak-pihak yang terlibat.", en: "Open communication helps everyone involved stay aligned on the design goals." },
    ],
  },
];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: requestedLocale } = await params;
  const locale = requestedLocale === "en" ? "en" : "id";
  const id = locale === "id";

  return <>
    <PublicSiteHeader locale={locale}/>
    <main id="main-content" className="renovation-home" tabIndex={-1}>
      <section className="renovation-hero">
        <Image src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2400&q=88" alt={id ? "Rumah modern dengan taman dan fasad hangat" : "Modern home with garden and warm facade"} fill priority sizes="100vw" />
        <div className="renovation-hero-shade" />
        <div className="renovation-hero-copy">
          <p>{id ? "ARSITEKTUR · INTERIOR · RENOVASI" : "ARCHITECTURE · INTERIORS · RENOVATION"}</p>
          <h1>{id ? "Rumah impian Anda, dimulai dari ruang yang terasa tepat." : "Your dream home starts with a space that feels right."}</h1>
          <Link href={`/${locale}/contact`}>{id ? "Konsultasi" : "Get in touch"}<ArrowUpRight size={17}/></Link>
        </div>
        <span className="renovation-hero-index">RUANG REKA · {id ? "RUANG UNTUK HIDUP" : "ROOM TO LIVE"}</span>
      </section>

      <section className="renovation-pain" aria-labelledby="renovation-pain-title">
        <div className="renovation-pain-inner">
          <p className="renovation-kicker">{id ? "RUMAH BERKEMBANG BERSAMA PENGHUNINYA" : "HOMES CHANGE WITH THE PEOPLE IN THEM"}</p>
          <h2 id="renovation-pain-title">{id ? "Ada bagian rumah yang ingin Anda ubah?" : "Is there something you wish you could change at home?"}</h2>
          <div className="renovation-pain-grid">
            {(id ? ["Tampilan rumah sudah terasa usang?", "Ruang keluarga kurang lega?", "Butuh ruang baru untuk keluarga?", "Rumah terasa gelap atau pengap?", "Ingin tata ruang yang lebih sesuai?"] : ["Does your home feel dated?", "Could your living area feel more open?", "Do you need another room?", "Does the house feel dark or stuffy?", "Could the layout work better for you?"]).map((item, i) => <p key={item}><span>0{i + 1}</span>{item}</p>)}
          </div>
          <strong>{id ? "Ruang Reka membantu Anda menemukan jawabannya." : "Ruang Reka helps you find the right way forward."}</strong>
        </div>
      </section>

      <section className="renovation-projects" aria-labelledby="renovation-project-title">
        <div className="renovation-section-heading">
          <div><p className="renovation-kicker">{id ? "GAGASAN UNTUK RUANG ANDA" : "IDEAS FOR YOUR HOME"}</p><h2 id="renovation-project-title">{id ? "Lihat kemungkinan sebelum renovasi dimulai." : "See what your home could become."}</h2></div>
          <p>{id ? "Setiap perubahan dimulai dari memahami kondisi, kebutuhan, dan karakter rumah." : "Every transformation begins by understanding the home, its needs, and its character."}</p>
        </div>
        <p className="renovation-image-note">{id ? "Contoh gambar merupakan referensi editorial, bukan dokumentasi proyek Ruang Reka." : "Images are editorial references, not documentation of Ruang Reka projects."}</p>
        <div className="renovation-project-grid">
          {projects.map((project, i) => <ScrollReveal className="renovation-project-reveal" delay={i * 90} key={project.title.id}><article className="renovation-project-card">
            <div className="renovation-pair">
              <figure><div><Image src={`https://images.unsplash.com/${project.before}?auto=format&fit=crop&w=1100&q=82`} alt={id ? `Referensi kondisi awal ${project.title.id}` : `Initial-state reference for ${project.title.en}`} fill sizes="(max-width: 700px) 100vw, 50vw"/></div><figcaption>{id ? "REFERENSI KONDISI" : "EXISTING HOME"}</figcaption></figure>
              <figure><div><Image src={`https://images.unsplash.com/${project.after}?auto=format&fit=crop&w=1100&q=82`} alt={id ? `Referensi arah desain ${project.title.id}` : `Design direction reference for ${project.title.en}`} fill sizes="(max-width: 700px) 100vw, 50vw"/></div><figcaption>{id ? "ARAH DESAIN" : "DESIGN DIRECTION"}</figcaption></figure>
            </div>
            <div className="renovation-project-caption"><div><h3>{project.title[locale]}</h3><p>{project.location[locale]}</p></div><span>0{i + 1}</span></div>
          </article></ScrollReveal>)}
        </div>
      </section>

      <section className="renovation-project-cta-band">
        <Link href={`/${locale}/portfolio`}>{id ? "Semua Desain Renovasi" : "Explore Renovation Designs"}<ArrowUpRight size={17}/></Link>
      </section>

      <section className="renovation-services-section" aria-labelledby="renovation-services-title">
        <div className="renovation-services-inner">
          <h2 id="renovation-services-title">{id ? "Perubahan rumah, dirancang sesuai cara Anda hidup." : "A home transformation, shaped around how you live."}</h2>
          <p className="renovation-services-intro">{id ? "Dari memperbarui satu ruang hingga merombak seluruh rumah, mulai dengan lingkup yang paling berarti bagi Anda." : "From refreshing one room to reimagining the whole home, start with the changes that matter most to you."}</p>
          <div className="renovation-service-options">{renovationServices.map((service, index) => <article key={service.title.id}>
            <span aria-hidden="true">{index + 1}</span>
            <div><h3>{service.title[locale]}</h3><p>{service.description[locale]}</p></div>
          </article>)}</div>
        </div>
      </section>

      <section className="renovation-advantages-section" aria-labelledby="renovation-advantages-title">
        <div className="renovation-advantages-inner">
          <h2 id="renovation-advantages-title">{id ? "Rencana renovasi yang berangkat dari kebutuhan Anda." : "A renovation plan shaped around what matters to you."}</h2>
          <p className="renovation-advantages-intro">{id ? "Temukan cara yang lebih jelas untuk memperbarui rumah—dari ide pertama hingga rencana desain siap dibahas." : "Find a clearer way to renew your home, from the first idea to a design plan ready to discuss."}</p>
          <div className="renovation-advantages-list">
            {renovationAdvantages.map((advantage, index) => <ScrollReveal key={advantage.image} className="renovation-advantage-reveal" delay={Math.min(index, 4) * 70}>
              <div className="renovation-advantages-card">
                <div className="renovation-advantages-photo">
                  <Image src={`/images/home-benefit-${advantage.image}.webp`} alt={advantage.alt[locale]} fill sizes="(max-width: 760px) 100vw, 50vw" />
                </div>
                <article>
                  <div className="renovation-advantages-heading"><span aria-hidden="true"><Check size={25} strokeWidth={3}/></span><h3>{advantage.title[locale]}</h3></div>
                  {advantage.paragraphs.map((paragraph) => <p key={paragraph.id}>{paragraph[locale]}</p>)}
                </article>
              </div>
            </ScrollReveal>)}
          </div>
          <p className="renovation-advantages-more">{id ? "Ruang lingkup desain dapat mencakup hal-hal berikut, sesuai kesepakatan proyek:" : "Depending on the agreed project scope, design services may include:"}</p>
          <div className="renovation-advantages-highlights">
            {(id ? [
              "Konsultasi awal untuk memahami kebutuhan",
              "Biaya menyesuaikan lingkup desain",
              "Tahapan dan pembayaran dibicarakan sejak awal",
              "Survei dan pengukuran bangunan existing",
              "Opsi visualisasi interior untuk eksplorasi awal",
              "Denah serta gambar arsitektur sesuai lingkup",
              "Gambar struktur bila termasuk dalam penawaran",
              "Titik elektrikal dan plumbing sesuai kebutuhan",
              "File digital dan dokumen cetak sesuai kesepakatan",
            ] : [
              "An initial consultation to understand your needs",
              "Fees tailored to the design scope",
              "Clear project and payment stages discussed upfront",
              "Survey and measurement of the existing building",
              "Optional interior visuals to explore early ideas",
              "Floor plans and architectural drawings as agreed",
              "Structural drawings when included in the proposal",
              "Electrical and plumbing layouts to suit the project",
              "Digital files and printed documents as agreed",
            ]).map((benefit, index) => <article key={benefit} className={index === 0 ? "is-featured" : undefined}>
              <div className="renovation-highlight-meta"><span>{String(index + 1).padStart(2, "0")}</span><span aria-hidden="true"><Check size={19} strokeWidth={2.7}/></span></div>
              <h3>{benefit}</h3>
            </article>)}
          </div>
        </div>
      </section>

    </main>
    <PublicSiteFooter locale={locale}/>
    <WhatsAppContact locale={locale}/>
  </>;
}


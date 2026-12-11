import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import { PublicSiteHeader } from "@/components/public-site-header";
import { getWhatsAppContactHref } from "@/components/whatsapp-contact";
import { PublicSiteFooter } from "@/components/public-site-footer";
import { WhatsAppContact } from "@/components/whatsapp-contact";
import { ScrollReveal } from "@/components/scroll-reveal";
import { getPublicPageCopy, getPublishedContent } from "@/lib/public-content";
import { siteImages } from "@/features/public/site-images";
import { portfolioReferences } from "@/features/public/portfolio-references";

export const dynamic = "force-dynamic";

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
    alt: { id: "Visual fasad Pilar Type 110 dengan bidang horizontal, aksen gelap, dan taman depan", en: "Pilar Type 110 facade visualization with horizontal lines, dark accents, and a front garden" },
    title: { id: "Fasad tegas dengan komposisi yang seimbang", en: "A defined facade with a balanced composition" },
    paragraphs: [
      { id: "Contoh fasad Pilar Type 110 memadukan garis horizontal, bidang gelap, dan taman depan untuk memberi rumah karakter yang jelas.", en: "The Pilar Type 110 facade combines horizontal lines, dark planes, and a front garden to give the home a clear identity." },
      { id: "Proporsi, material, dan detail akhirnya disesuaikan dengan selera serta kebutuhan keluarga Anda.", en: "Proportions, materials, and details can then be adapted to your taste and your family’s needs." },
    ],
  },
  {
    image: "compact",
    alt: { id: "Visual rumah Type 45 dengan fasad ringkas dan area masuk berpagar", en: "Type 45 home visualization with a compact facade and gated entrance" },
    title: { id: "Ruang efisien untuk lahan yang terbatas", en: "Efficient spaces for a compact site" },
    paragraphs: [
      { id: "Lahan terbatas bukan berarti pilihan ruang ikut terbatas. Tata letak yang cermat membantu setiap sudut punya fungsi, sirkulasi tetap nyaman, dan cahaya alami bisa masuk.", en: "A smaller site does not have to mean fewer possibilities. A thoughtful layout gives each corner a purpose while keeping movement comfortable and daylight within reach." },
      { id: "Untuk lahan yang lebih luas, zonasi yang baik membantu rumah terasa menyatu tanpa mengorbankan privasi setiap penghuninya.", en: "On a larger site, clear zoning helps the home feel cohesive while giving everyone room for privacy." },
    ],
  },
  {
    image: "style",
    alt: { id: "Visual rumah Pilar Type 97 dengan aksen oranye pada fasad dan kanopi depan", en: "Pilar Type 97 home visualization with orange facade accents and a front canopy" },
    title: { id: "Aksen fasad yang memberi rumah identitas", en: "Facade details that give a home its own identity" },
    paragraphs: [
      { id: "Visual Pilar Type 97 memakai aksen oranye untuk menandai bidang fasad dan area masuk.", en: "The Pilar Type 97 visualization uses orange accents to define the facade and entrance." },
      { id: "Aksen warna, proporsi, dan material dapat diarahkan mengikuti karakter yang Anda sukai.", en: "Color accents, proportions, and materials can be shaped around the character you prefer." },
    ],
  },
  {
    image: "redesign",
    alt: { id: "Interior Exo dengan plafon melengkung, aksen kayu, dan bukaan kaca", en: "Interior Exo with a curved ceiling, timber accents, and glazed openings" },
    title: { id: "Interior yang mengikuti aktivitas sehari-hari", en: "An interior shaped around everyday routines" },
    paragraphs: [
      { id: "Plafon melengkung, material kayu, dan bukaan kaca membentuk suasana interior yang berbeda.", en: "The curved ceiling, timber materials, and glazed openings give this interior its distinct atmosphere." },
      { id: "Tata ruang dan pilihan material dapat dikembangkan berdasarkan aktivitas yang berlangsung di dalamnya.", en: "The layout and material choices can be developed around the activities that take place in the room." },
    ],
  },
  {
    image: "3d",
    alt: { id: "Model 3D rumah Gusfitri dari atas yang memperlihatkan bentuk bangunan dan halaman", en: "Aerial 3D model of the Gusfitri home showing the building form and garden" },
    title: { id: "Bayangkan hasilnya sebelum pekerjaan dimulai", en: "See the design take shape before work begins" },
    paragraphs: [
      { id: "Visual 3D membantu Anda membaca bentuk, warna, material, dan suasana rumah dengan lebih mudah sebelum keputusan desain ditetapkan.", en: "3D visuals make it easier to understand the home’s form, colors, materials, and atmosphere before design decisions are finalized." },
      { id: "Dengan gambaran yang lebih nyata, detail yang perlu dibicarakan dapat ditemukan lebih awal bersama tim desain.", en: "A more tangible view helps you and the design team spot details to discuss earlier in the process." },
    ],
  },
  {
    image: "buildable",
    alt: { id: "Visual rumah Pilar Type 73 dengan bidang fasad putih, aksen oranye, dan carport", en: "Pilar Type 73 home visualization with white facade planes, orange accents, and a carport" },
    title: { id: "Rancangan rumah yang peka pada konteks tapak", en: "A home design grounded in its site context" },
    paragraphs: [
      { id: "Arah desain mempertimbangkan ukuran lahan, kondisi bangunan, kebutuhan ruang, dan iklim setempat sejak awal perencanaan.", en: "The design direction considers site dimensions, the existing building, room needs, and local climate from the start." },
      { id: "Koordinasi gambar dan kebutuhan teknis dibicarakan sesuai lingkup proyek, sehingga keputusan penting lebih mudah ditinjau sebelum pelaksanaan.", en: "Drawing coordination and technical needs are discussed within the project scope, making key decisions easier to review before work begins." },
    ],
  },
  {
    image: "process",
    alt: { id: "Interior ruang rapat dengan dinding kayu dan partisi dekoratif", en: "Meeting room interior with timber wall cladding and a decorative partition" },
    title: { id: "Tahapan kerja dan hasil desain jelas sejak awal", en: "A clear process, from the first conversation" },
    paragraphs: [
      { id: "Kebutuhan Anda diterjemahkan menjadi ruang lingkup, urutan kerja, dan hasil desain yang dibicarakan bersama sebelum proyek berjalan.", en: "Your needs are translated into a scope, a sequence of work, and design deliverables to discuss together before the project moves ahead." },
      { id: "Anda dapat mengikuti perkembangan dan memahami keputusan yang perlu dibuat di setiap tahap.", en: "You can follow progress and understand which decisions are needed at each stage." },
    ],
  },
  {
    image: "guidance",
    alt: { id: "Rumah Mutia Raihan tipe 36/90 dengan fasad dua lantai dan taman depan", en: "Mutia Raihan type 36/90 home with a two-storey facade and front garden" },
    title: { id: "Desain berangkat dari kebutuhan penghuni", en: "Design begins with the residents’ needs" },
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
  const [publishedProjects, pageCopy] = await Promise.all([
    getPublishedContent("RENOVATION", locale),
    getPublicPageCopy("home", locale),
  ]);
  const copy = (key: string, fallback: string) => pageCopy[key] || fallback;
  const usedHomepageImages = new Set<string>([siteImages.hero, ...Object.values(siteImages.benefits)]);
  const featuredProjects = publishedProjects.length
    ? publishedProjects.slice(0, 3).map((project, index) => {
      const uploadedImage = project.images[1] ?? project.images[0];
      const availableFallback = siteImages.homeProjects.find((candidate) => !usedHomepageImages.has(candidate));
      const chosenImage = uploadedImage?.url && !usedHomepageImages.has(uploadedImage.url)
        ? uploadedImage.url
        : availableFallback ?? siteImages.homeProjects[index % siteImages.homeProjects.length];
      usedHomepageImages.add(chosenImage);

      return {
        title: project.title,
        location: project.category,
        caption: project.summary || (id ? "Karya Ruang Arsitek" : "Ruang Arsitek project"),
        alt: uploadedImage && uploadedImage.url === chosenImage && uploadedImage.altText
          ? uploadedImage.altText
          : (id ? `Referensi desain untuk ${project.title}` : `Design reference for ${project.title}`),
        image: chosenImage,
      };
    })
    : portfolioReferences[locale].map((project, index) => ({
      title: copy(`portfolio.sample.${index + 1}.title`, project.title),
      location: copy(`portfolio.sample.${index + 1}.location`, project.label),
      caption: copy(`portfolio.sample.${index + 1}.caption`, project.summary),
      alt: copy(`portfolio.sample.${index + 1}.alt`, project.imageAlt[0]),
      image: siteImages.portfolio[project.slug].primary,
    }));

  return <>
    <PublicSiteHeader locale={locale}/>
    <main id="main-content" className="renovation-home" tabIndex={-1}>
      <section className="renovation-hero renovation-hero--immersive">
        <Image className="renovation-hero-background" src={siteImages.hero} alt="" fill priority sizes="100vw" />
        <div className="renovation-hero-copy renovation-hero-copy--left">
          <p>{copy("hero.kicker", id ? "ARSITEKTUR · INTERIOR · RENOVASI" : "ARCHITECTURE · INTERIORS · RENOVATION")}</p>
          <h1>{copy("hero.title", "RUANG ARSITEK")}</h1>
          <div className="renovation-hero-actions">
            <a href={getWhatsAppContactHref(locale)} target="_blank" rel="noopener noreferrer">{copy("hero.cta", id ? "Konsultasi" : "Get in touch")}<ArrowUpRight size={17}/></a>
          </div>
        </div>
        <span className="renovation-hero-index">{copy("hero.index", id ? "RUANG ARSITEK / RUANG UNTUK HIDUP" : "RUANG ARSITEK / ROOM TO LIVE")}</span>
      </section>

      <section className="renovation-pain" aria-labelledby="renovation-pain-title">
        <div className="renovation-pain-inner">
          <p className="renovation-kicker">{copy("needs.kicker", id ? "RUMAH BERKEMBANG BERSAMA PENGHUNINYA" : "HOMES CHANGE WITH THE PEOPLE IN THEM")}</p>
          <h2 id="renovation-pain-title">{copy("needs.title", id ? "Ada bagian rumah yang ingin Anda ubah?" : "Is there something you wish you could change at home?")}</h2>
          <div className="renovation-pain-grid">
            {(id ? ["Tampilan rumah sudah terasa usang?", "Ruang keluarga kurang lega?", "Butuh ruang baru untuk keluarga?", "Rumah terasa gelap atau pengap?", "Ingin tata ruang yang lebih sesuai?"] : ["Does your home feel dated?", "Could your living area feel more open?", "Do you need another room?", "Does the house feel dark or stuffy?", "Could the layout work better for you?"]).map((item, i) => <p key={i}><span>0{i + 1}</span>{copy(`needs.item.${i + 1}`, item)}</p>)}
          </div>
          <strong>{copy("needs.summary", id ? "Ruang Arsitek membantu Anda menemukan jawabannya." : "Ruang Arsitek helps you find the right way forward.")}</strong>
        </div>
      </section>

      <section className="renovation-projects" aria-labelledby="renovation-project-title">
        <div className="renovation-section-heading">
          <div><p className="renovation-kicker">{copy("portfolio.kicker", id ? "GAGASAN UNTUK RUANG ANDA" : "IDEAS FOR YOUR HOME")}</p><h2 id="renovation-project-title">{copy("portfolio.title", id ? "Lihat kemungkinan sebelum renovasi dimulai." : "See what your home could become.")}</h2></div>
          <p>{copy("portfolio.intro", id ? "Setiap perubahan dimulai dari memahami kondisi, kebutuhan, dan karakter rumah." : "Every transformation begins by understanding the home, its needs, and its character.")}</p>
        </div>
        <p className="renovation-image-note">{copy("portfolio.note", publishedProjects.length ? (id ? "Karya yang telah diterbitkan oleh Ruang Arsitek." : "Projects published by Ruang Arsitek.") : (id ? "Gambar pilihan dari arsip desain Ruang Arsitek." : "Selected images from the Ruang Arsitek design archive."))}</p>
        <div className="renovation-project-grid">
          {featuredProjects.slice(0, 6).map((project, i) => <ScrollReveal className="renovation-project-reveal" delay={i * 90} key={`${project.title}-${i}`}><article className="renovation-project-card">
            <div className="renovation-project-image"><Image src={project.image} alt={project.alt} fill sizes="(max-width: 700px) 100vw, 54vw" unoptimized={publishedProjects.length > 0}/><span>{id ? "Gambar Desain" : "Design Image"}</span></div>
            <div className="renovation-project-caption"><div><h3>{project.title}</h3><p>{project.caption}</p></div><span aria-hidden="true"><ArrowUpRight size={17}/></span></div>
          </article></ScrollReveal>)}
        </div>
      </section>

      <section className="renovation-project-cta-band">
        <Link href={`/${locale}/portfolio`}>{copy("portfolio.cta", id ? "Semua Desain Renovasi" : "Explore Renovation Designs")}<ArrowUpRight size={17}/></Link>
      </section>

      <section className="renovation-services-section" aria-labelledby="renovation-services-title">
        <div className="renovation-services-inner">
          <h2 id="renovation-services-title">{copy("services.title", id ? "Perubahan rumah, dirancang sesuai cara Anda hidup." : "A home transformation, shaped around how you live.")}</h2>
          <p className="renovation-services-intro">{copy("services.intro", id ? "Dari memperbarui satu ruang hingga merombak seluruh rumah, mulai dengan lingkup yang paling berarti bagi Anda." : "From refreshing one room to reimagining the whole home, start with the changes that matter most to you.")}</p>
          <div className="renovation-service-options">{renovationServices.map((service, index) => <article key={service.title.id}>
            <span aria-hidden="true">{index + 1}</span>
            <div><h3>{copy(`services.${index + 1}.title`, service.title[locale])}</h3><p>{copy(`services.${index + 1}.description`, service.description[locale])}</p></div>
          </article>)}</div>
        </div>
      </section>

      <section className="renovation-advantages-section" aria-labelledby="renovation-advantages-title">
        <div className="renovation-advantages-inner">
          <h2 id="renovation-advantages-title">{copy("benefits.title", id ? "Rencana renovasi yang berangkat dari kebutuhan Anda." : "A renovation plan shaped around what matters to you.")}</h2>
          <p className="renovation-advantages-intro">{copy("benefits.intro", id ? "Temukan cara yang lebih jelas untuk memperbarui rumah—dari ide pertama hingga rencana desain siap dibahas." : "Find a clearer way to renew your home, from the first idea to a design plan ready to discuss.")}</p>
          <div className="renovation-advantage-list" aria-label={id ? "Keunggulan layanan Ruang Arsitek" : "Ruang Arsitek service benefits"}>
            {renovationAdvantages.map((advantage, index) => <ScrollReveal key={advantage.image} delay={index * 55}><article className="renovation-advantage-item">
              <div className="renovation-advantage-photo"><Image src={siteImages.benefits[(advantage.image === "3d" ? "threeD" : advantage.image) as keyof typeof siteImages.benefits]} alt={copy(`benefits.${advantage.image}.alt`, advantage.alt[locale])} fill sizes="(max-width: 760px) 100vw, 42vw" /></div>
              <div className="renovation-advantage-copy">
                <div className="renovation-advantage-heading"><h3><span>{String(index + 1).padStart(2, "0")}.</span> {copy(`benefits.${advantage.image}.title`, advantage.title[locale])}</h3></div>
                <div className="renovation-advantage-description">{advantage.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraph.id}>{copy(`benefits.${advantage.image}.paragraph.${paragraphIndex + 1}`, paragraph[locale])}</p>)}</div>
              </div>
            </article></ScrollReveal>)}
          </div>
          <p className="renovation-advantages-more">{copy("benefits.more", id ? "Ruang lingkup desain dapat mencakup hal-hal berikut, sesuai kesepakatan proyek:" : "Depending on the agreed project scope, design services may include:")}</p>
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
            ]).map((benefit, index) => <p key={benefit}><Check size={17} strokeWidth={2.4} aria-hidden="true"/><span>{copy(`benefits.highlight.${index + 1}`, benefit)}</span></p>)}
          </div>
        </div>
      </section>

      <section className="renovation-process-section" aria-labelledby="renovation-process-title">
        <div className="renovation-process-inner">
          <div className="renovation-process-heading"><p className="renovation-kicker">{copy("process.kicker", id ? "LANGKAH BERSAMA" : "A SHARED ROADMAP")}</p><h2 id="renovation-process-title">{copy("process.title", id ? "Proses desain yang jelas, dari awal hingga serah terima." : "A clear design process, from first conversation to handover.")}</h2><p>{copy("process.intro", id ? "Setiap tahap dibicarakan bersama agar kebutuhan, ruang lingkup, dan hasilnya dipahami sejak awal." : "We discuss each step together so the needs, scope, and deliverables are clear from the start.")}</p></div>
          <ScrollReveal className="renovation-process-reveal"><ol className="renovation-process-steps">
            {(id ? ["Konsultasi awal", "Survei dan pengukuran", "Proposal lingkup dan biaya", "Persetujuan dan pembayaran", "Pengembangan desain", "Serah terima dokumen"] : ["Initial consultation", "Site survey and measurements", "Scope and fee proposal", "Agreement and payment", "Design development", "Document handover"]).map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span><strong>{copy(`process.steps.${index + 1}`, step)}</strong></li>)}
          </ol></ScrollReveal>
        </div>
      </section>

      <section className="renovation-home-cta">
        <div><p className="renovation-kicker">{copy("closing.kicker", id ? "RUANG ARSITEK · PADANG" : "RUANG ARSITEK · PADANG")}</p><h2>{copy("closing.title", id ? "Mari mulai dari ruang yang ingin Anda wujudkan." : "Let’s start with the space you want to bring to life.")}</h2><p>{copy("closing.intro", id ? "Ceritakan kebutuhan awal Anda. Kami bantu menentukan langkah yang paling sesuai." : "Tell us what you have in mind. We’ll help you find a clear next step.")}</p></div>
        <a href={getWhatsAppContactHref(locale)} target="_blank" rel="noopener noreferrer">{copy("closing.cta", id ? "Konsultasi via WhatsApp" : "Talk to us on WhatsApp")}<ArrowUpRight size={18}/></a>
      </section>

    </main>
    <PublicSiteFooter locale={locale}/>
    <WhatsAppContact locale={locale}/>
  </>;
}

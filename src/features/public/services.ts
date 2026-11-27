export const serviceSlugs = ["architecture", "interior", "renovation", "construction"] as const;

export type ServiceSlug = (typeof serviceSlugs)[number];

type ServiceContent = {
  title: string;
  summary: string;
  scope: string[];
  benefits: string[];
  stages: string[];
  questions: { question: string; answer: string }[];
};

const content: Record<"id" | "en", Record<ServiceSlug, ServiceContent>> = {
  id: {
    architecture: {
      title: "Arsitektur",
      summary: "Perencanaan bangunan yang berangkat dari tapak, iklim, kebutuhan, dan cara penghuninya menjalani ruang.",
      scope: ["Diskusi kebutuhan dan analisis tapak", "Pengembangan konsep dan alternatif tata ruang", "Pengembangan desain dan visualisasi", "Gambar dan spesifikasi sesuai lingkup yang disepakati"],
      benefits: ["Keputusan desain mempertimbangkan konteks dan kebutuhan nyata", "Arah desain serta batas lingkup dibahas sejak awal", "Tahapan dan keluaran disepakati sebelum pekerjaan berjalan"],
      stages: ["Konsultasi awal dan pengumpulan kebutuhan", "Analisis tapak dan penyusunan konsep", "Pengembangan desain dan koordinasi", "Dokumentasi sesuai lingkup proyek"],
      questions: [{ question: "Apakah layanan mencakup pengurusan izin?", answer: "Kebutuhan perizinan dibahas saat konsultasi. Dukungan perizinan hanya termasuk jika tercantum dalam lingkup dan penawaran proyek." }, { question: "Apakah saya bisa menggunakan layanan desain saja?", answer: "Bisa. Lingkup dapat berfokus pada desain tanpa pelaksanaan konstruksi, sesuai kebutuhan proyek." }],
    },
    interior: {
      title: "Desain interior",
      summary: "Interior yang menyatukan alur aktivitas, cahaya, material, dan penyimpanan agar ruang terasa nyaman dan bekerja lebih baik.",
      scope: ["Diskusi aktivitas dan kebutuhan ruang", "Konsep tata letak, warna, dan material", "Visualisasi dan pengembangan desain", "Spesifikasi serta gambar interior sesuai lingkup"],
      benefits: ["Tata ruang dirancang sesuai kebiasaan penggunanya", "Material dan elemen dipilih dengan pertimbangan fungsi", "Pilihan desain dibahas sebelum masuk tahap pelaksanaan"],
      stages: ["Brief dan pengukuran ruang", "Konsep dan alternatif tata letak", "Pengembangan desain dan pemilihan material", "Dokumentasi dan koordinasi pelaksanaan bila disepakati"],
      questions: [{ question: "Apakah furnitur lepas termasuk?", answer: "Pemilihan atau desain furnitur dapat dibahas sebagai bagian lingkup, lalu dirinci dalam penawaran." }, { question: "Bisakah desain diterapkan bertahap?", answer: "Bisa. Prioritas ruang dan tahap pelaksanaan dapat disusun bersama sejak awal." }],
    },
    renovation: {
      title: "Renovasi",
      summary: "Pembaruan ruang yang mempertimbangkan kondisi bangunan, tujuan penggunaan, dan karakter yang ingin dipertahankan.",
      scope: ["Diskusi kondisi dan tujuan renovasi", "Peninjauan awal kebutuhan ruang", "Usulan konsep dan prioritas pekerjaan", "Perencanaan desain dan tahapan sesuai lingkup"],
      benefits: ["Keputusan dibuat berdasarkan kondisi ruang yang ada", "Prioritas dapat disesuaikan dengan kebutuhan dan anggaran", "Risiko dan hal yang perlu diperiksa dibahas lebih awal"],
      stages: ["Konsultasi dan pengumpulan informasi bangunan", "Peninjauan kondisi dan penetapan prioritas", "Pengembangan desain dan lingkup pekerjaan", "Koordinasi pelaksanaan jika termasuk dalam kesepakatan"],
      questions: [{ question: "Apakah tim bisa menilai kondisi struktur?", answer: "Penilaian struktur khusus perlu tenaga ahli yang sesuai. Kebutuhannya akan diidentifikasi dan dibahas sebelum desain atau pekerjaan terkait dilanjutkan." }, { question: "Apakah rumah tetap bisa dihuni saat renovasi?", answer: "Hal ini bergantung pada area dan tahapan pekerjaan. Tim akan membahas opsi dan keterbatasannya berdasarkan kondisi proyek." }],
    },
    construction: {
      title: "Konstruksi",
      summary: "Pendampingan pelaksanaan agar pekerjaan di lapangan mengikuti dokumen, spesifikasi, dan keputusan yang telah disepakati.",
      scope: ["Pembahasan kesiapan dokumen dan lingkup", "Koordinasi tahapan serta pihak terkait", "Pemantauan kemajuan sesuai layanan yang disepakati", "Pembaruan dan pencatatan isu proyek"],
      benefits: ["Peran dan jalur komunikasi dirinci sejak awal", "Kemajuan dan isu dapat dibahas secara berkala", "Perubahan lingkup dicatat dan disepakati sebelum dikerjakan"],
      stages: ["Pemeriksaan lingkup dan kesiapan proyek", "Penyusunan rencana koordinasi", "Koordinasi dan pemantauan pelaksanaan", "Pemeriksaan hasil sesuai kontrak dan lingkup"],
      questions: [{ question: "Apakah layanan ini selalu mencakup kontraktor?", answer: "Tidak selalu. Keterlibatan kontraktor dan tanggung jawab masing-masing pihak ditentukan dalam lingkup proyek." }, { question: "Bagaimana perubahan pekerjaan ditangani?", answer: "Perubahan perlu dibahas, dicatat dampaknya terhadap biaya dan waktu, lalu disetujui sebelum pelaksanaan." }],
    },
  },
  en: {
    architecture: {
      title: "Architecture",
      summary: "Building design shaped by the site, climate, practical needs, and the way people use a space.",
      scope: ["Needs discussion and site analysis", "Concept development and spatial options", "Design development and visualization", "Drawings and specifications within the agreed scope"],
      benefits: ["Design decisions respond to context and real needs", "Direction and boundaries are discussed early", "Stages and deliverables are agreed before work begins"],
      stages: ["Initial consultation and brief", "Site analysis and concept", "Design development and coordination", "Documentation within the project scope"],
      questions: [{ question: "Does the service include permits?", answer: "Permit requirements are discussed during consultation. Permit support is included only when stated in the project scope and proposal." }, { question: "Can I commission design only?", answer: "Yes. The scope can focus on design without construction, based on your project needs." }],
    },
    interior: {
      title: "Interior design",
      summary: "Interiors that bring together movement, light, material, and storage so a space feels comfortable and works better.",
      scope: ["Discussion of activities and spatial needs", "Layout, color, and material concepts", "Visualization and design development", "Interior specifications and drawings within scope"],
      benefits: ["Layouts reflect how people use the space", "Materials and elements are considered for their function", "Design choices are discussed before implementation"],
      stages: ["Brief and site measurements", "Concept and layout options", "Design development and material selection", "Documentation and implementation coordination if agreed"],
      questions: [{ question: "Is loose furniture included?", answer: "Furniture selection or design can be discussed as part of the scope and detailed in the proposal." }, { question: "Can the design be implemented in phases?", answer: "Yes. Room priorities and delivery stages can be planned together from the outset." }],
    },
    renovation: {
      title: "Renovation",
      summary: "Renewing a space with care for existing conditions, intended use, and the character worth preserving.",
      scope: ["Discussion of existing conditions and goals", "Initial review of spatial needs", "Concept and work priorities", "Design planning and stages within scope"],
      benefits: ["Decisions respond to existing conditions", "Priorities can reflect needs and budget", "Risks and items to investigate are raised early"],
      stages: ["Consultation and building information", "Condition review and priorities", "Design development and scope definition", "Implementation coordination if agreed"],
      questions: [{ question: "Can the team assess structural conditions?", answer: "Specialist structural assessment requires a suitably qualified professional. We will identify and discuss that need before related design or work proceeds." }, { question: "Can I stay in the home during renovation?", answer: "It depends on the work areas and stages. Options and limitations can be discussed based on the project conditions." }],
    },
    construction: {
      title: "Construction",
      summary: "Project delivery support to help site work follow the agreed documents, specifications, and decisions.",
      scope: ["Review of project scope and readiness", "Coordination of stages and stakeholders", "Progress monitoring within the agreed service", "Project updates and issue tracking"],
      benefits: ["Roles and communication paths are defined early", "Progress and issues can be reviewed regularly", "Scope changes are recorded and agreed before work"],
      stages: ["Scope and readiness review", "Coordination planning", "Delivery coordination and monitoring", "Review against the agreed contract and scope"],
      questions: [{ question: "Does this service always include a contractor?", answer: "Not necessarily. Contractor involvement and each party's responsibilities are defined in the project scope." }, { question: "How are changes handled?", answer: "Changes should be discussed, their time and cost impact recorded, and approval obtained before implementation." }],
    },
  },
};

export function getServices(locale: "id" | "en") {
  return serviceSlugs.map((slug) => ({ slug, ...content[locale][slug] }));
}

export function getService(locale: "id" | "en", slug: string) {
  if (!serviceSlugs.includes(slug as ServiceSlug)) return null;
  return { slug: slug as ServiceSlug, ...content[locale][slug as ServiceSlug] };
}

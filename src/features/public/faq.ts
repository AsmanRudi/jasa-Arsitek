export type FaqItem = { question: string; answer: string; category: "services" | "process" | "pricing" };

const items: Record<"id" | "en", FaqItem[]> = {
  id: [
    { category: "services", question: "Layanan apa saja yang tersedia?", answer: "Ruang Arsitek mencakup arsitektur, desain interior, renovasi, konstruksi, dan konsultasi. Lingkup setiap proyek ditentukan setelah kebutuhan dibahas." },
    { category: "services", question: "Apakah saya bisa menggunakan layanan desain saja?", answer: "Bisa. Lingkup dapat berfokus pada desain tanpa pelaksanaan, sesuai kebutuhan dan kesepakatan proyek." },
    { category: "services", question: "Bisakah saya merenovasi ruang yang sudah ada?", answer: "Bisa. Diskusi awal membantu memahami kondisi dan tujuan renovasi sebelum menyarankan lingkup yang sesuai." },
    { category: "process", question: "Bagaimana memulai konsultasi?", answer: "Hubungi Ruang Arsitek melalui tombol WhatsApp di situs ini. Anda dapat menjelaskan kebutuhan awal langsung dalam percakapan." },
    { category: "process", question: "Informasi apa yang sebaiknya saya siapkan?", answer: "Siapkan lokasi, perkiraan luas, kebutuhan utama, kisaran anggaran jika tersedia, dan gambar referensi yang boleh dibagikan." },
    { category: "process", question: "Berapa lama proses desain atau renovasi?", answer: "Waktu bergantung pada lingkup, kondisi tapak, tahapan persetujuan, dan ketersediaan material. Jadwal dibahas setelah kebutuhan proyek ditinjau." },
    { category: "pricing", question: "Apakah harga pada halaman Harga bersifat final?", answer: "Harga pada situs merupakan bahan informasi awal. Penawaran final mengikuti lingkup, kondisi bangunan, spesifikasi, dan kesepakatan proyek." },
  ],
  en: [
    { category: "services", question: "What services are available?", answer: "Ruang Arsitek covers architecture, interior design, renovation, construction, and consultation. Each project's scope is defined after discussing your needs." },
    { category: "services", question: "Can I commission design only?", answer: "Yes. The scope can focus on design without implementation, based on project needs and agreement." },
    { category: "services", question: "Can you renovate an existing space?", answer: "Yes. An initial discussion helps us understand existing conditions and goals before suggesting a suitable scope." },
    { category: "process", question: "How do I start a consultation?", answer: "Contact Ruang Arsitek using the WhatsApp button on this site. You can describe your initial needs directly in the conversation." },
    { category: "process", question: "What information should I prepare?", answer: "Prepare the location, approximate area, key needs, budget range if available, and reference images you are allowed to share." },
    { category: "process", question: "How long will a design or renovation take?", answer: "Timing depends on scope, site conditions, approval stages, and material availability. A schedule can be discussed after the project is reviewed." },
    { category: "pricing", question: "Are prices on the Pricing page final?", answer: "Prices on this site are initial information. A final proposal depends on scope, building conditions, specifications, and project agreement." },
  ],
};

export function getFaqItems(locale: "id" | "en") { return items[locale]; }

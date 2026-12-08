export type PageField = { key: string; label: string; section: string; multiline?: boolean };
type FieldSeed = readonly [key: string, label: string, multiline?: boolean];

const createFields = (section: string, seeds: readonly FieldSeed[]): PageField[] =>
  seeds.map(([key, label, multiline]) => ({ key, label, section, multiline }));

const homeFields: PageField[] = [
  ...createFields("Beranda · Hero", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.cta", "Tombol konsultasi"], ["hero.index", "Keterangan gambar hero"]]),
  ...createFields("Beranda · Kebutuhan", [["needs.kicker", "Teks pengantar"], ["needs.title", "Judul bagian", true], ...Array.from({ length: 5 }, (_, index) => [`needs.item.${index + 1}`, `Kebutuhan ${index + 1}`] as const), ["needs.summary", "Ringkasan", true]]),
  ...createFields("Beranda · Portofolio", [["portfolio.kicker", "Teks pengantar"], ["portfolio.title", "Judul bagian", true], ["portfolio.intro", "Deskripsi", true], ["portfolio.note", "Catatan gambar proyek", true], ["portfolio.cta", "Tombol daftar desain"], ...Array.from({ length: 3 }, (_, index) => [[`portfolio.sample.${index + 1}.title`, `Kartu konsep ${index + 1} · Judul`] as const, [`portfolio.sample.${index + 1}.location`, `Kartu konsep ${index + 1} · Keterangan`] as const, [`portfolio.sample.${index + 1}.caption`, `Kartu konsep ${index + 1} · Caption`] as const, [`portfolio.sample.${index + 1}.alt`, `Kartu konsep ${index + 1} · Teks alternatif`, true] as const]).flat()]),
  ...createFields("Beranda · Layanan", [["services.title", "Judul bagian", true], ["services.intro", "Deskripsi", true], ...Array.from({ length: 4 }, (_, index) => [[`services.${index + 1}.title`, `Layanan ${index + 1} · Judul`] as const, [`services.${index + 1}.description`, `Layanan ${index + 1} · Deskripsi`, true] as const]).flat()]),
  ...createFields("Beranda · Keunggulan", [["benefits.title", "Judul bagian", true], ["benefits.intro", "Deskripsi", true], ["benefits.feature.kicker", "Teks pengantar keunggulan"], ["benefits.more", "Catatan lingkup layanan", true], ...["premium", "compact", "style", "redesign", "3d", "buildable", "process", "guidance"].flatMap((name, index) => [[`benefits.${name}.title`, `Keunggulan ${index + 1} · Judul`] as const, [`benefits.${name}.paragraph.1`, `Keunggulan ${index + 1} · Paragraf 1`, true] as const, [`benefits.${name}.paragraph.2`, `Keunggulan ${index + 1} · Paragraf 2`, true] as const, [`benefits.${name}.alt`, `Keunggulan ${index + 1} · Teks alternatif gambar`, true] as const]), ...Array.from({ length: 9 }, (_, index) => [`benefits.highlight.${index + 1}`, `Ruang lingkup ${index + 1}`, true] as const)]),
];

const serviceDetailFields: PageField[] = ["architecture", "interior", "renovation", "construction"].flatMap((slug, serviceIndex) => {
  const service = `Layanan ${serviceIndex + 1}`;
  return [
    ...createFields(`${service} · Pengantar`, [[`${slug}.title`, `${service} · Judul`], [`${slug}.summary`, `${service} · Ringkasan`, true]]),
    ...createFields(`${service} · Lingkup`, Array.from({ length: 4 }, (_, index) => [`${slug}.scope.${index + 1}`, `${service} · Lingkup ${index + 1}`, true] as const)),
    ...createFields(`${service} · Manfaat`, Array.from({ length: 3 }, (_, index) => [`${slug}.benefits.${index + 1}`, `${service} · Manfaat ${index + 1}`, true] as const)),
    ...createFields(`${service} · Tahapan`, Array.from({ length: 4 }, (_, index) => [`${slug}.stages.${index + 1}`, `${service} · Tahap ${index + 1}`, true] as const)),
    ...createFields(`${service} · Pertanyaan`, Array.from({ length: 2 }, (_, index) => [[`${slug}.questions.${index + 1}.question`, `${service} · Pertanyaan ${index + 1}`, true] as const, [`${slug}.questions.${index + 1}.answer`, `${service} · Jawaban ${index + 1}`, true] as const]).flat()),
  ];
});

export const PAGE_CONTENT_FIELDS: Record<string, PageField[]> = {
  home: homeFields,
  "service-detail": [
    ...createFields("Layanan · Judul halaman", [["page.back", "Tautan kembali"], ["page.imageNote", "Catatan gambar", true], ["page.scope", "Judul lingkup"], ["page.benefits", "Judul manfaat"], ["page.process", "Judul proses"], ["page.faq", "Judul pertanyaan"], ["page.cta", "Ajakan konsultasi"], ["page.consult", "Tombol konsultasi"]]),
    ...serviceDetailFields,
  ],
  services: [
    ...createFields("Layanan · Pengantar", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["cta.kicker", "Teks pengantar konsultasi"], ["cta.title", "Ajakan konsultasi", true], ["cta.button", "Tombol konsultasi"]]),
    ...["architecture", "interior", "renovation", "construction"].flatMap((slug, index) => createFields(`Kartu layanan ${index + 1}`, [[`services.${slug}.title`, `Judul`], [`services.${slug}.summary`, `Ringkasan`, true]])),
  ],
  construction: createFields("Hasil konstruksi", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["cta.kicker", "Teks pengantar konsultasi"], ["cta.title", "Ajakan konsultasi", true], ["cta.button", "Tombol konsultasi"], ["projects.note", "Catatan gambar proyek", true]]),
  pricing: [
    ...createFields("Harga · Pengantar", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["fees.kicker", "Teks pengantar harga"], ["fees.title", "Judul tabel harga"], ["fees.description", "Deskripsi tabel", true], ["fees.areaLabel", "Label luas"], ["fees.amountLabel", "Label biaya"], ["fees.note", "Catatan harga", true]]),
    ...createFields("Harga · Tabel", Array.from({ length: 12 }, (_, index) => [[`fees.${index + 1}.area`, `Baris ${index + 1} · Luas`] as const, [`fees.${index + 1}.amount`, `Baris ${index + 1} · Tarif`] as const]).flat()),
    ...createFields("Harga · Lingkup desain", [["deliverables.kicker", "Teks pengantar"], ["deliverables.title", "Judul bagian", true], ["deliverables.description", "Deskripsi", true], ...Array.from({ length: 10 }, (_, index) => [`deliverables.${index + 1}`, `Keluaran desain ${index + 1}`, true] as const)]),
    ...createFields("Harga · Konsultasi", [["consultation.online.title", "Judul konsultasi online"], ["consultation.online.body", "Keterangan konsultasi online", true], ["consultation.survey.title", "Judul meeting dan survei"], ["consultation.survey.body", "Keterangan meeting dan survei", true], ["technical.kicker", "Teks pengantar gambar teknis"], ["technical.title", "Judul gambar teknis"], ["technical.description", "Keterangan gambar teknis", true], ["cta.kicker", "Teks pengantar konsultasi"], ["cta.title", "Ajakan konsultasi", true], ["cta.button", "Tombol konsultasi"]]),
    ...createFields("Harga · Sampel gambar", Array.from({ length: 4 }, (_, index) => [[`samples.${index + 1}.title`, `Sampel ${index + 1} · Judul`] as const, [`samples.${index + 1}.caption`, `Sampel ${index + 1} · Keterangan`] as const]).flat()),
    ...createFields("Harga · Daftar gambar teknis", [31, 16, 21].flatMap((count, category) => [[`technical.${category + 1}.title`, `Kategori ${category + 1} · Judul`] as const, ...Array.from({ length: count }, (_, index) => [`technical.${category + 1}.${index + 1}`, `Kategori ${category + 1} · Gambar ${index + 1}`, true] as const)])),
    ...createFields("Harga · Catatan", [["deliverables.note", "Catatan ilustrasi", true], ["consultation.note", "Catatan konsultasi", true]]),
  ],
  portfolio: createFields("Desain renovasi", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["cta.kicker", "Teks pengantar konsultasi"], ["cta.title", "Ajakan konsultasi", true], ["cta.button", "Tombol konsultasi"]]),
  gallery: [
    ...createFields("Galeri · Pengantar", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["gallery.note", "Catatan visual", true], ["cta.kicker", "Teks pengantar konsultasi"], ["cta.title", "Ajakan konsultasi", true], ["cta.button", "Tombol konsultasi"]]),
    ...createFields("Galeri · Kartu konsep", Array.from({ length: 9 }, (_, index) => [`gallery.${index}.title`, `Kartu ${index + 1} · Judul`] as const)),
  ],
  testimonials: [
    ...createFields("Testimoni · Pengantar", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["stories.label", "Label kartu inspirasi"], ["testimonials.note", "Catatan persetujuan publikasi", true]]),
    ...createFields("Testimoni · Kartu inspirasi", Array.from({ length: 5 }, (_, index) => [`stories.${index + 1}.title`, `Kartu inspirasi ${index + 1} · Judul`] as const)),
  ],
  contact: createFields("Kontak", [["contact.title", "Nama studio"], ["contact.address", "Alamat kantor", true], ["contact.whatsappLabel", "Tombol WhatsApp"], ["contact.profileKicker", "Teks pengantar profil"], ["contact.profileTitle", "Judul profil studio", true], ["contact.profileDescription", "Deskripsi profil studio", true], ["contact.cta", "Ajakan konsultasi", true], ["contact.consultLabel", "Tautan konsultasi"], ["contact.profileNote", "Catatan profil studio", true], ["contact.profileCaption", "Keterangan profil"]]),
  faq: [
    ...createFields("FAQ · Pengantar", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["faq.all", "Filter semua"], ["faq.services", "Filter layanan"], ["faq.process", "Filter proses"], ["faq.pricing", "Filter biaya"], ["faq.search", "Petunjuk pencarian"], ["faq.empty", "Pesan hasil kosong"], ["faq.related", "Tautan layanan terkait"]]),
    ...createFields("FAQ · Pertanyaan", Array.from({ length: 7 }, (_, index) => [[`faq.${index + 1}.question`, `Pertanyaan ${index + 1}`, true] as const, [`faq.${index + 1}.answer`, `Jawaban ${index + 1}`, true] as const]).flat()),
  ],
  about: [
    ...createFields("Tentang · Pengantar", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["principles.kicker", "Teks pengantar prinsip"], ["principles.title", "Judul prinsip", true], ["studio.kicker", "Teks pengantar profil"], ["studio.note", "Catatan informasi studio", true], ["cta.kicker", "Teks pengantar konsultasi"], ["cta.title", "Ajakan konsultasi", true], ["cta.button", "Tombol konsultasi"]]),
    ...createFields("Tentang · Prinsip", Array.from({ length: 3 }, (_, index) => [[`principles.${index + 1}.title`, `Prinsip ${index + 1} · Judul`] as const, [`principles.${index + 1}.description`, `Prinsip ${index + 1} · Deskripsi`, true] as const]).flat()),
  ],
  insights: createFields("Artikel · Pengantar", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["editorial.note", "Catatan editorial", true]]),
  footer: createFields("Footer", [["tagline", "Slogan"], ["serviceLine", "Baris layanan"], ["approachLine", "Pendekatan studio"], ["menuTitle", "Judul navigasi"], ...["home", "services", "construction", "pricing", "portfolio", "gallery", "testimonials", "pbgSlf", "about", "contact"].map((key) => [`menu.${key}`, `Menu · ${key}`] as const), ["officeTitle", "Judul kantor"], ["address", "Alamat kantor"], ["contactTitle", "Judul kontak"], ["contactLink", "Tautan kontak"], ["copyright", "Hak cipta"], ["privacyLink", "Tautan privasi"], ["termsLink", "Tautan ketentuan"]]),
  navigation: createFields("Navigasi utama", [["home.label", "Beranda"], ["portfolio.label", "Galeri Desain"], ["construction.label", "Hasil Konstruksi"], ["pricing.label", "Harga"], ["pbgSlf.label", "PBG / SLF"], ["testimonials.label", "Testimoni Klien"], ["contact.label", "Kontak"], ["about.label", "Tentang Kami"]]),
  privacy: [
    ...createFields("Privasi · Pengantar", [["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["privacy.contact", "Kontak permintaan privasi", true]]),
    ...createFields("Privasi · Bagian", Array.from({ length: 4 }, (_, index) => [[`sections.${index + 1}.title`, `Bagian ${index + 1} · Judul`] as const, [`sections.${index + 1}.body`, `Bagian ${index + 1} · Isi`, true] as const]).flat()),
  ],
  terms: [
    ...createFields("Ketentuan · Pengantar", [["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["review.note", "Catatan peninjauan", true]]),
    ...createFields("Ketentuan · Bagian", Array.from({ length: 5 }, (_, index) => [[`sections.${index + 1}.title`, `Bagian ${index + 1} · Judul`] as const, [`sections.${index + 1}.body`, `Bagian ${index + 1} · Isi`, true] as const]).flat()),
  ],
  "pbg-slf": [
    ...createFields("PBG / SLF · Pengantar", [["hero.kicker", "Teks pengantar"], ["hero.title", "Judul utama", true], ["hero.description", "Deskripsi", true], ["hero.cta", "Tombol cek kebutuhan"]]),
    ...createFields("PBG / SLF · Penjelasan", [["definition.pbg.title", "PBG · Judul", true], ["definition.pbg.body", "PBG · Penjelasan", true], ["definition.slf.title", "SLF · Judul", true], ["definition.slf.body", "SLF · Penjelasan", true], ["documents.kicker", "Teks pengantar dokumen"], ["documents.title", "Judul dokumen", true], ["documents.description", "Keterangan dokumen", true], ["documents.pbg.title", "Dokumen PBG · Judul"], ["documents.slf.title", "Dokumen SLF · Judul"], ...Array.from({ length: 4 }, (_, index) => [`documents.pbg.${index + 1}`, `Dokumen PBG ${index + 1}`, true] as const), ...Array.from({ length: 3 }, (_, index) => [`documents.slf.${index + 1}`, `Dokumen SLF ${index + 1}`, true] as const)]),
    ...createFields("PBG / SLF · Tahapan konsultasi", [["steps.kicker", "Teks pengantar"], ["steps.title", "Judul tahap", true], ...Array.from({ length: 3 }, (_, index) => [[`steps.${index + 1}.title`, `Tahap ${index + 1} · Judul`] as const, [`steps.${index + 1}.description`, `Tahap ${index + 1} · Keterangan`, true] as const]).flat()]),
    ...createFields("PBG / SLF · Catatan", [["consultation.kicker", "Teks pengantar konsultasi"], ["consultation.title", "Judul catatan konsultasi", true], ["consultation.description", "Keterangan konsultasi", true], ["consultation.simbgLink", "Tautan portal SIMBG"], ["consultation.ministryLink", "Tautan informasi kementerian"]]),
  ],
};

export const PAGE_CONTENT_KEYS = Object.fromEntries(Object.entries(PAGE_CONTENT_FIELDS).map(([pageKey, fields]) => [pageKey, new Set(fields.map((field) => field.key))]));

export const PAGE_LABELS: Record<string, string> = {
  home: "Beranda", "service-detail": "Detail layanan", services: "Layanan", construction: "Hasil konstruksi", pricing: "Harga", portfolio: "Desain renovasi", gallery: "Galeri", testimonials: "Testimoni klien", contact: "Kontak", faq: "FAQ", about: "Tentang Kami", insights: "Artikel", footer: "Footer", navigation: "Navigasi utama", privacy: "Privasi", terms: "Ketentuan", "pbg-slf": "PBG / SLF",
};

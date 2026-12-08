import { createHash } from "node:crypto";

export const contentKinds = ["RENOVATION", "GALLERY", "TESTIMONIAL", "ARTICLE"] as const;
export const publishStatuses = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export type ContentKind = (typeof contentKinds)[number];
export type ContentStatus = (typeof publishStatuses)[number];
export type ContentTranslationInput = {
  locale: "id" | "en";
  title: string;
  summary: string;
  body: string;
  altText: string;
  authorName: string;
};
export type ContentImageInput = { url: string; altText: string; caption: string };
export type ContentInput = {
  kind: ContentKind;
  slug: string;
  status: ContentStatus;
  category: string;
  sortOrder: number;
  clientPublicationConsent: boolean;
  translations: ContentTranslationInput[];
  images: ContentImageInput[];
};

export function parseContentInput(value: unknown): ContentInput | string {
  if (!value || typeof value !== "object") return "Isi konten tidak valid.";
  const input = value as Record<string, unknown>;
  const kind = input.kind;
  const slug = typeof input.slug === "string" ? input.slug.trim().toLowerCase() : "";
  const status = input.status;
  if (!contentKinds.includes(kind as ContentKind)) return "Jenis konten tidak valid.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120) return "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.";
  if (!publishStatuses.includes(status as ContentStatus)) return "Status publikasi tidak valid.";

  const rawTranslations = Array.isArray(input.translations) ? input.translations : [];
  const translations: ContentTranslationInput[] = [];
  for (const value of rawTranslations) {
    if (!value || typeof value !== "object") return "Terjemahan tidak valid.";
    const entry = value as Record<string, unknown>;
    if (entry.locale !== "id" && entry.locale !== "en") return "Bahasa konten tidak valid.";
    const title = typeof entry.title === "string" ? entry.title.trim() : "";
    if (!title || title.length > 180) return `Judul ${entry.locale.toUpperCase()} wajib diisi dan maksimal 180 karakter.`;
    const getText = (key: string, maxLength: number) => {
      const text = typeof entry[key] === "string" ? (entry[key] as string).trim() : "";
      return text.slice(0, maxLength);
    };
    translations.push({
      locale: entry.locale,
      title,
      summary: getText("summary", 500),
      body: getText("body", 15000),
      altText: getText("altText", 250),
      authorName: getText("authorName", 120),
    });
  }
  if (!translations.some(({ locale }) => locale === "id") || !translations.some(({ locale }) => locale === "en")) {
    return "Judul Bahasa Indonesia dan Bahasa Inggris wajib disediakan.";
  }

  const rawImages = Array.isArray(input.images) ? input.images : [];
  if (rawImages.length > 20) return "Maksimal 20 gambar per konten.";
  const images: ContentImageInput[] = [];
  for (const value of rawImages) {
    if (!value || typeof value !== "object") return "Data gambar tidak valid.";
    const image = value as Record<string, unknown>;
    const url = typeof image.url === "string" ? image.url.trim() : "";
    if (url && !isAllowedImageUrl(url)) return "Gambar harus memakai URL HTTPS atau path lokal /images/ maupun /uploads/.";
    if (!url) continue;
    images.push({
      url,
      altText: typeof image.altText === "string" ? image.altText.trim().slice(0, 250) : "",
      caption: typeof image.caption === "string" ? image.caption.trim().slice(0, 250) : "",
    });
  }

  const category = typeof input.category === "string" ? input.category.trim().slice(0, 80) : "";
  const sortOrder = Number.isInteger(input.sortOrder) ? Number(input.sortOrder) : 0;
  if (sortOrder < 0 || sortOrder > 100_000) return "Urutan konten tidak valid.";
  const clientPublicationConsent = input.clientPublicationConsent === true;
  if (kind === "TESTIMONIAL" && status === "PUBLISHED" && !clientPublicationConsent) {
    return "Testimoni hanya bisa diterbitkan setelah persetujuan publikasi dicatat.";
  }

  return { kind: kind as ContentKind, slug, status: status as ContentStatus, category, sortOrder, clientPublicationConsent, translations, images };
}

export function contentImageStorageKey(url: string) {
  return `url:${createHash("sha256").update(url).digest("hex")}`;
}

function isAllowedImageUrl(value: string) {
  if (value.startsWith("/images/") || value.startsWith("/uploads/")) return !value.includes("..") && !value.includes("\\");
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

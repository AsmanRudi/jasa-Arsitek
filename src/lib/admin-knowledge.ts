export type KnowledgeInput = {
  source: string;
  isActive: boolean;
  translations: { locale: "id" | "en"; question: string; answer: string }[];
};

export function parseKnowledgeInput(value: unknown): KnowledgeInput | string {
  if (!value || typeof value !== "object") return "Isi basis pengetahuan tidak valid.";
  const input = value as Record<string, unknown>;
  if (typeof input.isActive !== "boolean" || !Array.isArray(input.translations)) return "Data basis pengetahuan tidak lengkap.";
  const translations: KnowledgeInput["translations"] = [];
  for (const item of input.translations) {
    if (!item || typeof item !== "object") return "Terjemahan tidak valid.";
    const row = item as Record<string, unknown>;
    if (row.locale !== "id" && row.locale !== "en") return "Bahasa tidak valid.";
    const question = typeof row.question === "string" ? row.question.trim() : "";
    const answer = typeof row.answer === "string" ? row.answer.trim() : "";
    if (!question || question.length > 300 || !answer || answer.length > 6000) return "Pertanyaan (maks. 300) dan jawaban (maks. 6.000 karakter) wajib diisi.";
    translations.push({ locale: row.locale, question, answer });
  }
  if (!translations.some(({ locale }) => locale === "id") || !translations.some(({ locale }) => locale === "en")) return "Versi Bahasa Indonesia dan Inggris wajib diisi.";
  return { source: typeof input.source === "string" ? input.source.trim().slice(0, 200) : "", isActive: input.isActive, translations };
}

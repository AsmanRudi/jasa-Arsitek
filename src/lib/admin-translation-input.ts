import { TranslationError, translateIndonesianToEnglish } from "@/lib/admin-translation";

export async function prepareContentTranslations(value: unknown): Promise<unknown> {
  if (!isRecord(value) || !isRecord(value.sourceTranslation)) {
    throw new TranslationError("Konten harus dikirim sebagai teks sumber Bahasa Indonesia.", 422);
  }
  const source = readFields(value.sourceTranslation, ["title", "summary", "body", "altText"] as const);
  if (!source) throw new TranslationError("Teks sumber konten tidak lengkap.", 422);
  if (source.title.length > 180 || source.summary.length > 500 || source.body.length > 15_000 || source.altText.length > 250) {
    throw new TranslationError("Judul, ringkasan, deskripsi, atau teks alternatif melebihi batas karakter.", 422);
  }
  const manualEnglish = isRecord(value.englishTranslation)
    ? readFields(value.englishTranslation, ["title", "summary", "body", "altText"] as const)
    : null;
  const { translation: english, usedFallback } = await completeEnglishTranslation(source, manualEnglish);
  const authorName = typeof value.authorName === "string" ? value.authorName.trim() : "";
  return {
    ...value,
    translationFallback: usedFallback,
    translations: [
      { ...source, locale: "id", authorName },
      { ...english, locale: "en", authorName },
    ],
  };
}

export async function prepareKnowledgeTranslations(value: unknown): Promise<unknown> {
  if (!isRecord(value) || !isRecord(value.sourceTranslation)) {
    throw new TranslationError("Basis pengetahuan harus dikirim sebagai teks sumber Bahasa Indonesia.", 422);
  }
  const source = readFields(value.sourceTranslation, ["question", "answer"] as const);
  if (!source) throw new TranslationError("Pertanyaan dan jawaban sumber harus diisi.", 422);
  if (source.question.length > 300 || source.answer.length > 6000) {
    throw new TranslationError("Pertanyaan maksimal 300 karakter dan jawaban maksimal 6.000 karakter.", 422);
  }
  const manualEnglish = isRecord(value.englishTranslation)
    ? readFields(value.englishTranslation, ["question", "answer"] as const)
    : null;
  const { translation: english, usedFallback } = await completeEnglishTranslation(source, manualEnglish);
  return {
    ...value,
    translationFallback: usedFallback,
    translations: [
      { ...source, locale: "id" },
      { ...english, locale: "en" },
    ],
  };
}

async function completeEnglishTranslation<T extends Record<string, string>>(
  source: T,
  manual: T | null,
): Promise<{ translation: T; usedFallback: boolean }> {
  const missing = Object.keys(source).filter((key) => !manual?.[key]?.trim());
  if (missing.length === 0) {
    return { translation: Object.fromEntries(Object.keys(source).map((key) => [key, manual?.[key]?.trim() ?? source[key]])) as T, usedFallback: false };
  }

  let usedFallback = false;
  let generated: Partial<T> = {};
  try {
    const missingSource = Object.fromEntries(missing.map((key) => [key, source[key]])) as T;
    generated = await translateIndonesianToEnglish(missingSource);
  } catch {
    usedFallback = true;
  }

  const translation = Object.fromEntries(Object.keys(source).map((key) => {
    const manualValue = manual?.[key]?.trim();
    const generatedValue = generated[key as keyof T]?.trim();
    return [key, manualValue || generatedValue || source[key]];
  })) as T;
  return { translation, usedFallback };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function readFields<const Keys extends readonly string[]>(value: Record<string, unknown>, keys: Keys) {
  const fields = {} as Record<Keys[number], string>;
  for (const key of keys) {
    if (typeof value[key] !== "string") return null;
    fields[key as Keys[number]] = value[key] as string;
  }
  return fields;
}

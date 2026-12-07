"use client";

import { useEffect, useState } from "react";
import { Check, LoaderCircle, Save } from "lucide-react";

const navigationFields = [
  ["home", "Beranda"], ["design", "Desain renovasi"], ["construction", "Hasil konstruksi"],
  ["pricing", "Harga"], ["gallery", "Galeri"], ["testimonials", "Testimoni klien"], ["contact", "Kontak"],
] as const;
export function AdminPageContentManager() {
  const [values, setValues] = useState<Record<string, string>>({ id: "{}", en: "{}" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<"id" | "en" | "" >("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch("/api/admin/pages?page=navigation", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json() as { items?: { locale: string; content: unknown }[]; error?: string };
        if (!response.ok) throw new Error(result.error ?? "Konten halaman gagal dimuat.");
        const template = JSON.stringify(Object.fromEntries(navigationFields.map(([key]) => [`${key}.label`, ""])), null, 2);
        const next = { id: template, en: template };
        for (const item of result.items ?? []) if (item.locale in next) next[item.locale as "id" | "en"] = JSON.stringify(item.content, null, 2);
        if (!cancelled) setValues(next);
      })
      .catch((error: unknown) => { if (!cancelled) setNotice(error instanceof Error ? error.message : "Konten halaman gagal dimuat."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  async function save(locale: "id" | "en") {
    setSaving(locale); setNotice("");
    try {
      const content: unknown = JSON.parse(values[locale] ?? "{}");
      if (!content || typeof content !== "object" || Array.isArray(content)) throw new Error("Isi harus berupa object JSON.");
      const response = await fetch("/api/admin/pages", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pageKey: "navigation", locale, content }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Simpan gagal.");
      setNotice(`Label navigasi (${locale.toUpperCase()}) tersimpan di database.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : "JSON tidak valid."); }
    finally { setSaving(""); }
  }

  function getNavigationValues(locale: "id" | "en") {
    try { return JSON.parse(values[locale] ?? "{}") as Record<string, string>; }
    catch { return {}; }
  }

  function updateNavigationLabel(locale: "id" | "en", key: string, label: string) {
    const current = getNavigationValues(locale);
    setValues((previous) => ({ ...previous, [locale]: JSON.stringify({ ...current, [`${key}.label`]: label }, null, 2) }));
  }

  return <section className="admin-cms admin-page-content">
    <div className="admin-cms-heading"><div><p className="admin-kicker">PENGATURAN WEBSITE</p><h2>Label navigasi</h2><p>Ubah teks menu dalam Bahasa Indonesia dan Inggris. Perubahan tersimpan di PostgreSQL.</p></div></div>
    <div className="admin-cms-form">
      {loading ? <p className="admin-page-loading"><LoaderCircle size={16}/> Memuat konten…</p> : <div className="admin-page-languages">{(["id", "en"] as const).map((locale) => <div className="admin-page-language" key={locale}><label>{locale === "id" ? "Bahasa Indonesia" : "English"}</label><div className="admin-navigation-fields">{navigationFields.map(([key, label]) => <label key={key} htmlFor={`navigation-${locale}-${key}`}>{label}<input id={`navigation-${locale}-${key}`} value={getNavigationValues(locale)[`${key}.label`] ?? ""} onChange={(event) => updateNavigationLabel(locale, key, event.target.value)} /></label>)}</div><button className="admin-submit admin-page-save" type="button" onClick={() => save(locale)} disabled={saving !== ""}>{saving === locale ? <LoaderCircle size={16}/> : <Save size={16}/>} Simpan {locale.toUpperCase()}</button></div>)}</div>}
      {notice && <p className="admin-cms-message" role="status"><Check size={16}/>{notice}</p>}
    </div>
  </section>;
}

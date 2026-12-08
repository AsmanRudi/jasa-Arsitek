"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { PAGE_CONTENT_FIELDS, PAGE_LABELS } from "@/lib/page-content-fields";

const pages = Object.entries(PAGE_LABELS);
type Locale = "id" | "en";
type Copy = Record<string, string>;

export function AdminPageContentManager() {
  const [pageKey, setPageKey] = useState<string>("navigation");
  const [locale, setLocale] = useState<Locale>("id");
  const [values, setValues] = useState<Record<Locale, Copy>>({ id: {}, en: {} });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setNotice("");
    try {
      const response = await fetch(`/api/admin/pages?page=${encodeURIComponent(pageKey)}`, { cache: "no-store" });
      const result = await response.json() as { items?: { locale: string; content: unknown }[]; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Konten halaman gagal dimuat.");
      const next: Record<Locale, Copy> = { id: {}, en: {} };
      for (const item of result.items ?? []) {
        if ((item.locale === "id" || item.locale === "en") && item.content && typeof item.content === "object" && !Array.isArray(item.content)) {
          next[item.locale] = Object.fromEntries(Object.entries(item.content).filter(([, value]) => typeof value === "string")) as Copy;
        }
      }
      setValues(next);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Konten halaman gagal dimuat."); }
    finally { setLoading(false); }
  }, [pageKey]);

  useEffect(() => { void load(); }, [load]);

  function update(key: string, value: string) {
    setValues((current) => ({ ...current, [locale]: { ...current[locale], [key]: value } }));
  }

  async function save() {
    setSaving(true); setNotice("");
    try {
      const fields = PAGE_CONTENT_FIELDS[pageKey] ?? [];
      const content = Object.fromEntries(fields.map(({ key }) => [key, values[locale][key]?.trim() ?? ""]).filter(([, value]) => value));
      const response = await fetch("/api/admin/pages", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pageKey, locale, content }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Simpan gagal.");
      setNotice(`${pages.find(([key]) => key === pageKey)?.[1] ?? pageKey} · ${locale.toUpperCase()} tersimpan di PostgreSQL.`);
      await load();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Konten halaman gagal disimpan."); }
    finally { setSaving(false); }
  }

  const sections = useMemo(() => {
    const grouped = new Map<string, typeof PAGE_CONTENT_FIELDS[string]>();
    for (const field of PAGE_CONTENT_FIELDS[pageKey] ?? []) grouped.set(field.section, [...(grouped.get(field.section) ?? []), field]);
    return [...grouped];
  }, [pageKey]);
  const pageLabel = pages.find(([key]) => key === pageKey)?.[1] ?? pageKey;

  return <section className="admin-cms admin-page-content">
    <div className="admin-cms-heading"><div><p className="admin-kicker">PENGELOLAAN KONTEN</p><h2>Konten halaman publik</h2><p>Pilih halaman dan bahasa, lalu ubah teks pada bagian terkait. Kolom kosong tetap memakai teks bawaan.</p></div><button type="button" className="admin-cms-refresh" onClick={() => void load()} disabled={loading}>Muat ulang</button></div>
    <div className="admin-cms-form">
      <div className="admin-page-toolbar">
        <label className="admin-page-selector">Pilih halaman<select value={pageKey} onChange={(event) => setPageKey(event.target.value)}>{pages.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        <div className="admin-page-locale" role="group" aria-label="Pilih bahasa">
          {(["id", "en"] as const).map((value) => <button type="button" key={value} aria-pressed={locale === value} className={locale === value ? "is-active" : ""} onClick={() => setLocale(value)}>{value === "id" ? "Bahasa Indonesia" : "English"}</button>)}
        </div>
      </div>
      {loading ? <p className="admin-empty-state" role="status">Memuat konten…</p> : <>
        {sections.map(([section, fields]) => <fieldset className="admin-page-fieldset" key={section}><legend>{section}</legend><div className="admin-navigation-fields">{fields.map(({ key, label, multiline }) => <label key={key}><span>{label}</span>{multiline ? <textarea rows={3} maxLength={5000} value={values[locale][key] ?? ""} onChange={(event) => update(key, event.target.value)} /> : <input maxLength={500} value={values[locale][key] ?? ""} onChange={(event) => update(key, event.target.value)} />}</label>)}</div></fieldset>)}
        <div className="admin-page-actions"><button className="admin-submit admin-page-save" type="button" onClick={() => void save()} disabled={saving || loading}>{saving ? "Menyimpan…" : <><Save size={16}/> Simpan {locale.toUpperCase()}</>}</button><p>{pageLabel} · perubahan bahasa disimpan terpisah.</p></div>
      </>}
      {notice && <p className="admin-cms-message" role="status">{notice}</p>}
    </div>
  </section>;
}

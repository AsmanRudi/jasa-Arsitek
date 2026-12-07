"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowDown, BookOpen, Check, Pencil, Plus, RefreshCw, Search, X } from "lucide-react";

type Translation = { locale: "id" | "en"; question: string; answer: string };
type KnowledgeItem = { id: string; source: string | null; isActive: boolean; translations: Translation[] };
type FormValues = { source: string; question: string; answer: string; isActive: boolean };
type SavedEnglish = { sourceQuestion: string; sourceAnswer: string; question: string; answer: string };
const emptyForm: FormValues = { source: "", question: "", answer: "", isActive: false };

export function AdminKnowledgeManager({ locale, translationEnabled }: { locale: string; translationEnabled: boolean }) {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [editing, setEditing] = useState("");
  const [savedEnglish, setSavedEnglish] = useState<SavedEnglish | null>(null);
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const pageSize = 10;
  const isEnglish = locale === "en";

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (search) params.set("q", search);
      if (status) params.set("status", status);
      const response = await fetch(`/api/admin/knowledge?${params.toString()}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Basis pengetahuan tidak dapat dimuat.");
      setItems(result.items as KnowledgeItem[]);
      setTotal(Number(result.total ?? 0));
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Basis pengetahuan tidak dapat dimuat.");
    } finally { setLoading(false); }
  }, [page, search, status]);

  useEffect(() => { void loadItems(); }, [loadItems]);

  function startEditing(item: KnowledgeItem) {
    const id = item.translations.find((entry) => entry.locale === "id");
    const en = item.translations.find((entry) => entry.locale === "en");
    setEditing(item.id);
    setForm({ source: item.source ?? "", question: id?.question ?? "", answer: id?.answer ?? "", isActive: item.isActive });
    setSavedEnglish({ sourceQuestion: id?.question ?? "", sourceAnswer: id?.answer ?? "", question: en?.question ?? "", answer: en?.answer ?? "" });
    setMessage("");
  }

  async function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const payload = {
      source: form.source,
      isActive: form.isActive,
      sourceTranslation: { question: form.question, answer: form.answer },
      englishTranslation: {
        question: savedEnglish?.sourceQuestion === form.question ? savedEnglish.question : "",
        answer: savedEnglish?.sourceAnswer === form.answer ? savedEnglish.answer : "",
      },
    };
    try {
      const response = await fetch(editing ? `/api/admin/knowledge/${editing}` : "/api/admin/knowledge", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json() as { error?: string; translationFallback?: boolean };
      if (!response.ok) throw new Error(result.error ?? "Basis pengetahuan tidak dapat disimpan.");
      setForm(emptyForm);
      setEditing("");
      setSavedEnglish(null);
      setMessage(result.translationFallback
        ? (isEnglish ? "Entry saved. Automatic English translation is unavailable, so the Indonesian text is used as a fallback." : "Entri tersimpan. Terjemahan English otomatis belum tersedia; teks Indonesia dipakai sebagai fallback.")
        : (isEnglish ? "Knowledge entry saved." : "Entri basis pengetahuan tersimpan."));
      await loadItems();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Basis pengetahuan tidak dapat disimpan.");
    } finally { setSaving(false); }
  }

  async function deactivate(id: string) {
    try {
      const response = await fetch(`/api/admin/knowledge/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Entri belum dapat dinonaktifkan.");
      setMessage(isEnglish ? "Entry deactivated." : "Entri dinonaktifkan.");
      await loadItems();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Entri belum dapat dinonaktifkan."); }
  }

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) { setForm((current) => ({ ...current, [key]: value })); }

  return <section className="admin-cms admin-knowledge">
    <div className="admin-cms-heading"><div><p className="admin-kicker">{isEnglish ? "ASSISTANT CONTENT" : "KONTEN ASISTEN"}</p><h2>{isEnglish ? "Company knowledge base" : "Basis pengetahuan perusahaan"}</h2><p>{isEnglish ? "Enter each answer once in Indonesian; English is generated when translation is available." : "Isi pertanyaan dan jawaban sekali dalam Bahasa Indonesia; versi English dibuat otomatis bila terjemahan tersedia."}</p></div><button type="button" className="admin-cms-refresh" onClick={() => void loadItems()} disabled={loading}><RefreshCw size={15}/>{isEnglish ? "Refresh" : "Muat ulang"}</button></div>
    <p className="admin-knowledge-notice">{isEnglish ? `${translationEnabled ? "Automatic English translation is configured." : "Without translation service, the Indonesian text is used as the English fallback."} Live AI answers still require a model provider.` : `${translationEnabled ? "Terjemahan English otomatis tersedia." : "Tanpa layanan terjemahan, teks Bahasa Indonesia dipakai sebagai fallback English."} Jawaban AI live tetap memerlukan provider model.`}</p>
    {message && <div className="admin-cms-message" role="status">{message}<button type="button" aria-label={isEnglish ? "Dismiss" : "Tutup"} onClick={() => setMessage("")}><X size={15}/></button></div>}
    <form className="admin-cms-form" onSubmit={saveEntry}>
      <div className="admin-cms-form-heading"><div><p className="admin-kicker">{editing ? (isEnglish ? "EDIT ENTRY" : "UBAH ENTRI") : (isEnglish ? "NEW ENTRY" : "ENTRI BARU")}</p><h3>{editing ? (isEnglish ? "Update answer" : "Perbarui jawaban") : (isEnglish ? "Add an answer" : "Tambahkan jawaban")}</h3></div>{editing && <button type="button" className="admin-cms-cancel" onClick={() => { setEditing(""); setSavedEnglish(null); setForm(emptyForm); }}>{isEnglish ? "Cancel" : "Batal"}</button>}</div>
      <div className="admin-cms-fields">
        <label>{isEnglish ? "Question (Indonesian source)" : "Pertanyaan (Bahasa Indonesia)"}<input maxLength={300} value={form.question} onChange={(event) => update("question", event.target.value)} required /></label>
        <label className="admin-cms-wide">{isEnglish ? "Answer (Indonesian source)" : "Jawaban (Bahasa Indonesia)"}<textarea rows={4} maxLength={6000} value={form.answer} onChange={(event) => update("answer", event.target.value)} required /></label>
        <label className="admin-cms-wide">{isEnglish ? "Internal source / reference" : "Sumber / referensi internal"}<input maxLength={200} value={form.source} onChange={(event) => update("source", event.target.value)} placeholder={isEnglish ? "e.g. Service guide, updated 2026" : "Contoh: Panduan layanan, revisi 2026"}/></label>
        <label className="admin-cms-consent"><input type="checkbox" checked={form.isActive} onChange={(event) => update("isActive", event.target.checked)}/>{isEnglish ? "Make this entry available to the assistant" : "Aktifkan entri ini untuk asisten"}</label>
      </div>
      <p className="admin-translation-notice">{isEnglish ? "You only need to enter Indonesian. The English version is translated automatically when available; otherwise this text is used as a fallback." : "Cukup isi Bahasa Indonesia. Versi English diterjemahkan otomatis bila tersedia; jika tidak, teks ini dipakai sebagai fallback."}</p>
      <div className="admin-cms-form-actions"><button className="admin-create-button" type="submit" disabled={saving}><Check size={16}/>{saving ? (isEnglish ? "Saving…" : "Menyimpan…") : editing ? (isEnglish ? "Save changes" : "Simpan perubahan") : (isEnglish ? "Save entry" : "Simpan entri")}</button></div>
    </form>
    <div className="admin-cms-list"><div className="admin-cms-list-heading"><div><p className="admin-kicker">{isEnglish ? "SAVED ANSWERS" : "JAWABAN TERSIMPAN"}</p><h3>{total} {isEnglish ? "entries" : "entri"}</h3></div><span>{isEnglish ? `Page ${page}` : `Halaman ${page}`}</span></div>
      <form className="admin-cms-toolbar" onSubmit={event => { event.preventDefault(); setPage(1); setSearch(searchDraft.trim()); }}><label className="admin-cms-search"><Search size={16}/><span className="sr-only">{isEnglish ? "Search knowledge" : "Cari basis pengetahuan"}</span><input value={searchDraft} onChange={event => setSearchDraft(event.target.value)} maxLength={120} placeholder={isEnglish ? "Search questions, answers, or source" : "Cari pertanyaan, jawaban, atau sumber"}/></label><label className="admin-cms-status-filter"><span className="sr-only">{isEnglish ? "Filter status" : "Filter status"}</span><select value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}><option value="">{isEnglish ? "All statuses" : "Semua status"}</option><option value="ACTIVE">{isEnglish ? "Active" : "Aktif"}</option><option value="INACTIVE">{isEnglish ? "Paused" : "Nonaktif"}</option></select></label><button type="submit" className="admin-cms-refresh"><Search size={15}/>{isEnglish ? "Search" : "Cari"}</button></form>
      {loading ? <p className="admin-empty-state">{isEnglish ? "Loading knowledge…" : "Memuat basis pengetahuan…"}</p> : items.length ? items.map((item) => { const translation = item.translations.find(({ locale: itemLocale }) => itemLocale === locale) ?? item.translations[0]; return <article className="admin-knowledge-row" key={item.id}><span className="admin-cms-thumb is-empty"><BookOpen size={17}/></span><div className="admin-cms-row-copy"><strong>{translation?.question}</strong><small>{item.source || (isEnglish ? "No internal source" : "Tanpa referensi internal")}</small></div><span className={`admin-cms-status ${item.isActive ? "is-published" : ""}`}>{item.isActive ? (isEnglish ? "Active" : "Aktif") : (isEnglish ? "Paused" : "Nonaktif")}</span><button type="button" aria-label={isEnglish ? "Edit entry" : "Ubah entri"} onClick={() => startEditing(item)}><Pencil size={16}/></button>{item.isActive && <button type="button" aria-label={isEnglish ? "Deactivate entry" : "Nonaktifkan entri"} onClick={() => void deactivate(item.id)}><X size={16}/></button>}</article>; }) : <p className="admin-empty-state">{isEnglish ? "No answers have been added yet." : "Belum ada jawaban. Tambahkan informasi resmi perusahaan di atas."}<Plus size={17}/></p>}
      <div className="admin-cms-pagination"><span>{isEnglish ? `Showing ${items.length ? (page - 1) * pageSize + 1 : 0}–${Math.min(page * pageSize, total)} of ${total}` : `Menampilkan ${items.length ? (page - 1) * pageSize + 1 : 0}–${Math.min(page * pageSize, total)} dari ${total}`}</span><div><button type="button" onClick={() => setPage(value => Math.max(1, value - 1))} disabled={page === 1 || loading}><ArrowDown className="admin-cms-previous" size={14}/>{isEnglish ? "Previous" : "Sebelumnya"}</button><button type="button" onClick={() => setPage(value => value + 1)} disabled={page * pageSize >= total || loading}>{isEnglish ? "Next" : "Berikutnya"}<ArrowDown className="admin-cms-next" size={14}/></button></div></div>
    </div>
  </section>;
}

"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { Archive, ArrowDown, Check, ImagePlus, Pencil, RefreshCw, Search, X } from "lucide-react";

type Kind = "RENOVATION" | "GALLERY" | "TESTIMONIAL" | "ARTICLE";
type Translation = { locale: "id" | "en"; title: string; summary: string | null; body: string | null; altText: string | null; authorName: string | null };
type ImageRelation = { position: number; media: { publicUrl: string; altText: string | null; caption: string | null } };
type ContentItem = {
  id: string;
  kind: Kind;
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  category: string | null;
  sortOrder: number;
  clientPublicationConsent: boolean;
  translations: Translation[];
  media: ImageRelation[];
};

type Props = { kind: Kind; locale: string; translationEnabled: boolean };

const sectionTitles: Record<Kind, string> = {
  RENOVATION: "Portofolio desain renovasi",
  GALLERY: "Galeri studio",
  TESTIMONIAL: "Testimoni klien",
  ARTICLE: "Artikel insight",
};

function getTranslation(item: ContentItem | undefined, locale: "id" | "en") {
  return item?.translations.find((entry) => entry.locale === locale);
}

function makeSlug(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

export function AdminContentManager({ kind, locale, translationEnabled }: Props) {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "DRAFT" | "PUBLISHED">("");
  const [editing, setEditing] = useState<ContentItem | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [removedImageUrls, setRemovedImageUrls] = useState<string[]>([]);
  const [formRevision, setFormRevision] = useState(0);
  const pageSize = 10;

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ kind, page: String(page), pageSize: String(pageSize) });
      if (search) params.set("q", search);
      if (statusFilter) params.set("status", statusFilter);
      const response = await fetch(`/api/admin/content?${params.toString()}`, { cache: "no-store" });
      const result = await response.json() as { items?: ContentItem[]; total?: number; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Konten tidak dapat dimuat.");
      setItems(result.items ?? []);
      setTotal(result.total ?? 0);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Konten tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, [kind, page, search, statusFilter]);

  useEffect(() => { void loadItems(); }, [loadItems]);

  async function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    const status = String(form.get("status"));
    const consent = form.get("clientPublicationConsent") === "on";
    const titleId = String(form.get("titleId") ?? "");
    const summaryId = String(form.get("summaryId") ?? "");
    const bodyId = String(form.get("bodyId") ?? "");
    const altText = String(form.get("imageAlt") ?? "");
    const currentId = getTranslation(editing, "id");
    const currentEnglish = getTranslation(editing, "en");
    const retainedImages = (editing?.media ?? [])
      .filter(({ media }) => !removedImageUrls.includes(media.publicUrl))
      .map(({ media }) => ({ url: media.publicUrl, altText, caption: media.caption ?? "" }));

    try {
      if (retainedImages.length + selectedFiles.length > 20) throw new Error("Maksimal 20 gambar per konten.");
      const uploadedImages: { url: string; altText: string; caption: string }[] = [];
      for (const file of selectedFiles) {
        const uploadForm = new FormData();
        uploadForm.set("image", file);
        const uploadResponse = await fetch("/api/admin/media", { method: "POST", body: uploadForm });
        const uploadResult = await uploadResponse.json() as { url?: string; error?: string };
        if (!uploadResponse.ok || !uploadResult.url) throw new Error(uploadResult.error ?? `Gagal mengunggah ${file.name}.`);
        uploadedImages.push({ url: uploadResult.url, altText, caption: retainedImages.length + uploadedImages.length === 0 ? summaryId : "" });
      }
      const body = {
        kind,
        slug: String(form.get("slug") ?? ""),
        status,
        category: String(form.get("category") ?? ""),
        sortOrder: Number(form.get("sortOrder") ?? 0),
        clientPublicationConsent: consent,
        sourceTranslation: {
          title: titleId,
          summary: summaryId,
          body: bodyId,
          altText,
        },
        englishTranslation: {
          title: currentId?.title === titleId ? currentEnglish?.title ?? "" : "",
          summary: currentId?.summary === summaryId ? currentEnglish?.summary ?? "" : "",
          body: currentId?.body === bodyId ? currentEnglish?.body ?? "" : "",
          altText: currentId?.altText === altText ? currentEnglish?.altText ?? "" : "",
        },
        authorName: String(form.get("authorId") ?? ""),
        images: [...retainedImages, ...uploadedImages].map((image, position) => ({ ...image, caption: position === 0 ? image.caption || summaryId : image.caption })),
      };
      const response = await fetch(editing ? `/api/admin/content/${editing.id}` : "/api/admin/content", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json() as { error?: string; translationFallback?: boolean };
      if (!response.ok) throw new Error(result.error ?? "Konten belum dapat disimpan.");
      const savedMessage = editing ? "Perubahan berhasil disimpan." : "Konten berhasil ditambahkan.";
      setNotice(result.translationFallback
        ? `${savedMessage} Terjemahan English otomatis belum tersedia; teks Indonesia dipakai sebagai fallback.`
        : savedMessage);
      setEditing(undefined);
      setSelectedFiles([]);
      setRemovedImageUrls([]);
      setFormRevision((revision) => revision + 1);
      if (!editing && page !== 1) setPage(1);
      else await loadItems();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Konten belum dapat disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function archiveContent(item: ContentItem) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/content/${item.id}`, { method: "DELETE" });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Konten belum dapat diarsipkan.");
      setNotice("Konten dipindahkan ke arsip.");
      await loadItems();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Konten belum dapat diarsipkan.");
    }
  }

  const title = editing ? getTranslation(editing, "id")?.title ?? editing.slug : "";

  return (
    <section className="admin-cms">
      <div className="admin-cms-heading">
        <div>
          <p className="admin-kicker">PENGELOLAAN KONTEN</p>
          <h2>{sectionTitles[kind]}</h2>
          <p>{kind === "ARTICLE" ? "Tulis artikel dalam Bahasa Indonesia. Ringkasan tampil di daftar artikel; pisahkan isi artikel menjadi paragraf baru." : "Isi satu kali dalam Bahasa Indonesia. Sistem membuat versi English otomatis bila layanan terjemahan tersedia."}</p>
        </div>
        <button type="button" className="admin-cms-refresh" onClick={() => void loadItems()} disabled={loading} aria-label="Muat ulang konten">
          <RefreshCw size={16} /> Muat ulang
        </button>
      </div>

      {(error || notice) && (
        <div className={`admin-cms-message ${error ? "is-error" : "is-success"}`} role="status">
          {error || notice}
          <button type="button" onClick={() => { setError(""); setNotice(""); }} aria-label="Tutup pesan"><X size={15} /></button>
        </div>
      )}

      <form className="admin-cms-form" key={`${editing?.id ?? "new"}-${formRevision}`} onSubmit={saveContent}>
        <div className="admin-cms-form-heading">
          <div><p className="admin-kicker">{editing ? "UBAH ITEM" : "ITEM BARU"}</p><h3>{editing ? title : "Tambahkan konten"}</h3></div>
          {editing && <button type="button" className="admin-cms-cancel" onClick={() => { setEditing(undefined); setSelectedFiles([]); setRemovedImageUrls([]); }}>Batal</button>}
        </div>
        <div className="admin-cms-fields">
          <label>Judul (Bahasa Indonesia)<input name="titleId" required maxLength={180} defaultValue={getTranslation(editing, "id")?.title ?? ""} placeholder="Contoh: Rumah tropis yang nyaman" /></label>
          <label>Slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={120} defaultValue={editing?.slug ?? ""} onBlur={(event) => { if (!event.currentTarget.value) event.currentTarget.value = makeSlug(String(new FormData(event.currentTarget.form ?? undefined).get("titleId") ?? "")); }} placeholder="rumah-tropis-padang" /></label>
          <label>Kategori<input name="category" maxLength={80} defaultValue={editing?.category ?? ""} placeholder="Renovasi rumah · Padang" /></label>
          <label>Ringkasan (Bahasa Indonesia)<input name="summaryId" maxLength={500} defaultValue={getTranslation(editing, "id")?.summary ?? ""} /></label>
          <label className="admin-cms-wide">{kind === "ARTICLE" ? "Isi artikel (Bahasa Indonesia)" : "Deskripsi (Bahasa Indonesia)"}<textarea name="bodyId" maxLength={15000} rows={kind === "ARTICLE" ? 10 : 4} defaultValue={getTranslation(editing, "id")?.body ?? ""} /></label>
          {kind === "TESTIMONIAL" && <>
            <label className="admin-cms-wide">Nama klien<input name="authorId" maxLength={120} defaultValue={getTranslation(editing, "id")?.authorName ?? ""} /></label>
          </>}
          <div className="admin-cms-wide admin-cms-image-field">
            <label htmlFor="content-images">Gambar dari perangkat</label>
            <input id="content-images" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setSelectedFiles(Array.from(event.currentTarget.files ?? []))} />
            <small><ImagePlus size={13} /> Pilih JPG, PNG, atau WebP hingga 8 MB per gambar. Maksimal 20 gambar.</small>
            {((editing?.media ?? []).filter(({ media }) => !removedImageUrls.includes(media.publicUrl)).length > 0 || selectedFiles.length > 0) && <div className="admin-cms-image-preview">
              {(editing?.media ?? []).filter(({ media }) => !removedImageUrls.includes(media.publicUrl)).map(({ media }) => <div className="admin-cms-image-preview-item" key={media.publicUrl}><Image src={media.publicUrl} alt={media.altText ?? "Gambar konten"} width={100} height={82} unoptimized /><button type="button" onClick={() => setRemovedImageUrls((urls) => [...urls, media.publicUrl])} aria-label="Hapus gambar"><X size={14} /></button></div>)}
              {selectedFiles.map((file, index) => <div className="admin-cms-image-preview-item admin-cms-image-file" key={`${file.name}-${file.lastModified}`}><span><ImagePlus size={18} /><small>{file.name}</small></span><button type="button" onClick={() => setSelectedFiles((files) => files.filter((_, fileIndex) => fileIndex !== index))} aria-label={`Hapus ${file.name}`}><X size={14} /></button></div>)}
            </div>}
          </div>
          <label className="admin-cms-wide">Teks alternatif gambar (Bahasa Indonesia)<input name="imageAlt" maxLength={250} defaultValue={editing?.media[0]?.media.altText ?? getTranslation(editing, "id")?.altText ?? ""} /></label>
          <label>Urutan<input name="sortOrder" type="number" min={0} max={100000} defaultValue={editing?.sortOrder ?? 0} /></label>
          <label>Status<select name="status" defaultValue={editing?.status ?? "DRAFT"}><option value="DRAFT">Draft</option><option value="PUBLISHED">Terbitkan</option><option value="ARCHIVED">Arsip</option></select></label>
          {kind === "TESTIMONIAL" && <label className="admin-cms-consent"><input type="checkbox" name="clientPublicationConsent" defaultChecked={editing?.clientPublicationConsent ?? false} />Saya sudah memperoleh izin publikasi testimoni ini.</label>}
        </div>
        <p className={`admin-translation-notice${translationEnabled ? "" : " is-pending"}`}>{translationEnabled ? "Versi English dibuat otomatis saat konten disimpan. Teks klien/nama klien tidak dikirim untuk diterjemahkan." : "Satu input Bahasa Indonesia tetap dapat disimpan. English memakai teks yang sama sampai layanan terjemahan tersedia."}</p>
        <div className="admin-cms-form-actions"><button className="admin-create-button" type="submit" disabled={saving}><Check size={16} />{saving ? "Menyimpan…" : editing ? "Simpan perubahan" : "Simpan konten"}</button></div>
      </form>

      <div className="admin-cms-list">
        <div className="admin-cms-list-heading"><div><p className="admin-kicker">DAFTAR KONTEN</p><h3>{total} item</h3></div><span>Halaman {page}</span></div>
        <form className="admin-cms-toolbar" onSubmit={(event) => { event.preventDefault(); setPage(1); setSearch(searchDraft.trim()); }}>
          <label className="admin-cms-search"><Search size={16} /><span className="sr-only">Cari judul, kategori, atau slug</span><input value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} maxLength={120} placeholder="Cari judul, kategori, atau slug" /></label>
          <label className="admin-cms-status-filter"><span className="sr-only">Filter status</span><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value as typeof statusFilter); setPage(1); }}><option value="">Semua status</option><option value="DRAFT">Draft</option><option value="PUBLISHED">Terbit</option></select></label>
          <button className="admin-cms-refresh" type="submit"><Search size={15} /> Cari</button>
        </form>
        {loading ? <p className="admin-empty-state">Memuat konten…</p> : items.length === 0 ? <p className="admin-empty-state">Belum ada item. Gunakan formulir di atas untuk menambahkan konten pertama.</p> : items.map((item) => {
          const localized = getTranslation(item, locale === "en" ? "en" : "id") ?? getTranslation(item, "id");
          const imageUrl = item.media[0]?.media.publicUrl;
          return (
            <article className="admin-cms-row" key={item.id}>
              {imageUrl ? <span className="admin-cms-thumb" style={{ backgroundImage: `url("${imageUrl}")` }} /> : <span className="admin-cms-thumb is-empty"><ImagePlus size={17} /></span>}
              <div className="admin-cms-row-copy"><strong>{localized?.title ?? item.slug}</strong><small>{item.slug}{item.category ? ` · ${item.category}` : ""}</small></div>
              <span className={`admin-cms-status ${item.status === "PUBLISHED" ? "is-published" : ""}`}>{item.status === "PUBLISHED" ? "Terbit" : "Draft"}</span>
              <button type="button" aria-label={`Ubah ${localized?.title ?? item.slug}`} onClick={() => { setSelectedFiles([]); setRemovedImageUrls([]); setEditing(item); }}><Pencil size={16} /></button>
              <button type="button" aria-label={`Arsipkan ${localized?.title ?? item.slug}`} onClick={() => void archiveContent(item)}><Archive size={16} /></button>
            </article>
          );
        })}
        <div className="admin-cms-pagination"><span>Menampilkan {items.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, total)} dari {total}</span><div><button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1 || loading}><ArrowDown size={14} className="admin-cms-previous" /> Sebelumnya</button><button type="button" onClick={() => setPage((value) => value + 1)} disabled={page * pageSize >= total || loading}>Berikutnya <ArrowDown size={14} className="admin-cms-next" /></button></div></div>
      </div>
    </section>
  );
}

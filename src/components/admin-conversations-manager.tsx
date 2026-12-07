"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";

type Status = "OPEN" | "HANDED_OFF" | "RESOLVED";
type Conversation = { id: string; status: Status; locale: string; channel: string; updatedAt: string; summary: string | null; lead: { name: string } | null; _count: { messages: number } };
type Message = { id: string; sender: string; body: string; createdAt: string };
type Detail = { item: { id: string; status: Status; summary: string | null }; messages: Message[]; nextCursor: string | null };
const labels: Record<Status, string> = { OPEN: "Terbuka", HANDED_OFF: "Dialihkan", RESOLVED: "Selesai" };

export function AdminConversationsManager() {
  const [items, setItems] = useState<Conversation[]>([]);
  const [status, setStatus] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<Detail>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const selectionRequest = useRef(0);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), status });
      if (search) params.set("q", search);
      const response = await fetch(`/api/admin/conversations?${params.toString()}`, { cache: "no-store", signal });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setItems(result.items); setTotal(result.total);
    } catch (cause) {
      if (!signal?.aborted) setError(cause instanceof Error ? cause.message : "Gagal memuat percakapan.");
    } finally { if (!signal?.aborted) setLoading(false); }
  }, [page, status, search]);

  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);
  useEffect(() => () => { selectionRequest.current += 1; }, []);

  async function open(id: string, before?: string) {
    const requestId = ++selectionRequest.current;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/admin/conversations/${encodeURIComponent(id)}${before ? `?before=${encodeURIComponent(before)}` : ""}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (requestId === selectionRequest.current) setSelected(previous => before && previous?.item.id === id ? { ...result, messages: [...result.messages, ...previous.messages] } : result);
    } catch (cause) { if (requestId === selectionRequest.current) setError(cause instanceof Error ? cause.message : "Gagal memuat riwayat."); }
    finally { if (requestId === selectionRequest.current) setBusy(false); }
  }

  async function mutate(method: "PATCH" | "DELETE", nextStatus?: Status) {
    if (!selected) return;
    if (method === "DELETE" && !window.confirm("Hapus percakapan beserta seluruh pesannya? Data kontak calon klien tetap disimpan terpisah.")) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/admin/conversations/${encodeURIComponent(selected.item.id)}`, { method, headers: { "Content-Type": "application/json" }, ...(method === "PATCH" ? { body: JSON.stringify({ status: nextStatus }) } : {}) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (method === "DELETE") setSelected(undefined);
      else setSelected(previous => previous && nextStatus ? { ...previous, item: { ...previous.item, status: nextStatus } } : previous);
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Perubahan gagal disimpan."); }
    finally { setBusy(false); }
  }

  return <section className="admin-cms">
    <div className="admin-cms-heading"><div><p className="admin-kicker">LAYANAN PELANGGAN</p><h2>Percakapan</h2><p>Tinjau riwayat asisten dan tindak lanjut konsultasi.</p></div></div>
    {error && <p className="admin-cms-message is-error" role="alert">{error}</p>}
    <div className="admin-conversation-toolbar"><label>Status <select value={status} disabled={busy} onChange={event => { setStatus(event.target.value); setPage(1); setSelected(undefined); }}><option value="">Semua</option>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button type="button" disabled={busy || loading} onClick={() => { setError(""); void load(); }}>Muat ulang</button></div>
    <form className="admin-cms-toolbar" onSubmit={event => { event.preventDefault(); setPage(1); setSearch(searchDraft.trim()); setSelected(undefined); }}><label className="admin-cms-search"><Search size={16}/><span className="sr-only">Cari percakapan atau nama klien</span><input value={searchDraft} onChange={event => setSearchDraft(event.target.value)} maxLength={120} placeholder="Cari percakapan atau nama klien"/></label><button type="submit" className="admin-cms-refresh"><Search size={15}/> Cari</button></form>
    <div className="admin-conversations-grid">
      <div className="admin-conversation-list" aria-busy={loading}>{loading ? <p>Memuat percakapan…</p> : items.length ? items.map(item => <button type="button" key={item.id} disabled={busy} className={selected?.item.id === item.id ? "is-selected" : ""} onClick={() => void open(item.id)}><strong>{item.lead?.name || "Pengunjung"}</strong><span>{labels[item.status]} · {item.locale.toUpperCase()} · {item._count.messages} pesan</span><small>{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.updatedAt))}</small></button>) : <p>Belum ada percakapan untuk status ini.</p>}
        <div className="admin-cms-pagination"><button type="button" disabled={page === 1 || loading || busy} onClick={() => setPage(value => value - 1)}>Sebelumnya</button><span>{page} · {total} percakapan</span><button type="button" disabled={page * 20 >= total || loading || busy} onClick={() => setPage(value => value + 1)}>Berikutnya</button></div>
      </div>
      <div className="admin-conversation-detail" aria-busy={busy}>{selected ? <><div className="admin-conversation-toolbar"><label>Status <select value={selected.item.status} disabled={busy} onChange={event => void mutate("PATCH", event.target.value as Status)}>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button type="button" disabled={busy} onClick={() => void mutate("DELETE")}>Hapus riwayat</button></div>{selected.item.summary && <p>{selected.item.summary}</p>}{selected.nextCursor && <button type="button" disabled={busy} onClick={() => void open(selected.item.id, selected.nextCursor!)}>Muat pesan sebelumnya</button>}<div className="admin-conversation-messages">{selected.messages.length ? selected.messages.map(message => <article key={message.id}><strong>{message.sender === "user" ? "Pengunjung" : message.sender === "assistant" ? "Asisten" : message.sender}</strong><p>{message.body}</p><small>{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(message.createdAt))}</small></article>) : <p>Belum ada pesan.</p>}</div></> : <p>Pilih percakapan untuk melihat riwayat dan memperbarui tindak lanjut.</p>}</div>
    </div>
  </section>;
}

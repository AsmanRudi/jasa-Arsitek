"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, Mail, MapPin, MessageCircle, Phone, RefreshCw, Search } from "lucide-react";

type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED" | "SPAM";
type Lead = { id: string; name: string; email: string | null; phone: string | null; service: string | null; projectLocation: string | null; budget: string | null; projectDetails: { locale?: string; buildingType?: string | null; buildingStatus?: string | null; floors?: number | null; area?: number | null; documents?: string[]; notes?: string } | null; status: LeadStatus; createdAt: string };
type LeadResponse = { items: Lead[]; total: number; page: number; pageSize: number };

const statusLabels: Record<LeadStatus, string> = { NEW: "Baru", CONTACTED: "Dihubungi", QUALIFIED: "Prospek", CLOSED: "Selesai", SPAM: "Spam" };
const documentLabels: Record<string, string> = { land_ownership: "Bukti kepemilikan tanah", spatial_plan: "KRK / KKPR", environment: "Dokumen lingkungan", architecture: "Gambar arsitektur", structure: "Gambar struktur", mep: "Gambar MEP", existing_pbg: "PBG / IMB atau gambar terbangun" };

export function AdminLeadsManager({ locale }: { locale: string }) {
  const [data, setData] = useState<LeadResponse>();
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const queryRef = useRef({ page, search, statusFilter });
  const requestRef = useRef(0);
  queryRef.current = { page, search, statusFilter };
  const isEnglish = locale === "en";

  const loadLeads = useCallback(async () => {
    const requestId = ++requestRef.current;
    const query = queryRef.current;
    setLoading(true);
    setMessage("");
    try {
      const params = new URLSearchParams({ page: String(query.page), pageSize: "20" });
      if (query.search) params.set("q", query.search);
      if (query.statusFilter) params.set("status", query.statusFilter);
      const response = await fetch(`/api/admin/leads?${params.toString()}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Daftar konsultasi tidak dapat dimuat.");
      if (requestId === requestRef.current) setData(result as LeadResponse);
    } catch (error) {
      if (requestId === requestRef.current) setMessage(error instanceof Error ? error.message : "Daftar konsultasi tidak dapat dimuat.");
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => { void loadLeads(); }, [loadLeads, page, search, statusFilter]);

  async function updateStatus(id: string, status: LeadStatus) {
    setBusyId(id);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Status belum dapat disimpan.");
      await loadLeads();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Status belum dapat disimpan.");
    } finally {
      setBusyId("");
    }
  }

  return <section className="admin-cms admin-leads">
    <div className="admin-cms-heading">
      <div><p className="admin-kicker">{isEnglish ? "CLIENT FOLLOW-UP" : "TINDAK LANJUT KLIEN"}</p><h2>{isEnglish ? "Consultation requests" : "Permintaan konsultasi"}</h2><p>{isEnglish ? "Review new enquiries and keep each follow-up status current." : "Tinjau permintaan masuk dan perbarui status tindak lanjutnya."}</p></div>
      <button type="button" className="admin-cms-refresh" onClick={() => void loadLeads()} disabled={loading}><RefreshCw size={15} /> {isEnglish ? "Refresh" : "Muat ulang"}</button>
    </div>
    {message && <p className="admin-cms-message is-error" role="status">{message}</p>}
    <div className="admin-cms-list">
      <div className="admin-cms-list-heading"><div><p className="admin-kicker">{isEnglish ? "INBOX" : "KOTAK MASUK"}</p><h3>{data?.total ?? 0} {isEnglish ? "requests" : "permintaan"}</h3></div><span>{isEnglish ? `Page ${page}` : `Halaman ${page}`}</span></div>
      <form className="admin-cms-toolbar" onSubmit={(event) => { event.preventDefault(); setPage(1); setSearch(searchDraft.trim()); }}>
        <label className="admin-cms-search"><Search size={16}/><span className="sr-only">{isEnglish ? "Search requests" : "Cari permintaan"}</span><input value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} maxLength={120} placeholder={isEnglish ? "Search name, service, or location" : "Cari nama, layanan, atau lokasi"}/></label>
        <label className="admin-cms-status-filter"><span className="sr-only">{isEnglish ? "Filter status" : "Filter status"}</span><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}><option value="">{isEnglish ? "All statuses" : "Semua status"}</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{isEnglish ? ({ NEW: "New", CONTACTED: "Contacted", QUALIFIED: "Qualified", CLOSED: "Closed", SPAM: "Spam" } as Record<LeadStatus, string>)[value as LeadStatus] : label}</option>)}</select></label>
        <button type="submit" className="admin-cms-refresh"><Search size={15}/>{isEnglish ? "Search" : "Cari"}</button>
      </form>
      {loading ? <p className="admin-empty-state">{isEnglish ? "Loading requests…" : "Memuat permintaan…"}</p> : data?.items.length ? data.items.map((lead) => <article className="admin-lead-row" key={lead.id}>
        <div className="admin-lead-main"><strong>{lead.name}</strong><small>{[lead.service, lead.budget].filter(Boolean).join(" · ") || (isEnglish ? "Consultation request" : "Permintaan konsultasi")}</small><div className="admin-lead-details">
          {lead.email && <a href={`mailto:${lead.email}`}><Mail size={14}/>{lead.email}</a>}
          {lead.phone && <a href={`tel:${lead.phone}`}><Phone size={14}/>{lead.phone}</a>}
          {lead.projectLocation && <span><MapPin size={14}/>{lead.projectLocation}</span>}
        </div></div>
        <time dateTime={lead.createdAt}>{new Intl.DateTimeFormat(isEnglish ? "en-US" : "id-ID", { dateStyle: "medium" }).format(new Date(lead.createdAt))}</time>
        <label className="admin-lead-status"><span className="sr-only">{isEnglish ? `Status for ${lead.name}` : `Status ${lead.name}`}</span><select value={lead.status} disabled={busyId === lead.id} onChange={(event) => void updateStatus(lead.id, event.target.value as LeadStatus)}>{Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{isEnglish ? ({ NEW: "New", CONTACTED: "Contacted", QUALIFIED: "Qualified", CLOSED: "Closed", SPAM: "Spam" } as Record<LeadStatus, string>)[value as LeadStatus] : label}</option>)}</select></label>
        {lead.projectDetails && <details className="admin-lead-project-details"><summary>{isEnglish ? "Project details" : "Rincian proyek"}</summary><dl>
          {lead.projectDetails.buildingType && <div><dt>{isEnglish ? "Building use" : "Fungsi bangunan"}</dt><dd>{({ residential: isEnglish ? "Residential" : "Rumah tinggal", commercial: isEnglish ? "Business / commercial" : "Usaha / komersial", other: isEnglish ? "Other" : "Lainnya" })[lead.projectDetails.buildingType as "residential" | "commercial" | "other"] ?? lead.projectDetails.buildingType}</dd></div>}
          {lead.projectDetails.buildingStatus && <div><dt>{isEnglish ? "Building status" : "Status bangunan"}</dt><dd>{({ planned: isEnglish ? "Planned" : "Masih rencana", under_construction: isEnglish ? "Under construction / renovation" : "Sedang dibangun / direnovasi", completed: isEnglish ? "Completed / in use" : "Sudah selesai / digunakan" })[lead.projectDetails.buildingStatus as "planned" | "under_construction" | "completed"] ?? lead.projectDetails.buildingStatus}</dd></div>}
          {lead.projectDetails.floors && <div><dt>{isEnglish ? "Floors" : "Jumlah lantai"}</dt><dd>{lead.projectDetails.floors}</dd></div>}
          {lead.projectDetails.area && <div><dt>{isEnglish ? "Approx. area" : "Perkiraan luas"}</dt><dd>{lead.projectDetails.area} m²</dd></div>}
          {Boolean(lead.projectDetails.documents?.length) && <div><dt>{isEnglish ? "Available documents" : "Dokumen tersedia"}</dt><dd>{lead.projectDetails.documents?.map((document) => documentLabels[document] ?? document).join(", ")}</dd></div>}
          {lead.projectDetails.notes && <div><dt>{isEnglish ? "Notes" : "Catatan"}</dt><dd>{lead.projectDetails.notes}</dd></div>}
        </dl></details>}
      </article>) : <p className="admin-empty-state"><MessageCircle size={18}/>{isEnglish ? "No consultation requests yet." : "Belum ada permintaan konsultasi."}</p>}
      <div className="admin-cms-pagination"><span>{isEnglish ? `Showing ${data?.items.length ? (page - 1) * 20 + 1 : 0}–${Math.min(page * 20, data?.total ?? 0)} of ${data?.total ?? 0}` : `Menampilkan ${data?.items.length ? (page - 1) * 20 + 1 : 0}–${Math.min(page * 20, data?.total ?? 0)} dari ${data?.total ?? 0}`}</span><div><button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1 || loading}><ArrowDown className="admin-cms-previous" size={14}/>{isEnglish ? "Previous" : "Sebelumnya"}</button><button type="button" onClick={() => setPage((value) => value + 1)} disabled={!data || page * data.pageSize >= data.total || loading}>{isEnglish ? "Next" : "Berikutnya"}<ArrowDown className="admin-cms-next" size={14}/></button></div></div>
    </div>
  </section>;
}

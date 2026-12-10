"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siteImages } from "@/features/public/site-images";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bot,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  FileImage,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import Link from "next/link";
import { AdminContentManager } from "@/components/admin-content-manager";
import { AdminKnowledgeManager } from "@/components/admin-knowledge-manager";
import { AdminLeadsManager } from "@/components/admin-leads-manager";
import { AdminPageContentManager } from "@/components/admin-page-content-manager";
import { AdminConversationsManager } from "@/components/admin-conversations-manager";
import { BrandMark } from "@/components/brand-mark";
import { AdminAccessManager } from "@/components/admin-access-manager";
import { AdminAIIntegrations } from "@/components/admin-ai-integrations";

type DashboardProject = {
  id?: string;
  name: string;
  type: string;
  state: string;
  image: string;
  changedAt: string;
};

type DashboardActivity = { id?: string; title: string; detail: string };
type DashboardLead = { name: string; service: string; location: string; createdAt: string };
type AdminSearchResult = { id: string; title: string; detail: string; module: string };
type SearchItem = {
  id: string; slug?: string; category?: string | null; status?: string; name?: string;
  service?: string | null; projectLocation?: string | null; lead?: { name: string } | null;
  translations?: { locale: string; title?: string; question?: string; summary?: string | null }[];
};

export type AdminDashboardData = {
  renovationCount: number;
  publishedRenovations: number;
  newLeadsCount: number;
  openLeadsCount: number;
  testimonialCount: number;
  pendingTestimonials: number;
  projects: DashboardProject[];
  leads: DashboardLead[];
  activities: DashboardActivity[];
};

type Props = {
  locale: string;
  databaseState: "demo" | "connected" | "unavailable";
  data?: AdminDashboardData;
  configuration?: { whatsapp: boolean; ai: boolean; imageStorage: boolean; translation: boolean };
  permissions?: string[];
  activities?: DashboardActivity[];
};

const demoProjects: DashboardProject[] = [
  { name: "Genery Residence · Tipe 75", type: "Visual fasad hunian", state: "Terbit", image: siteImages.admin.featured, changedAt: "Hari ini" },
  { name: "Kamar tidur modern", type: "Referensi desain interior", state: "Konsep", image: siteImages.admin.interior, changedAt: "2 hari lalu" },
  { name: "Rumah dua lantai · Fasad", type: "Referensi arsitektur", state: "Terbit", image: siteImages.admin.garden, changedAt: "3 hari lalu" },
];

const navigation = [
  { label: "Ringkasan", icon: LayoutDashboard },
  { label: "Portofolio", icon: FolderKanban },
  { label: "Galeri", icon: FileImage },
  { label: "Testimoni", icon: Star },
  { label: "Artikel", icon: FileText },
  { label: "Navigasi", icon: FileText },
  { label: "Konsultasi", icon: MessageCircle },
  { label: "Percakapan", icon: MessageCircle },
  { label: "Akses pengguna", icon: ShieldCheck },
  { label: "AI Assistant", icon: Bot },
];

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AdminDashboardPreview({ locale, databaseState, data, permissions, activities, configuration = { whatsapp: false, ai: false, imageStorage: false, translation: false } }: Props) {
  const [active, setActive] = useState("Ringkasan");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchDialogRef = useRef<HTMLElement>(null);
  const searchReturnFocusRef = useRef<HTMLElement | null>(null);
  const hadSearchOpenRef = useRef(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const hadMenuOpenRef = useRef(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<AdminSearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const can = useCallback((permission: string) => !permissions || permissions.includes(permission), [permissions]);
  const allowedMenu = (label: string) => can(({ Portofolio: "content:manage", Galeri: "content:manage", Testimoni: "content:manage", Artikel: "content:manage", Navigasi: "settings:manage", Konsultasi: "leads:manage", Percakapan: "chat:manage", "AI Assistant": "chat:manage", "Akses pengguna": "users:manage" } as Record<string, string>)[label] || "dashboard:read");
  const projects = data?.projects ?? (databaseState === "demo" ? demoProjects : []);
  const visibleActivities = activities ?? data?.activities ?? [];
  const section = active === "Ringkasan" ? "Ringkasan studio" : active;
  const isEnglish = locale === "en";

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchReturnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setHelpOpen(false);
        setActivityOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!searchOpen) {
      if (hadSearchOpenRef.current) {
        hadSearchOpenRef.current = false;
        if (searchReturnFocusRef.current?.isConnected) searchReturnFocusRef.current.focus();
      }
      return;
    }

    hadSearchOpenRef.current = true;
    const dialog = searchDialogRef.current;
    if (!dialog) return;

    const getFocusableElements = () => Array.from(dialog.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ));
    dialog.querySelector<HTMLInputElement>("input")?.focus();

    const keepFocusInsideDialog = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = getFocusableElements();
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", keepFocusInsideDialog);
    return () => document.removeEventListener("keydown", keepFocusInsideDialog);
  }, [searchOpen]);

  useEffect(() => {
    if (menuOpen) {
      hadMenuOpenRef.current = true;
      return;
    }
    if (hadMenuOpenRef.current) {
      hadMenuOpenRef.current = false;
      if (menuTriggerRef.current?.isConnected) menuTriggerRef.current.focus();
    }
  }, [menuOpen]);

  useEffect(() => {
    const term = searchTerm.trim();
    if (!searchOpen || term.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchLoading(true);
      const params = new URLSearchParams({ q: term, page: "1", pageSize: "5" });
      const tasks: Promise<AdminSearchResult[]>[] = [];
      const getResults = async (url: string, module: string) => {
        try {
          const response = await fetch(url, { cache: "no-store", signal: controller.signal });
          if (!response.ok) return [];
          const payload = await response.json() as { items?: SearchItem[] };
          return (payload.items ?? []).map((item) => {
            const localized = item.translations?.find((translation) => translation.locale === (isEnglish ? "en" : "id")) ?? item.translations?.[0];
            const title = localized?.title ?? localized?.question ?? item.name ?? item.lead?.name ?? item.slug ?? module;
            return { id: item.id, title, detail: [localized?.summary, item.category, item.service, item.projectLocation, item.status].filter(Boolean).join(" · "), module };
          });
        } catch { return []; }
      };
      if (can("content:manage")) {
        for (const [kind, module] of [["RENOVATION", "Portofolio"], ["GALLERY", "Galeri"], ["TESTIMONIAL", "Testimoni"], ["ARTICLE", "Artikel"]]) {
          tasks.push(getResults(`/api/admin/content?${new URLSearchParams({ ...Object.fromEntries(params), kind })}`, module));
        }
      }
      if (can("leads:manage")) tasks.push(getResults(`/api/admin/leads?${params.toString()}`, "Konsultasi"));
      if (can("chat:manage")) {
        tasks.push(getResults(`/api/admin/conversations?${params.toString()}`, "Percakapan"));
        tasks.push(getResults(`/api/admin/knowledge?${params.toString()}`, "AI Assistant"));
      }
      const results = (await Promise.all(tasks)).flat();
      if (!controller.signal.aborted) setSearchResults(results.slice(0, 20));
      setSearchLoading(false);
    }, 220);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [searchOpen, searchTerm, isEnglish, can]);

  const counts = {
    renovation: data?.renovationCount ?? (databaseState === "demo" ? 12 : "—"),
    published: data?.publishedRenovations ?? (databaseState === "demo" ? 8 : "—"),
    newLeads: data?.newLeadsCount ?? (databaseState === "demo" ? 4 : "—"),
    openLeads: data?.openLeadsCount ?? (databaseState === "demo" ? 8 : "—"),
    testimonials: data?.testimonialCount ?? (databaseState === "demo" ? 24 : "—"),
    pendingTestimonials: data?.pendingTestimonials ?? (databaseState === "demo" ? 4 : "—"),
  };

  function showDemoNotice(message: string) {
    setNotice(message);
  }

  function openSearch() {
    searchReturnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSearchOpen(true);
  }

  return (
    <main className="admin-app-shell">
      <aside id="admin-sidebar" className={`admin-sidebar ${menuOpen ? "is-open" : ""}`}>
        <Link className="admin-brand admin-brand-inverse" href={`/${locale}`}>
          <BrandMark className="brand-mark--admin"/>
          <span className="admin-brand-name">RUANG ARSITEK<small>STUDIO CONSOLE</small></span>
        </Link>
        <div className="admin-workspace">
          <span className="admin-workspace-mark">RR</span>
          <span><strong>Ruang Arsitek Studio</strong><small>Workspace utama</small></span>
          <ChevronDown size={15} />
        </div>

        <p className="admin-nav-caption">WORKSPACE</p>
        <nav aria-label="Menu admin">
          {navigation.filter(({ label }) => allowedMenu(label)).map(({ label, icon: Icon }) => {
            const badge = label === "Portofolio"
              ? databaseState === "connected" ? data?.renovationCount : databaseState === "demo" ? 12 : undefined
              : label === "Konsultasi"
                ? databaseState === "connected" ? data?.newLeadsCount : databaseState === "demo" ? 4 : undefined
                : undefined;

            return (
              <button
                className={`admin-nav-item ${active === label ? "is-active" : ""}`}
                key={label}
                onClick={() => {
                  setActive(label);
                  setMenuOpen(false);
                }}
              >
                <Icon size={17} />
                <span>{label}</span>
                {badge !== undefined && <small>{badge}</small>}
              </button>
            );
          })}
        </nav>

        <p className="admin-nav-caption admin-nav-caption-lower">PREFERENSI</p>
        <button className={`admin-nav-item ${active === "Pengaturan" ? "is-active" : ""}`} onClick={() => setActive("Pengaturan")}>
          <Settings2 size={17} /><span>Pengaturan</span>
        </button>
        <button className="admin-nav-item" onClick={() => setHelpOpen((open) => !open)}>
          <CircleHelp size={17} /><span>Pusat bantuan</span>
        </button>

        <div className="admin-sidebar-bottom">
          <div className="admin-security">
            <ShieldCheck size={17} />
            <span><strong>Ruang kerja aman</strong><small>Akses Super Admin</small></span>
          </div>
          <div className="admin-account">
            <span className="admin-avatar">RA</span>
            <span><strong>Super Admin</strong><small>Ruang Arsitek</small></span>
            <button
              onClick={async () => {
                await fetch("/api/admin/session", { method: "DELETE" });
                window.location.assign(`/${locale}/admin/login`);
              }}
              aria-label="Keluar"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {menuOpen && <button className="admin-scrim" aria-label="Tutup menu" onClick={() => setMenuOpen(false)} />}

      <section className="admin-main">
        <header className="admin-topbar">
          <button ref={menuTriggerRef} className="admin-mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? (isEnglish ? "Close menu" : "Tutup menu") : (isEnglish ? "Open menu" : "Buka menu")} aria-expanded={menuOpen} aria-controls="admin-sidebar">
            {menuOpen ? <X /> : <LayoutDashboard />}
          </button>
          <div className="admin-breadcrumb">Studio <ChevronRight size={14} /><span>{section}</span></div>
          <div className="admin-topbar-actions">
            <button className="admin-search-button" onClick={openSearch} aria-label={isEnglish ? "Search studio records" : "Cari data studio"}>
              <Search size={17} /><span>Cari apa saja</span><kbd>⌘ K</kbd>
            </button>
            <button className="admin-bell" aria-label={isEnglish ? "Recent activity" : "Aktivitas terbaru"} aria-expanded={activityOpen} onClick={() => setActivityOpen((open) => !open)}>
              <Bell size={17} /><i />
            </button>
            <span className="admin-top-avatar">RA</span>
          </div>
        </header>

        {activityOpen && <aside className="admin-activity-popover" role="dialog" aria-label={isEnglish ? "Recent activity" : "Aktivitas terbaru"}><div><strong>{isEnglish ? "Recent activity" : "Aktivitas terbaru"}</strong><button type="button" onClick={() => setActivityOpen(false)} aria-label={isEnglish ? "Close" : "Tutup"}><X size={15}/></button></div>{visibleActivities.length ? visibleActivities.slice(0, 6).map((activity, index) => <p key={`${activity.title}-${index}`}><b>{activity.title}</b><span>{activity.detail}</span></p>) : <p className="admin-activity-empty">{isEnglish ? "No recent activity has been recorded." : "Belum ada aktivitas terbaru yang tercatat."}</p>}</aside>}
        {helpOpen && <aside className="admin-help-popover" role="dialog" aria-label={isEnglish ? "Dashboard guide" : "Panduan dashboard"}><div><strong>{isEnglish ? "Dashboard guide" : "Panduan dashboard"}</strong><button type="button" onClick={() => setHelpOpen(false)} aria-label={isEnglish ? "Close" : "Tutup"}><X size={15}/></button></div><p>{isEnglish ? "Choose a section from the left menu. Drafts stay private; published content appears on the matching public page. Use search to find saved records." : "Pilih bagian dari menu kiri. Draft hanya terlihat di admin; konten terbit tampil di halaman publik terkait. Gunakan pencarian untuk menemukan data yang tersimpan."}</p><button type="button" onClick={() => { setHelpOpen(false); setActive("Portofolio"); }}>{isEnglish ? "Open content management" : "Buka pengelolaan konten"}<ArrowRight size={15}/></button></aside>}

        <div className="admin-content">
          <div className="admin-welcome">
            <div>
              <p className="admin-kicker">RUANG ARSITEK <span>·</span> SELAMAT DATANG</p>
              <h1>{active === "Ringkasan" ? "Ruang untuk ide-ide besar." : section}</h1>
              <p>{isEnglish ? "A clear view of your studio activity." : "Berikut gambaran aktivitas Ruang Arsitek hari ini."}</p>
            </div>
            <button className="admin-create-button" disabled={!can("content:manage")} onClick={() => setActive("Portofolio")}>
              <Plus size={17} /> Buat konten
            </button>
          </div>

          <div className={`admin-demo-banner ${databaseState === "connected" ? "is-connected" : ""}`}>
            <span><Activity size={17} /></span>
            <p>
              <strong>
                {databaseState === "connected" ? "Dashboard terhubung ke PostgreSQL" : databaseState === "unavailable" ? "Database belum dapat dibaca" : "Mode pratinjau dashboard"}
              </strong>
              <br />
              {databaseState === "connected"
                ? "Statistik dan daftar portofolio ditampilkan dari database."
                : databaseState === "unavailable"
                  ? "Periksa DATABASE_URL dan status migrasi database lokal."
                  : "Angka dan proyek yang ditampilkan merupakan contoh."}
            </p>
            <button onClick={() => showDemoNotice("Data privat hanya ditampilkan pada dashboard admin yang sudah login.")} aria-label="Info dashboard">
              <CircleHelp size={17} />
            </button>
          </div>

          {active === "Portofolio" && <AdminContentManager kind="RENOVATION" locale={locale} translationEnabled={configuration.translation} />}
          {active === "Galeri" && <AdminContentManager kind="GALLERY" locale={locale} translationEnabled={configuration.translation} />}
          {active === "Testimoni" && <AdminContentManager kind="TESTIMONIAL" locale={locale} translationEnabled={configuration.translation} />}
          {active === "Artikel" && <AdminContentManager kind="ARTICLE" locale={locale} translationEnabled={configuration.translation} />}
          {active === "Navigasi" && <AdminPageContentManager />}
          {active === "Konsultasi" && <AdminLeadsManager locale={locale} />}
          {active === "Percakapan" && <AdminConversationsManager />}
          {active === "Akses pengguna" && <AdminAccessManager locale={locale} />}
          {active === "AI Assistant" && <AdminKnowledgeManager locale={locale} translationEnabled={configuration.translation} />}
          {active === "Pengaturan" && <section className="admin-cms admin-settings">
            <div className="admin-cms-heading"><div><p className="admin-kicker">PREFERENSI STUDIO</p><h2>Pengaturan layanan</h2><p>Pantau sambungan yang diperlukan untuk menerima konsultasi, mengelola media, dan menjalankan asisten AI.</p></div></div>
            <div className="admin-settings-grid">
              <article><span className={databaseState === "connected" ? "is-ready" : "is-pending"}><Activity size={17}/></span><div><strong>PostgreSQL</strong><p>{databaseState === "connected" ? "Tersambung dan dashboard membaca data langsung." : databaseState === "unavailable" ? "Konfigurasi tersedia, tetapi koneksi database gagal." : "Belum dikonfigurasi; dashboard memakai mode pratinjau."}</p></div><b>{databaseState === "connected" ? "Aktif" : "Perlu konfigurasi"}</b></article>
              <article><span className={configuration.whatsapp ? "is-ready" : "is-pending"}><MessageCircle size={17}/></span><div><strong>WhatsApp</strong><p>{configuration.whatsapp ? "Nomor tujuan sudah disetel pada environment situs." : "Tambahkan NEXT_PUBLIC_WHATSAPP_NUMBER pada environment lokal/hosting."}</p></div><b>{configuration.whatsapp ? "Aktif" : "Perlu konfigurasi"}</b></article>
              <article><span className={configuration.imageStorage ? "is-ready" : "is-pending"}><FileImage size={17}/></span><div><strong>Penyimpanan gambar</strong><p>{configuration.imageStorage ? "Object storage tersedia untuk media baru." : "Pemilih berkas tersedia; unggahan tersimpan lokal selama pengembangan. Atur object storage sebelum production."}</p></div><b>{configuration.imageStorage ? "Aktif" : "Lokal"}</b></article>
              <article><span className={configuration.ai ? "is-ready" : "is-pending"}><Bot size={17}/></span><div><strong>Provider AI</strong><p>{configuration.ai ? "Kredensial provider tersedia di environment server." : "Knowledge base dapat dikelola; balasan chatbot menunggu provider dan API key."}</p></div><b>{configuration.ai ? "Aktif" : "Belum aktif"}</b></article>
            </div>
            {!permissions && <AdminAIIntegrations />}
          </section>}

          {active === "Ringkasan" && permissions && <section className="admin-cms"><div className="admin-cms-heading"><div><h2>Selamat bekerja</h2><p>Pilih modul pada navigasi sesuai akses akun Anda.</p></div></div></section>}
          {active === "Ringkasan" && !permissions && <>
          <div className="admin-stat-grid">
            <article className="admin-stat-card">
              <div><span>Portofolio aktif</span><FolderKanban size={17} /></div>
              <strong>{counts.renovation}</strong>
              <small><ArrowUpRight size={13} /> {counts.published} diterbitkan</small>
              <div className="admin-sparkline"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
            <article className="admin-stat-card">
              <div><span>Permintaan konsultasi</span><MessageCircle size={17} /></div>
              <strong>{counts.openLeads}</strong>
              <small><ArrowUpRight size={13} /> {counts.newLeads} perlu ditindaklanjuti</small>
              <div className="admin-sparkline sparkline-gold"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
            <article className="admin-stat-card">
              <div><span>Testimoni diterbitkan</span><Star size={17} /></div>
              <strong>{counts.testimonials}</strong>
              <small><ArrowUpRight size={13} /> {counts.pendingTestimonials} masih draft</small>
              <div className="admin-sparkline sparkline-sage"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
          </div>

          <section className="admin-project-panel">
            <div className="admin-panel-heading">
              <div><p className="admin-kicker">KURASI KARYA</p><h2>Portofolio terbaru</h2></div>
              <button onClick={() => setActive("Portofolio")}>Lihat semua <ArrowUpRight size={15} /></button>
            </div>
            <div className="admin-project-table">
              <div className="admin-table-head"><span>PROYEK</span><span>KATEGORI & LOKASI</span><span>STATUS</span><span>DIUBAH</span><span /></div>
              {projects.length ? projects.map((project, index) => (
                <article key={project.id ?? project.name} className="admin-project-row">
                  <div className="admin-project-title">
                    <span className="admin-project-thumb" style={{ backgroundImage: `url("${project.image}")` }} />
                    <span><strong>{project.name}</strong><small>RR-{String(index + 1).padStart(3, "0")} · ID / EN</small></span>
                  </div>
                  <span className="admin-project-meta">{project.type}</span>
                  <span><i className={`admin-status-dot ${project.state === "Terbit" ? "published" : "draft"}`} />{project.state}</span>
                  <span className="admin-project-meta">{project.changedAt}</span>
                  <button className="admin-more-button" aria-label={`Kelola ${project.name}`} onClick={() => setActive("Portofolio")}>
                    <MoreHorizontal size={18} />
                  </button>
                </article>
              )) : (
                <p className="admin-empty-state">{databaseState === "connected" ? "Belum ada portofolio. Tambahkan karya pertama melalui modul Portofolio." : "Portofolio tidak dapat dimuat."}</p>
              )}
            </div>
            <div className="admin-panel-footer">
              <span>{databaseState === "connected" ? `Menampilkan ${projects.length} portofolio terbaru` : "Pratinjau terbatas pada tiga item"}</span>
              <div><button aria-label="Halaman sebelumnya" disabled><ChevronLeft size={16} /></button><button aria-label="Halaman selanjutnya" disabled><ChevronRight size={16} /></button></div>
            </div>
          </section>

          <section className="admin-bottom-grid">
            <article className="admin-activity-panel">
              <div className="admin-panel-heading"><div><p className="admin-kicker">AKTIVITAS TERKINI</p><h2>Yang sedang bergerak</h2></div></div>
              {databaseState === "demo" ? (
                <div className="admin-activity-row"><span className="activity-bubble activity-sage"><ArrowDownRight size={15} /></span><p>Aktivitas admin akan tercatat di sini.</p></div>
              ) : visibleActivities.length ? visibleActivities.map((activity, index) => (
                <div className="admin-activity-row" key={activity.id ?? `${activity.title}-${activity.detail}-${index}`}>
                  <span className="activity-bubble activity-green"><Check size={15} /></span>
                  <p><strong>{activity.title}</strong><br />{activity.detail}</p>
                </div>
              )) : <p className="admin-empty-state">Belum ada aktivitas yang tercatat.</p>}
            </article>

            <article className="admin-inbox-panel">
              <div className="admin-panel-heading"><div><p className="admin-kicker">PERLU PERHATIAN</p><h2>Inbox konsultasi</h2></div><span className="admin-inbox-count">{counts.newLeads} BARU</span></div>
              {databaseState === "demo" ? (
                <p className="admin-empty-state">Permintaan klien akan muncul setelah database tersambung.</p>
              ) : data?.leads.length ? data.leads.slice(0, 2).map((lead) => (
                <div className="admin-inbox-entry" key={`${lead.name}-${lead.createdAt}`}>
                  <span className="admin-client-avatar">{getInitials(lead.name)}</span>
                  <span><strong>{lead.name}</strong><small>{[lead.service, lead.location].filter(Boolean).join(" · ")}</small></span>
                  <time>{lead.createdAt}</time>
                </div>
              )) : <p className="admin-empty-state">Belum ada permintaan konsultasi.</p>}
              <button className="admin-inbox-link" onClick={() => setActive("Konsultasi")}>Buka semua konsultasi <ArrowRight size={15} /></button>
            </article>
          </section>
          </>}

          <footer className="admin-footer"><span>© 2026 Ruang Arsitek · Studio Console</span><span>{databaseState === "connected" ? "DATABASE LIVE" : "UI PREVIEW"}<i /></span></footer>
          {notice && <div className="admin-toast" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Tutup"><X size={15} /></button></div>}
          {searchOpen && <div className="admin-search-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setSearchOpen(false); }}><section ref={searchDialogRef} className="admin-search-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-search-title" tabIndex={-1}><div className="admin-search-input"><Search size={19}/><span id="admin-search-title" className="sr-only">{isEnglish ? "Search studio records" : "Cari data studio"}</span><input aria-labelledby="admin-search-title" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder={isEnglish ? "Search content, consultations, or conversations" : "Cari konten, konsultasi, atau percakapan"}/><button type="button" onClick={() => setSearchOpen(false)} aria-label={isEnglish ? "Close search" : "Tutup pencarian"}><X size={17}/></button></div><div className="admin-search-results" aria-live="polite">{searchTerm.trim().length < 2 ? <p>{isEnglish ? "Type at least two characters." : "Ketik minimal dua karakter."}</p> : searchLoading ? <p>{isEnglish ? "Searching…" : "Mencari…"}</p> : searchResults.length ? searchResults.map((result) => <button type="button" key={`${result.module}-${result.id}`} onClick={() => { setActive(result.module); setSearchOpen(false); }}><span><strong>{result.title}</strong><small>{result.detail || result.module}</small></span><em>{result.module}</em></button>) : <p>{isEnglish ? "No matching records found in the sections available to your account." : "Tidak ditemukan data yang cocok pada bagian yang diizinkan untuk akun Anda."}</p>}</div></section></div>}
        </div>
      </section>
    </main>
  );
}

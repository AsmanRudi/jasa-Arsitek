"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Check, CircleAlert, LoaderCircle, RefreshCw, Save, ShieldCheck, Wifi } from "lucide-react";

type Provider = { id: string; label: string; enabled: boolean; model: string; hasKey: boolean; usesEnvironment: boolean; environmentVariable: string; inputCostPerMillion: number | null; outputCostPerMillion: number | null };
type Route = { service: string; primaryProvider: string; fallbackProvider: string | null };
type Usage = { id: string; service: string; provider: string; model: string; inputTokens: number; outputTokens: number; estimatedCostUsd: number | null; durationMs: number; succeeded: boolean; createdAt: string };
type Data = { providers: Provider[]; routes: Route[]; usage: Usage[] };
type Feedback = { kind: "success" | "error"; text: string } | null;

const providersDefault = [
  { id: "gemini", label: "Gemini" }, { id: "openai", label: "OpenAI" }, { id: "claude", label: "Claude" },
  { id: "deepseek", label: "DeepSeek" }, { id: "groq", label: "Groq" }, { id: "openrouter", label: "OpenRouter" },
  { id: "xai", label: "xAI" }, { id: "mistral", label: "Mistral" }, { id: "vercel-gateway", label: "Vercel AI Gateway" },
];

export function AdminAIIntegrations() {
  const [data, setData] = useState<Data | null>(null);
  const [selectedId, setSelectedId] = useState("gemini");
  const [model, setModel] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [primary, setPrimary] = useState<Record<string, string>>({ chatbot: "", translation: "" });
  const [fallback, setFallback] = useState<Record<string, string>>({ chatbot: "", translation: "" });
  const [currentPassword, setCurrentPassword] = useState("");
  const [busy, setBusy] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/integrations/ai", { cache: "no-store" });
      const result = await response.json() as Data & { error?: string };
      if (!response.ok) throw new Error(result.error || "Pengaturan integrasi AI tidak dapat dimuat.");
      setFeedback(null);
      setData(result);
      setPrimary({ chatbot: result.routes.find((route) => route.service === "chatbot")?.primaryProvider ?? "", translation: result.routes.find((route) => route.service === "translation")?.primaryProvider ?? "" });
      setFallback({ chatbot: result.routes.find((route) => route.service === "chatbot")?.fallbackProvider ?? "", translation: result.routes.find((route) => route.service === "translation")?.fallbackProvider ?? "" });
    } catch (error) {
      setFeedback({ kind: "error", text: error instanceof Error ? error.message : "Pengaturan integrasi AI tidak dapat dimuat." });
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const selected = data?.providers.find((provider) => provider.id === selectedId);
  useEffect(() => {
    if (!selected) return;
    setModel(selected.model);
    setEnabled(selected.enabled);
  }, [selected]);

  const readyProviders = useMemo(() => (data?.providers ?? []).filter((provider) => provider.enabled && provider.hasKey && Boolean(provider.model)), [data]);

  async function submit(action: string, values: Record<string, unknown>, key = action) {
    if (!currentPassword) {
      setFeedback({ kind: "error", text: "Masukkan kata sandi admin saat ini untuk autentikasi ulang." });
      return false;
    }
    setBusy(key);
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/integrations/ai", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, currentPassword, ...values }),
      });
      const result = await response.json() as { ok?: boolean; error?: string; provider?: string; model?: string; durationMs?: number; inputTokens?: number; outputTokens?: number; estimatedCostUsd?: number | null };
      if (!response.ok) throw new Error(result.error || "Tindakan integrasi tidak berhasil.");
      setCurrentPassword("");
      if (action === "test-connection") {
        const cost = result.estimatedCostUsd === null || result.estimatedCostUsd === undefined ? "Biaya belum dihitung; lengkapi tarif model." : `Estimasi $${result.estimatedCostUsd.toFixed(6)} USD`;
        await refresh();
        setFeedback({ kind: "success", text: `Koneksi ${result.provider} berhasil (${result.durationMs} ms, ${result.inputTokens}+${result.outputTokens} token). ${cost}` });
      } else {
        setFeedback({ kind: "success", text: action === "save-route" ? "Provider utama dan cadangan berhasil disimpan." : "Pengaturan provider berhasil disimpan." });
        await refresh();
      }
      return true;
    } catch (error) {
      setCurrentPassword("");
      if (action === "test-connection") await refresh();
      setFeedback({ kind: "error", text: error instanceof Error ? error.message : "Tindakan integrasi tidak berhasil." });
      return false;
    } finally { setBusy(""); }
  }

  function saveProvider() {
    return submit("save-provider", {
      provider: selectedId, model, enabled,
    }, "save-provider");
  }

  async function saveRoute(service: "chatbot" | "translation") {
    await submit("save-route", { service, primaryProvider: primary[service], fallbackProvider: fallback[service] }, `route-${service}`);
  }

  if (loading && !data) return <section className="admin-ai-integration" aria-busy="true"><p><LoaderCircle size={17} className="admin-ai-spin"/> Memuat konfigurasi AI…</p></section>;

  return <section className="admin-ai-integration" aria-labelledby="admin-ai-title">
    <div className="admin-ai-heading">
      <div><p className="admin-kicker">PENGATURAN · PROVIDER TERHUBUNG LANGSUNG</p><h3 id="admin-ai-title">Integrasi AI</h3><p>Kelola model dan rute chatbot/terjemahan. API key dikelola sebagai secret pada environment server.</p></div>
      <button type="button" className="admin-cms-refresh" onClick={() => void refresh()} disabled={loading}><RefreshCw size={16}/> Muat ulang</button>
    </div>

    <div className="admin-ai-security-note"><ShieldCheck size={19}/><span><strong>API key dikelola di environment VPS/hosting</strong><small>Tambahkan key provider sebagai secret server. Dashboard tidak mengunggah atau menyimpan API key. Nama variabel untuk provider terpilih ditampilkan di bawah.</small></span></div>

    <div className="admin-ai-provider-layout">
      <nav className="admin-ai-provider-list" aria-label="Pilih provider AI">
        {(data?.providers ?? providersDefault.map((item) => ({ ...item, enabled: false, model: "", hasKey: false, usesEnvironment: false, environmentVariable: "", inputCostPerMillion: null, outputCostPerMillion: null }))).map((provider) => {
          const tested = data?.usage.find((entry) => entry.provider === provider.id && entry.service === "connection-test");
          const status = tested ? tested.succeeded ? "Teruji" : "Gagal" : provider.hasKey ? "Siap diuji" : "Belum diatur";
          return <button type="button" key={provider.id} className={selectedId === provider.id ? "is-selected" : ""} aria-current={selectedId === provider.id ? "true" : undefined} onClick={() => { setSelectedId(provider.id); setFeedback(null); }}>
            <span><strong>{provider.label}</strong><small>{provider.model || "Model belum dipilih"}</small></span>
            <em className={tested?.succeeded ? "is-ok" : tested && !tested.succeeded ? "is-error" : ""}>{status}</em>
          </button>;
        })}
      </nav>

      <div className="admin-ai-provider-form">
        <div className="admin-ai-form-title"><div><p className="admin-kicker">MODEL & STATUS PROVIDER</p><h4>{selected?.label ?? "Provider AI"}</h4></div><label className="admin-ai-toggle"><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)}/><span>Aktifkan</span></label></div>
        <div className="admin-ai-fields">
          <div className="admin-ai-wide admin-ai-env-note"><strong>API key: {selected?.hasKey ? "sudah terpasang di server" : "belum terpasang"}</strong><code>{selected?.environmentVariable ?? "API key variable"}</code><small>Isi variabel ini pada pengaturan Environment Variables VPS/hosting, lalu restart aplikasi. Jangan tempelkan key di dashboard atau chat.</small></div>
          <label className="admin-ai-wide">Model ID<input value={model} onChange={(event) => setModel(event.target.value)} maxLength={160} autoComplete="off" placeholder={selectedId === "vercel-gateway" ? "contoh: google/gemini-…" : "Masukkan model ID dari provider"}/><small>Model ID mengikuti katalog provider. Uji koneksi untuk memastikan model tersedia pada akun Anda.</small></label>
        </div>

        <label className="admin-ai-reauth">Kata sandi Super Admin saat ini<input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" maxLength={128} placeholder="Masukkan untuk mengesahkan tindakan"/><small>Diperlukan saat menyimpan model, menguji koneksi, atau mengubah rute.</small></label>
        <div className="admin-ai-actions">
          <button type="button" className="admin-create-button" onClick={() => void saveProvider()} disabled={Boolean(busy)}><Save size={16}/>{busy === "save-provider" ? "Menyimpan…" : "Simpan model"}</button>
          <button type="button" className="admin-cms-refresh" onClick={() => void submit("test-connection", { provider: selectedId, model }, "test-connection")} disabled={Boolean(busy) || !selected?.hasKey || !model}><Wifi size={16}/>{busy === "test-connection" ? "Menguji…" : "Uji koneksi"}</button>
        </div>
      </div>
    </div>

    <div className="admin-ai-routing">
      <div className="admin-ai-section-title"><div><p className="admin-kicker">PENGATURAN RUTE</p><h4>Provider utama dan cadangan</h4><p>Jika provider utama gagal, sistem mencoba cadangan satu kali per upaya. Jawaban tetap memakai knowledge base.</p></div><Activity size={19}/></div>
      {(["chatbot", "translation"] as const).map((service) => <div className="admin-ai-route-row" key={service}>
        <strong>{service === "chatbot" ? "Chatbot" : "Terjemahan CMS"}</strong>
        <label>Utama<select value={primary[service]} onChange={(event) => setPrimary((value) => ({ ...value, [service]: event.target.value }))}><option value="">Pilih provider siap</option>{readyProviders.map((provider) => <option key={provider.id} value={provider.id}>{provider.label} · {provider.model}</option>)}</select></label>
        <label>Cadangan<select value={fallback[service]} onChange={(event) => setFallback((value) => ({ ...value, [service]: event.target.value }))}><option value="">Tanpa cadangan</option>{readyProviders.filter((provider) => provider.id !== primary[service]).map((provider) => <option key={provider.id} value={provider.id}>{provider.label} · {provider.model}</option>)}</select></label>
        <button type="button" className="admin-create-button" onClick={() => void saveRoute(service)} disabled={Boolean(busy) || !primary[service]}>{busy === `route-${service}` ? "Menyimpan…" : "Simpan rute"}</button>
      </div>)}
    </div>

    <div className="admin-ai-usage">
      <div className="admin-ai-section-title"><div><p className="admin-kicker">PENGGUNAAN</p><h4>Aktivitas terbaru</h4><p>Catatan hanya berisi provider, model, token, durasi, dan estimasi; isi prompt dan data pelanggan tidak dicatat.</p></div></div>
      {data?.usage.length ? <div className="admin-ai-usage-list">{data.usage.map((entry) => <article key={entry.id}><span className={entry.succeeded ? "is-ok" : "is-error"}>{entry.succeeded ? <Check size={16}/> : <CircleAlert size={16}/>}</span><strong>{entry.provider} · {entry.service}</strong><small>{entry.model} · {entry.inputTokens + entry.outputTokens} token · {entry.durationMs} ms</small><b>{entry.estimatedCostUsd === null ? "Tarif belum diatur" : `$${entry.estimatedCostUsd.toFixed(6)}`}</b></article>)}</div> : <p className="admin-ai-empty">Belum ada aktivitas provider tercatat.</p>}
    </div>

    {feedback && <p className={`admin-ai-feedback ${feedback.kind}`} role="status" aria-live="polite">{feedback.kind === "success" ? <Check size={16}/> : <CircleAlert size={16}/>} {feedback.text}</p>}
  </section>;
}

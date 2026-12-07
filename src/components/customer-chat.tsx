"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, X } from "lucide-react";
import "./customer-chat.css";

type Message = { sender: "user" | "assistant"; body: string };
export function CustomerChat({ locale, whatsappHref }: { locale: "id" | "en"; whatsappHref: string }) {
  const id = locale === "id";
  const [open, setOpen] = useState(false);
  const [available, setAvailable] = useState<boolean>();
  const [consent, setConsent] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadSaved, setLeadSaved] = useState(false);
  const [preview, setPreview] = useState<string>();
  const launcher = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const history = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    closeButton.current?.focus();
    fetch("/api/chat", { cache: "no-store", signal: controller.signal }).then(response => response.json()).then(result => setAvailable(Boolean(result.available))).catch(() => { if (!controller.signal.aborted) setAvailable(false); });
    return () => controller.abort();
  }, [open]);
  useEffect(() => { history.current?.scrollTo({ top: history.current.scrollHeight }); }, [messages]);

  function close() { setOpen(false); launcher.current?.focus(); }
  async function request(payload: Record<string, unknown>) {
    const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ locale, ...payload }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || (id ? "Permintaan gagal." : "Request failed."));
    return result;
  }
  async function send() {
    const text = message.trim();
    if (!text || busy || !consent) return;
    setBusy(true); setNotice("");
    try {
      const result = await request({ action: "message", message: text, consent });
      setMessages(previous => [...previous, { sender: "user", body: text }, { sender: "assistant", body: result.answer }]);
      setMessage("");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Chat unavailable"); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm(id ? "Hapus riwayat chat pada website? Data kontak yang sudah dikirim tetap tersimpan untuk tindak lanjut." : "Delete website chat history? Contact details already submitted remain stored for follow-up.")) return;
    setBusy(true); setNotice("");
    try { await request({ action: "delete" }); setMessages([]); setConsent(false); setPreview(undefined); setLeadSaved(false); setLeadOpen(false); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Deletion failed"); }
    finally { setBusy(false); }
  }
  function previewHandoff() {
    const text = messages.filter(item => item.sender === "user").slice(-3).map(item => item.body).join("\n");
    setPreview((id ? "Halo Ruang Arsitek, saya ingin berkonsultasi.\n" : "Hello Ruang Arsitek, I would like a consultation.\n") + text);
  }
  const href = new URL(whatsappHref);
  if (preview) href.searchParams.set("text", preview);

  return <>
    <button ref={launcher} className="customer-chat-launcher" type="button" aria-expanded={open} aria-controls="customer-chat-panel" onClick={() => setOpen(value => !value)}><Bot size={19}/><span>{id ? "Tanya asisten" : "Ask assistant"}</span></button>
    {open && <section id="customer-chat-panel" role="dialog" aria-modal="false" aria-labelledby="customer-chat-title" className="customer-chat-panel" onKeyDown={event => { if (event.key === "Escape") close(); }}>
      <header><div><strong id="customer-chat-title">{id ? "Asisten Ruang Arsitek" : "Ruang Arsitek assistant"}</strong><small>{id ? "Informasi dari sumber studio" : "Information from studio sources"}</small></div><button type="button" ref={closeButton} onClick={close} aria-label={id ? "Tutup asisten" : "Close assistant"}><X size={20}/></button></header>
      <div className="customer-chat-body">
        <p>{id ? "Ceritakan kebutuhan ruang Anda. Jangan sertakan data sensitif dalam pesan." : "Tell us about your space. Please avoid sharing sensitive personal data."}</p>
        {available === undefined ? <p role="status">{id ? "Memeriksa layanan…" : "Checking service…"}</p> : !available ? <p role="status">{id ? "Asisten belum aktif. Tim kami siap membantu melalui WhatsApp." : "The assistant is not active yet. Our team can help on WhatsApp."}</p> : <>
          <label className="customer-chat-consent"><input type="checkbox" checked={consent} disabled={busy || messages.length > 0} onChange={event => setConsent(event.target.checked)}/><span>{id ? "Saya setuju chat disimpan untuk layanan pelanggan dan dikirim ke penyedia AI untuk pemilihan informasi. " : "I agree to chat storage for customer support and processing by the AI provider to select information. "}<a href={`/${locale}/privacy`} target="_blank" rel="noopener noreferrer">{id ? "Privasi" : "Privacy"}</a></span></label>
          <div ref={history} className="customer-chat-history" role="log" aria-live="polite" aria-relevant="additions">{messages.map((item, index) => <article key={index} className={item.sender}><strong>{item.sender === "user" ? (id ? "Anda" : "You") : (id ? "Asisten" : "Assistant")}</strong><p>{item.body}</p></article>)}</div>
          <form className="customer-chat-compose" onSubmit={event => { event.preventDefault(); void send(); }}><label className="sr-only" htmlFor="customer-chat-input">{id ? "Pesan" : "Message"}</label><textarea id="customer-chat-input" maxLength={1200} value={message} disabled={busy || !consent} placeholder={id ? "Tanyakan layanan atau kebutuhan renovasi…" : "Ask about services or your renovation…"} onChange={event => setMessage(event.target.value)} required/><button type="submit" disabled={busy || !consent || !message.trim()} aria-label={id ? "Kirim pesan" : "Send message"}><Send size={18}/></button></form>
          {busy && <p role="status">{id ? "Memproses…" : "Processing…"}</p>}
          {messages.length > 0 && <div className="customer-chat-tools"><button type="button" disabled={busy} onClick={() => setLeadOpen(value => !value)}>{id ? "Minta dihubungi" : "Request a follow-up"}</button><button type="button" disabled={busy} onClick={() => void remove()}>{id ? "Hapus chat" : "Delete chat"}</button></div>}
          {leadOpen && !leadSaved && <form className="customer-chat-lead" onSubmit={async event => {
            event.preventDefault(); const data = new FormData(event.currentTarget); setBusy(true); setNotice("");
            try { await request({ action: "lead", name: data.get("name"), phone: data.get("phone"), location: data.get("location"), consent: data.get("consent") === "on" }); setLeadSaved(true); }
            catch (error) { setNotice(error instanceof Error ? error.message : "Request failed"); } finally { setBusy(false); }
          }}><label>{id ? "Nama" : "Name"}<input name="name" required maxLength={100}/></label><label>{id ? "Nomor telepon" : "Phone number"}<input name="phone" type="tel" required maxLength={25} pattern="[+0-9 ()\-]{8,25}"/></label><label>{id ? "Lokasi umum proyek" : "General project location"}<input name="location" maxLength={150}/></label><label className="customer-chat-consent"><input type="checkbox" name="consent" required/><span>{id ? "Saya setuju kontak saya disimpan agar tim dapat menindaklanjuti konsultasi." : "I agree to contact storage so the team can follow up on my consultation."}</span></label><button type="submit" disabled={busy}>{id ? "Kirim permintaan" : "Request follow-up"}</button></form>}
          {leadSaved && <p role="status">{id ? "Permintaan tindak lanjut sudah tersimpan." : "Your follow-up request has been saved."}</p>}
        </>}
        {notice && <p className="customer-chat-error" role="alert">{notice}</p>}
        {preview !== undefined ? <div className="customer-chat-handoff"><label>{id ? "Tinjau pesan yang akan dibagikan ke WhatsApp" : "Review the message to share on WhatsApp"}<textarea value={preview} maxLength={4000} onChange={event => setPreview(event.target.value)}/></label><a href={href.toString()} target="_blank" rel="noopener noreferrer" onClick={() => { if (messages.length) void request({ action: "handoff" }).catch(() => {}); }}>{id ? "Buka WhatsApp dengan pesan ini" : "Open WhatsApp with this message"}</a><button type="button" onClick={() => setPreview(undefined)}>{id ? "Batal" : "Cancel"}</button></div> : <button type="button" className="customer-chat-wa" onClick={previewHandoff}>{id ? "Lanjutkan di WhatsApp" : "Continue on WhatsApp"}</button>}
      </div>
    </section>}
  </>;
}

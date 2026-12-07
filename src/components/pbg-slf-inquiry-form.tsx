"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

export function PbgSlfInquiryForm({ locale }: { locale: "id" | "en" }) {
  const id = locale === "id";
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const documents = id
    ? [{ value: "land_ownership", label: "Bukti kepemilikan tanah" }, { value: "spatial_plan", label: "KRK / KKPR" }, { value: "environment", label: "Dokumen lingkungan" }, { value: "architecture", label: "Gambar arsitektur" }, { value: "structure", label: "Gambar struktur" }, { value: "mep", label: "Gambar MEP" }, { value: "existing_pbg", label: "PBG / IMB atau gambar terbangun" }]
    : [{ value: "land_ownership", label: "Land ownership evidence" }, { value: "spatial_plan", label: "KRK / KKPR" }, { value: "environment", label: "Environmental document" }, { value: "architecture", label: "Architectural drawings" }, { value: "structure", label: "Structural drawings" }, { value: "mep", label: "MEP drawings" }, { value: "existing_pbg", label: "PBG / IMB or as-built drawings" }];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      const response = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          name: data.get("name"),
          phone: data.get("phone"),
          service: data.get("service"),
          city: data.get("city"),
          buildingType: data.get("buildingType"),
          status: data.get("status"),
          floors: data.get("floors"),
          area: data.get("area"),
          documents: data.getAll("documents"),
          details: data.get("details"),
          consent: data.get("consent") === "on",
        }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? (id ? "Permintaan belum dapat disimpan." : "Your request could not be saved."));
      form.reset();
      setMessage(id ? "Permintaan konsultasi berhasil dikirim. Tim kami akan menindaklanjutinya." : "Your consultation request was received. Our team will follow up.");
    } catch (cause) {
      setError(true);
      setMessage(cause instanceof Error ? cause.message : (id ? "Terjadi kendala. Coba beberapa saat lagi." : "Something went wrong. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  return <form className="pbg-inquiry-form" onSubmit={handleSubmit}>
    <p className="eyebrow">{id ? "KONSULTASI AWAL / PBG · SLF" : "INITIAL CONSULTATION / PBG · SLF"}</p>
    <h2>{id ? "Ceritakan rencana bangunan Anda." : "Tell us about your building."}</h2>
    <p className="pbg-form-intro">{id ? "Kami gunakan informasi ini untuk memahami kebutuhan awal. Tidak perlu mengirim KTP atau dokumen pribadi melalui formulir." : "We use this information to understand your initial needs. Please do not send identity documents or sensitive files through this form."}</p>

    <div className="pbg-form-grid">
      <label>{id ? "Nama lengkap" : "Full name"}<input name="name" autoComplete="name" required maxLength={100}/></label>
      <label>WhatsApp<input name="phone" type="tel" autoComplete="tel" required maxLength={30}/></label>
      <label>{id ? "Kebutuhan layanan" : "Service needed"}<select name="service" defaultValue="pbg" required><option value="pbg">{id ? "Persiapan PBG" : "PBG preparation"}</option><option value="slf">{id ? "Persiapan SLF" : "SLF preparation"}</option><option value="unsure">{id ? "Belum yakin / perlu arahan" : "Not sure yet / need guidance"}</option></select></label>
      <label>{id ? "Fungsi bangunan" : "Building use"}<select name="buildingType" defaultValue=""><option value="">{id ? "Pilih jika sudah tahu" : "Select if known"}</option><option value="residential">{id ? "Rumah tinggal" : "Residential"}</option><option value="commercial">{id ? "Usaha / komersial" : "Business / commercial"}</option><option value="other">{id ? "Lainnya" : "Other"}</option></select></label>
      <label>{id ? "Kota / kabupaten lokasi proyek" : "Project city / regency"}<input name="city" autoComplete="address-level2" required maxLength={100}/></label>
      <label>{id ? "Status bangunan" : "Building status"}<select name="status" defaultValue=""><option value="">{id ? "Pilih jika sudah tahu" : "Select if known"}</option><option value="planned">{id ? "Masih rencana" : "Planned"}</option><option value="under_construction">{id ? "Sedang dibangun / direnovasi" : "Under construction / renovation"}</option><option value="completed">{id ? "Sudah selesai / digunakan" : "Completed / in use"}</option></select></label>
      <label>{id ? "Jumlah lantai (opsional)" : "Number of floors (optional)"}<input name="floors" type="number" min="1" max="100" inputMode="numeric"/></label>
      <label>{id ? "Perkiraan luas (m², opsional)" : "Approximate area (m², optional)"}<input name="area" type="number" min="1" inputMode="numeric"/></label>
    </div>

    <fieldset className="pbg-document-checklist">
      <legend>{id ? "Dokumen yang sudah tersedia (opsional)" : "Documents already available (optional)"}</legend>
      <div>{documents.map((document) => <label key={document.value}><input type="checkbox" name="documents" value={document.value}/><span>{document.label}</span></label>)}</div>
    </fieldset>

    <label className="pbg-details-label">{id ? "Ceritakan kebutuhan atau pertanyaan Anda" : "Tell us what you need or ask a question"}<textarea name="details" rows={4} maxLength={1200}/></label>
    <label className="pbg-consent"><input name="consent" type="checkbox" required/><span>{id ? <>Saya setuju informasi ini disimpan agar tim Ruang Arsitek dapat menindaklanjuti konsultasi. Baca <Link href={`/${locale}/privacy`}>informasi privasi</Link>.</> : <>I agree to have this information stored so the Ruang Arsitek team can follow up. Read the <Link href={`/${locale}/privacy`}>privacy notice</Link>.</>}</span></label>
    {message && <p className={`pbg-form-message${error ? " is-error" : " is-success"}`} role="status">{!error && <CheckCircle2 size={18}/>}<span>{message}</span></p>}
    <button className="button button-dark" type="submit" disabled={busy}>{busy ? (id ? "Mengirim…" : "Sending…") : (id ? "Kirim permintaan konsultasi" : "Send consultation request")}<ArrowUpRight size={16}/></button>
    <p className="pbg-form-note">{id ? "Permintaan tersimpan secara privat di dashboard konsultasi. Tidak ada pesan WhatsApp yang dikirim otomatis." : "Your request is stored privately in the consultation dashboard. No WhatsApp message is sent automatically."}</p>
  </form>;
}

"use client";

import { type FormEvent, useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { BrandMark } from "@/components/brand-mark";
import { siteImages } from "@/features/public/site-images";

export function AdminLoginPreview({ locale }: { locale: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("credentials-updated") === "1") {
      setNotice("Kredensial berhasil diperbarui. Masuk kembali menggunakan email dan kata sandi baru.");
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setIsSubmitting(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setNotice(result.error ?? "Email atau kata sandi salah.");
        return;
      }
      window.location.assign(`/${locale}/admin`);
    } catch {
      setNotice("Server belum dapat dijangkau. Pastikan aplikasi lokal sedang berjalan.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="admin-login-shell">
      <Link className="admin-brand" href="/id"><BrandMark className="brand-mark--admin"/><span className="admin-brand-name">RUANG ARSITEK<small>ARCHITECTURE & RENOVATION</small></span></Link>
      <div className="admin-login-grid">
        <section className="admin-login-story">
          <p className="admin-kicker">RUANG ARSITEK · STUDIO CONSOLE</p>
          <h1>Setiap ruang hebat dimulai dari rencana yang jelas.</h1>
          <p>Kelola portofolio, galeri, cerita klien, dan percakapan calon klien dari satu tempat.</p>
          <div className="admin-login-art"><Image src={siteImages.admin.featured} alt="" fill priority sizes="(max-width: 760px) 100vw, 48vw" /></div>
          <div className="admin-login-footnote"><span>01 / RUANG ARSITEK</span><span>DESIGN WITH INTENTION</span></div>
        </section>
        <section className="admin-login-card">
          <div className="admin-login-card-top"><span className="admin-login-icon"><KeyRound size={18}/></span><span className="admin-kicker">ADMIN ACCESS</span></div>
          <h2>Selamat datang kembali</h2>
          <p className="admin-login-intro">Masuk untuk melanjutkan pengelolaan studio Anda.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="admin-email">Email kerja</label>
            <input id="admin-email" name="email" type="email" placeholder="nama@ruangreka.id" autoComplete="username" required />
            <div className="admin-password-label"><label htmlFor="admin-password">Kata sandi</label><span className="admin-password-help">Pemulihan akses dikelola oleh Super Admin.</span></div>
            <div className="admin-password-input"><input id="admin-password" name="password" type={showPassword ? "text" : "password"} placeholder="Masukkan kata sandi" autoComplete="current-password" required/><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>
            <button className="admin-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Memeriksa akses…" : "Masuk ke dashboard"} <ArrowRight size={16}/></button>
            {notice && <p className="admin-form-notice" role="status">{notice}</p>}
          </form>
          <p className="admin-preview-note">Akses khusus pengelola · sesi aman selama 8 jam.</p>
          <Link className="admin-back-link" href="/id">Kembali ke situs Ruang Arsitek</Link>
        </section>
      </div>
    </main>
  );
}

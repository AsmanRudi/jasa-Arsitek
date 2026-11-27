# Ruang Reka — Architecture & Renovation

Website presentasi bilingual untuk layanan arsitektur, interior, konstruksi, dan renovasi. Dibangun dengan Next.js App Router, TypeScript, React, dan `next-intl`.

## Fitur

- Halaman beranda dan informasi layanan.
- Galeri desain renovasi dengan pagination dan halaman detail.
- Halaman hasil konstruksi, harga, galeri kegiatan, dan testimoni klien.
- Kontak di Kota Padang, Sumatera Barat, dengan CTA WhatsApp.
- FAQ, pencarian, artikel, halaman tentang, privasi, dan ketentuan.
- Bahasa Indonesia dan Inggris.

Situs ini untuk presentasi: tidak memakai database, backend/API penyimpanan, formulir konsultasi, admin, atau portal pelanggan. Konten dikelola di source code dan perubahan memerlukan deployment ulang.

## Menjalankan secara lokal

Persyaratan: Node.js 20.9 atau lebih baru.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka [http://localhost:3000/id](http://localhost:3000/id). Versi Inggris tersedia di `/en`. Di PowerShell, salin environment dengan `Copy-Item .env.example .env.local`.

## Environment

| Variabel | Kegunaan |
|---|---|
| `APP_URL` | URL dasar situs untuk metadata dan sitemap. Default lokal: `http://localhost:3000`. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Nomor WhatsApp resmi dalam format internasional, angka saja. Jika kosong, tombol membuka WhatsApp dengan pesan awal tanpa nomor tujuan. |

Jangan masukkan rahasia atau file `.env.local` ke Git.

## Perintah kualitas

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

## Struktur utama

- `src/app/[locale]` — halaman publik berbahasa Indonesia dan Inggris.
- `src/components` — navigasi, footer, galeri, pencarian, dan komponen publik.
- `src/features/public` — konten statis layanan, artikel, FAQ, dan referensi visual.
- `public/images` — aset visual situs.
- `PRD.MD` — kebutuhan produk.
- `Monitor_Progress.md` — status implementasi dan hasil pemeriksaan.

## Konten dan publikasi

Visual yang diberi label konsep/ilustrasi bukan dokumentasi proyek nyata. Nama, kutipan, atau foto klien hanya boleh dipublikasikan setelah diverifikasi dan mendapat izin. Tinjau harga, informasi usaha, dan nomor WhatsApp sebelum situs dipublikasikan.

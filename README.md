# Ruang Arsitek — Architecture & Renovation

Website presentasi bilingual untuk layanan arsitektur, interior, konstruksi, dan renovasi. Dibangun dengan Next.js App Router, TypeScript, React, dan `next-intl`.

## Fitur

- Halaman beranda dan informasi layanan.
- Galeri desain renovasi dengan pagination dan halaman detail.
- Halaman hasil konstruksi, harga, galeri kegiatan, dan testimoni klien.
- Kontak di Kota Padang, Sumatera Barat, dengan CTA WhatsApp.
- FAQ, pencarian, artikel, halaman tentang, privasi, dan ketentuan.
- Bahasa Indonesia dan Inggris.
- Login Super Admin dengan sesi cookie aman dan dashboard berbasis PostgreSQL.
- CMS portofolio, galeri, dan testimoni dengan konten Indonesia/Inggris yang dapat diisi manual; AI Gateway bersifat opsional.
- Pemilihan gambar lokal dengan pratinjau; development menyimpan unggahan lokal, production menggunakan Vercel Blob.
- Inbox konsultasi dengan status tindak lanjut dan knowledge base AI dengan terjemahan otomatis.

Konten CMS berstatus terbit tampil pada halaman publik terkait sesuai pilihan bahasa. Pengisian bilingual manual tetap tersedia tanpa AI Gateway. Unggah gambar production memerlukan Vercel Blob. Runtime AI memerlukan AI Gateway; tanpa provider, kanal konsultasi WhatsApp tetap menjadi fallback.

## Menjalankan secara lokal

Persyaratan: Node.js 20.9 atau lebih baru.

```bash
npm install
npm run admin:bootstrap
npm run dev
```

Untuk memakai admin, PostgreSQL harus aktif dan `DATABASE_URL` di `.env.local` harus menunjuk ke database lokal yang benar. Jalankan migrasi lokal dengan `npm run db:migrate:dev`. `npm install` membuat Prisma Client dari `prisma/schema.prisma`. `npm run admin:bootstrap` menyiapkan kredensial bootstrap lokal; akun dan role awal dibuat di database oleh alur bootstrap/login setelah migrasi tersedia. Admin tidak memakai demo atau fallback autentikasi jika database tidak tersedia. Jangan menerapkan migrasi sampai URL mengarah ke database lokal/preview yang memang dituju. `npm run db:migrate:deploy` hanya untuk deployment setelah environment production dikonfigurasi.

Buka [http://localhost:3000/id](http://localhost:3000/id). Versi Inggris tersedia di `/en`. Skrip bootstrap membuat `.env.local`, menyimpan hash sandi dan kunci sesi, lalu menampilkan kata sandi acak satu kali. Simpan sandi itu di password manager. Untuk mengganti kredensial lokal, jalankan `npm run admin:bootstrap -- --rotate`.

Login admin lokal tersedia di `/id/admin/login`; dashboard ada di `/id/admin` dan dilindungi middleware. Setelah PostgreSQL bermigrasi, dashboard membaca data dari database. Jika database tidak tersedia, login/API admin gagal tertutup dan tidak menampilkan data demo.

## Environment

| Variabel | Kegunaan |
|---|---|
| `APP_URL` | URL dasar situs untuk metadata dan sitemap. Default lokal: `http://localhost:3000`. |
| `DATABASE_URL` | Koneksi PostgreSQL; simpan hanya di environment lokal/hosting, jangan commit. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Nomor WhatsApp resmi dalam format internasional, angka saja. Jika kosong, tombol membuka WhatsApp dengan pesan awal tanpa nomor tujuan. |
| `SUPER_ADMIN_EMAIL` | Email akun Super Admin bootstrap. |
| `SUPER_ADMIN_PASSWORD_HASH` | Hash scrypt yang dibuat skrip bootstrap; jangan isi dengan sandi mentah. |
| `ADMIN_AUTH_SECRET` | Kunci acak untuk menandatangani sesi admin. |
| `AI_GATEWAY_API_KEY` | Kredensial server Vercel AI Gateway untuk terjemahan Inggris; rahasiakan dan jangan commit. |
| `AI_GATEWAY_MODEL` | Model yang dipakai terjemahan. Default: `alibaba/qwen-3-14b`. |
| `BLOB_READ_WRITE_TOKEN` | Token server Vercel Blob untuk menyimpan gambar secara persisten di production. |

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
- `prisma/schema.prisma` dan `prisma/migrations` — model data dan migrasi PostgreSQL.
- `src/lib/db.ts` — Prisma Client dengan adapter PostgreSQL; baru dipakai setelah `DATABASE_URL` diisi.
- `public/images` — aset visual situs.
- `PRD.MD` — kebutuhan produk.
- `Monitor_Progress.md` — status implementasi dan hasil pemeriksaan.

## Konten dan publikasi

Visual yang diberi label konsep/ilustrasi bukan dokumentasi proyek nyata. Nama, kutipan, atau foto klien hanya boleh dipublikasikan setelah diverifikasi dan mendapat izin. Tinjau harga, informasi usaha, dan nomor WhatsApp sebelum situs dipublikasikan.
# Chat customer service lokal

Widget chat tersedia dalam ID/EN. Atur `AI_GATEWAY_API_KEY` (atau OIDC Vercel) dan `AI_GATEWAY_MODEL` di environment server untuk mengaktifkan pemilihan informasi. `CHAT_SESSION_SECRET` minimal 32 karakter disarankan; lokal dapat memakai kunci admin sebagai fallback dengan domain tanda tangan terpisah. Jalankan migrasi sebelum memakai endpoint `/api/chat`.

Knowledge base harus aktif dan memiliki terjemahan locale yang diminta. Asisten memilih maksimal tiga jawaban dari 40 entri aktif terbaru, lalu menampilkan isi sumber; tanpa sumber cocok, pengunjung diarahkan ke WhatsApp. Permintaan dibatasi PostgreSQL pada 20/10 menit per hash alamat dan 500/hari global. Ini batas jumlah panggilan; atur batas biaya finansial di dashboard AI Gateway sebelum production. Pastikan proxy hosting menimpa header alamat pengunjung untuk pembatasan per alamat.

Panel chat meminta persetujuan sebelum menyimpan pesan. Form tindak lanjut memiliki persetujuan terpisah. Penghapusan chat tidak menghapus kontak lead yang telah dikirim; operator perlu menangani permintaan penghapusan kontak sesuai kebijakan studio. Retensi otomatis dan backup production belum disiapkan. Prosedur backup/restore lokal dan pembatasan aksesnya ada di [docs/backup-restore.md](docs/backup-restore.md). Jangan menaruh kunci di repository atau mengirimkannya melalui chat.

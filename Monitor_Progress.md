# Monitor Progress — Ruang Reka

Tracker mengikuti scope tanpa backend pada [PRD.MD](./PRD.MD). Status hanya dinaikkan setelah bukti dapat diperiksa.

## Ringkasan

- **Status:** Audit akhir
- **Terakhir diperbarui:** 2026-11-27
- **Rilis:** Website presentasi bilingual; konten statis dan konsultasi melalui WhatsApp.
- **Backend/database/admin:** Dihapus dari scope dan source code.

## Workstream

| Workstream | Status | Progress | Bukti / catatan |
|---|---|---:|---|
| Fondasi aplikasi | Selesai | 100% | Next.js App Router, TypeScript, React, next-intl. Prisma, API, auth, portal pelanggan, dan storage dihapus; lockfile bersih dari Prisma/Zod. |
| Halaman publik | Berjalan | 85% | Beranda, layanan, portofolio, hasil konstruksi, harga, galeri, kontak, FAQ, privasi, ketentuan, tentang, dan Testimoni Klien tersedia. |
| Portofolio dan media | Berjalan | 80% | Pagination desain renovasi dan visual konsep tersedia. Galeri testimoni memakai visual generatif orang dalam diskusi/serah-terima desain; bukan dokumentasi atau testimoni klien nyata. |
| Kontak dan WhatsApp | Berjalan | 85% | Form kontak dihapus. Kontak menampilkan Padang dan tombol WhatsApp; nomor resmi masih perlu dikonfigurasi. |
| Dokumen proyek | Selesai | 100% | PRD dan tracker diselaraskan ke situs presentasi tanpa database. |
| Pemeriksaan kualitas | Berjalan | 80% | TypeScript berhasil; ESLint 0 error/1 warning font; production build berhasil dan memprerender 67 halaman. `npm audit` melaporkan advisory PostCSS transitif pada Next.js tanpa perbaikan otomatis. |

## Checklist Scope

| Kebutuhan | Status | Bukti / pekerjaan tersisa |
|---|---|---|
| Navigasi desktop/mobile | Berjalan | Tautan Testimoni Klien masuk navbar dan footer; breakpoint khusus mengatur jarak dan ukuran font navbar di layar menengah. |
| Beranda dan halaman layanan | Berjalan | Konten bilingual serta CTA WhatsApp tersedia; audit aksesibilitas/performa menyeluruh masih perlu dilakukan. |
| Portofolio, hasil konstruksi, galeri | Berjalan | Halaman dan pagination tersedia; sebagian visual adalah konsep dan bukan bukti proyek. |
| Harga dan cakupan | Berjalan | Halaman harga tersedia dengan penanda materi acuan; tarif final menunggu persetujuan pemilik. |
| Testimoni Klien | Berjalan | Foto ilustrasi baru dibuat; nama/kutipan dan dokumentasi klien nyata belum tersedia, sehingga tidak diklaim sebagai testimoni nyata. |
| Kontak tanpa form | Selesai | Form konsultasi dihapus; tombol WhatsApp membuka pesan awal. Nomor resmi dapat diatur lewat `NEXT_PUBLIC_WHATSAPP_NUMBER`. |
| Hapus database dan admin | Selesai | Prisma, migrasi, API, admin, portal pelanggan, kalkulator database, seed, dan dependensi terkait dihapus; pencarian source tidak menemukan rujukan aktif. |
| TypeScript | Selesai | `tsc --noEmit` berhasil setelah pembersihan final. |
| ESLint | Selesai | `eslint .` selesai dengan 0 error dan 1 warning tentang pemuatan font eksternal di layout. Cache build dan dependency dikecualikan dari lint. |
| Build production | Selesai | `next build` berhasil; 67 halaman statis/SSG berhasil dibuat setelah perubahan akhir. |

## Risiko dan Dependensi

- Nomor WhatsApp resmi belum diberikan; tanpa itu tautan WhatsApp tidak diarahkan ke nomor bisnis tertentu.
- Informasi harga, identitas bisnis, bukti proyek, serta testimoni nyata perlu diverifikasi dan mendapat izin publikasi.
- Konten statis hanya dapat diperbarui melalui source code dan deployment baru.
- Jangan menghapus data di layanan/database eksternal; pekerjaan ini hanya menghapus integrasi dan file database lokal proyek.
- `npm audit` melaporkan advisory PostCSS transitif melalui Next.js; hasil npm menyatakan belum ada perbaikan otomatis.
- Pemuatan font eksternal pada layout masih menghasilkan satu warning ESLint; tidak memblokir build.

## Riwayat Pembaruan

| Tanggal | Perubahan |
|---|---|
| 2026-11-27 | Scope proyek dialihkan menjadi situs presentasi tanpa form, admin, portal pelanggan, backend, dan database sesuai keputusan pemilik. |
| 2026-11-27 | Menu dan halaman Testimoni Klien ditambahkan dengan visual ilustrasi generatif yang diberi keterangan, bukan testimoni klien nyata. |
| 2026-11-27 | Audit cleanup dimulai: dokumen PRD, tracker, privasi, ketentuan, FAQ, dan panduan setup disesuaikan dengan scope baru. |
| 2026-11-27 | Prisma, migrasi, API, admin, portal, form, kalkulator, dan dependency database dihapus. TypeScript dan production build berhasil; lint berjalan tanpa error dengan satu warning font. |

## Aturan Pembaruan

- Catat hasil yang benar-benar diverifikasi, bukan asumsi.
- Jangan menyebut visual ilustrasi sebagai foto proyek atau testimoni klien.
- Catat pemeriksaan yang gagal dan penyebabnya.

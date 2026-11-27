# Product Requirements Document — Ruang Reka

**Produk:** Website presentasi jasa arsitektur, interior, konstruksi, dan renovasi  
**Platform:** Website publik responsif, bahasa Indonesia dan Inggris  
**Status:** Scope disederhanakan sesuai keputusan pemilik: tanpa formulir, admin, portal pelanggan, API penyimpanan, atau database.

## 1. Ringkasan

Ruang Reka membantu calon klien mengenal layanan, melihat inspirasi desain, membaca informasi harga dan proses, lalu menghubungi studio melalui WhatsApp. Konten statis dikelola langsung melalui source code. Referensi Studio Renovasi dipakai untuk memahami pola presentasi; identitas, teks, harga, foto, dan testimoni Ruang Reka harus milik sendiri atau berizin.

## 2. Tujuan

- Menjelaskan layanan dan proses dengan cepat.
- Menampilkan galeri inspirasi yang menarik dan responsif.
- Memudahkan pengunjung memulai percakapan konsultasi melalui WhatsApp.
- Menghindari klaim proyek, testimoni, kontak, harga, atau sertifikasi yang belum diverifikasi.

## 3. Pengguna

- Pemilik rumah/properti yang mempertimbangkan desain atau renovasi.
- Pemilik usaha yang mencari jasa arsitektur, interior, atau konstruksi.
- Klien yang ingin membandingkan cakupan, referensi visual, dan informasi harga.

## 4. Ruang Lingkup

### Termasuk

- Beranda dengan layanan, manfaat, visual inspirasi, dan CTA konsultasi.
- Desain renovasi/portofolio dengan pagination dan halaman detail visual.
- Hasil konstruksi, harga, galeri kegiatan, testimoni klien, FAQ, tentang studio, dan informasi legal.
- Kontak sederhana berisi lokasi Kota Padang, Sumatera Barat, serta tautan WhatsApp.
- Navigasi desktop dan mobile, footer bersama, bahasa Indonesia/Inggris, metadata, sitemap, dan robots.
- Aset konsep diberi keterangan yang jelas agar tidak dianggap dokumentasi proyek nyata.

### Tidak termasuk

- Database, Prisma, migrasi, atau penyimpanan permintaan konsultasi.
- Formulir konsultasi pada situs. CTA mengarah ke WhatsApp dan pengunjung mengirim pesan sendiri.
- Admin/CMS, autentikasi, portal pelanggan, CRM, kalkulator estimasi, atau API backend.
- Testimoni, foto klien, sertifikat, nomor telepon, dan klaim usaha yang belum diberikan atau disetujui pemilik.

## 5. Persyaratan Halaman

| Halaman | Persyaratan |
|---|---|
| Beranda | Menjelaskan layanan dan pendekatan, menampilkan inspirasi visual, manfaat, serta CTA WhatsApp. |
| Desain renovasi | Menampilkan pasangan visual konsep/desain, pagination, dan rincian inspirasi. Jangan mengklaim sebagai proyek klien. |
| Hasil konstruksi | Menjelaskan hasil atau menampilkan konsep dengan label yang sesuai sumber. |
| Harga | Menyajikan harga/cakupan sebagai informasi awal; nilai harus ditinjau pemilik sebelum dipublikasikan sebagai tarif resmi. |
| Galeri kegiatan | Menampilkan aset yang memiliki izin. Visual generatif diberi label konsep. |
| Testimoni klien | Desain berupa galeri foto berorientasi orang/kolaborasi. Aset generatif harus disebut ilustrasi; nama dan kutipan klien hanya boleh ditambahkan setelah diverifikasi dan mendapat izin. |
| Kontak | Informasi lokasi Padang dan tombol WhatsApp. Tidak ada formulir atau klaim alamat jalan yang belum diberikan. |
| FAQ, privasi, ketentuan | Menjelaskan layanan, kanal WhatsApp, penggunaan referensi visual, serta keterbatasan situs presentasi secara akurat. |

## 6. UX dan Visual

- Mengadaptasi pola navigasi, galeri, tipografi, proporsi foto, dan CTA dari referensi ke identitas Ruang Reka.
- Responsif pada ponsel, tablet, dan desktop tanpa overflow horizontal.
- Kontras, fokus keyboard, alt text, dan reduced motion diperhatikan.
- Foto tidak boleh merepresentasikan klien atau proyek nyata bila hanya berupa konsep.
- WhatsApp menggunakan `NEXT_PUBLIC_WHATSAPP_NUMBER` hanya jika nomor resmi telah dikonfirmasi; jangan mengarang nomor.

## 7. Teknologi dan Data

- Next.js App Router, TypeScript, React, dan next-intl.
- Konten halaman dan galeri berada di file source dalam repository.
- Tidak ada database, autentikasi, API penyimpanan, atau pengumpulan formulir.
- Pesan yang dikirim pengunjung diproses melalui WhatsApp sesuai layanan dan kebijakan WhatsApp.

## 8. Kriteria Penerimaan

1. Navigasi publik bekerja di desktop dan mobile, termasuk tautan Testimoni Klien.
2. Halaman utama dan halaman layanan dapat dibuka dalam bahasa Indonesia dan Inggris.
3. Galeri, pagination, dan detail visual berfungsi tanpa gambar rusak.
4. Kontak hanya menampilkan informasi yang tersedia dan CTA WhatsApp yang berfungsi.
5. Tidak ada halaman admin/pelanggan, form konsultasi, API aplikasi, konfigurasi database, atau dependensi Prisma.
6. Visual konsep dan testimoni ilustratif diberi label agar tidak menimbulkan klaim palsu.
7. TypeScript, lint, dan build diperiksa sebelum rilis; hasil aktual dicatat di `Monitor_Progress.md`.

## 9. Dependensi dan Risiko

- Nomor WhatsApp resmi perlu dimasukkan ke environment sebelum CTA membuka percakapan langsung ke studio.
- Harga, detail bisnis, dokumentasi proyek, foto, dan testimoni harus disetujui pemilik sebelum dipublikasikan sebagai fakta.
- Perubahan konten dilakukan melalui source code dan memerlukan deployment ulang.

## 10. Definition of Done

- Semua halaman publik pada scope tersedia dan responsif.
- Tidak ada komponen atau dependensi backend/database yang tidak digunakan.
- CTA WhatsApp dan label aset konsep konsisten.
- Pemeriksaan TypeScript, lint, dan build dicatat beserta batasan lingkungannya di monitor progress.

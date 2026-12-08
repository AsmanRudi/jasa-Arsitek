# Checklist kesiapan production

Checklist ini menyiapkan rilis; mengisi dan menandatangani item tidak melakukan deployment. Jangan menaruh nilai secret ke repository, log, tiket, atau chat.

## Konfigurasi pemilik/provider

- [ ] Tetapkan domain kanonis melalui `APP_URL` (atau verifikasi `VERCEL_PROJECT_PRODUCTION_URL` pada Vercel); pastikan canonical, hreflang, sitemap, dan robots mengarah ke domain itu. Tanpa origin tepercaya, aplikasi tidak menerbitkan sitemap dengan domain contoh.
- [ ] Siapkan PostgreSQL production terpisah dari lokal/preview; simpan `DATABASE_URL` sebagai secret provider.
- [ ] Verifikasi koneksi dari runtime, TLS yang diwajibkan provider, pool koneksi, izin least-privilege, dan jalur migrasi.
- [ ] Siapkan `SESSION_SECRET` dengan entropy kuat dan secret terpisah untuk tiap environment; buat Super Admin melalui bootstrap aman.
- [ ] Konfigurasikan trusted proxy sesuai provider sebenarnya; verifikasi alamat client dan rate limit dari deployment preview.
- [ ] Putuskan apakah chatbot/terjemahan AI diaktifkan; jika iya, tetapkan model, anggaran, kuota, dan pasang `AI_GATEWAY_API_KEY` (atau OIDC Vercel) melalui secret manager.
- [ ] Konfigurasikan Blob dan `BLOB_READ_WRITE_TOKEN` pada environment server. Uji unggah, baca, penghapusan, batas ukuran, dan cleanup tanpa mencetak token.
- [ ] Sahkan nomor WhatsApp tujuan, format ringkasan handoff, identitas pengelola data, kontak permintaan privasi, dan naskah kebijakan ID/EN.
- [ ] Tetapkan retensi terpisah untuk lead, percakapan, audit, media, serta backup; jangan aktifkan purge sampai kebijakan disahkan.

## Database, backup, dan pemulihan

- [ ] Ambil backup awal sebelum migrasi production; simpan terenkripsi di lokasi terpisah dengan ACL terbatas.
- [ ] Tinjau SQL migrasi dan jalankan `prisma migrate deploy` satu kali dari release job yang berwenang; jangan menjalankan `migrate dev` di production.
- [ ] Verifikasi status migrasi, jumlah/struktur tabel, koneksi aplikasi, dan login tanpa menyentuh data klien.
- [ ] Aktifkan backup terjadwal sesuai RPO yang disetujui; pantau keberhasilan, umur backup, enkripsi, dan retensinya.
- [ ] Lakukan restore rehearsal di database terisolasi; ukur RTO, verifikasi migrasi dan alur aplikasi, lalu catat hasil.
- [ ] Dokumentasikan pemilik on-call, alarm, eskalasi, prosedur rollback aplikasi, dan restore database/media.

## Gerbang keamanan dan kualitas

- [ ] Pastikan secrets hanya berada di secret manager environment server dan tidak ada yang masuk bundle client.
- [ ] Pastikan akses publik ke `/admin` dialihkan ke login; cek RBAC server-side, session revocation, Origin/CSRF, rate limit, dan audit log setelah migrasi.
- [ ] Periksa CSP/security headers, trusted proxy, HTTPS/HSTS, cookie production, dan domain/redirect callback.
- [ ] Jalankan lint, typecheck, integrasi/E2E, dependency audit, Prisma validation/status, dan production build untuk commit rilis yang disetujui.
- [ ] Jalankan smoke test ID/EN, seluruh rute utama, chatbot/fallback, WhatsApp preview tanpa mengirim, CMS/media, login/logout, dan dashboard.
- [ ] Periksa aksesibilitas keyboard/focus/kontras dan responsive pada 360, 390, 768, 1024, 1440, serta 1920 CSS px.
- [ ] Pastikan monitoring error, availability, database pool, rate-limit, upload, AI quota, dan backup aktif tanpa merekam isi percakapan atau secrets.
- [ ] Setelah pemilik menyetujui, deploy bertahap, verifikasi URL production, dan dokumentasikan hasil/rollback. Deployment belum dilakukan oleh checklist ini.

## Blocker saat ini

- Domain production, provider/env PostgreSQL, `AI_GATEWAY_API_KEY`, `BLOB_READ_WRITE_TOKEN`, WhatsApp resmi, kontak/persetujuan privasi, dan aturan retensi/RPO/RTO belum dikonfirmasi pada environment ini. Item yang bergantung padanya tetap **BLOCKED**.

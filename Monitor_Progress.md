# Monitor Progress — Ruang Arsitek

Tracker ini mengikuti scope terbaru pada [PRD.MD](./PRD.MD). Status tiap fitur didasarkan pada implementasi dan pemeriksaan yang benar-benar dilakukan.

## Ringkasan

- **Status:** PostgreSQL lokal tetap aktif di `127.0.0.1:5433`; skema tervalidasi. Login dashboard, API admin, sinkronisasi CMS, RBAC lintas izin, revokasi sesi, rate limit paralel, serta alur CRUD UI utama diuji dengan QA terisolasi dan cleanup terverifikasi. UAT seluruh kontrol UI, WCAG admin/manual menyeluruh, provider/lingkungan production, dan keputusan retensi masih terbuka.
- **Terakhir diperbarui:** 2026-12-07
- **Checklist kebutuhan aktif:** 31/35 butir terverifikasi (88,6%); hitungan ini tidak menyatakan production siap. Empat butir tersisa mencakup UAT browser/WCAG, kredensial AI/Blob, serta kebijakan dan operasi production.
- **Produk saat ini:** Website publik Next.js bilingual yang mengutamakan konten CMS terbit dan memakai konten konsep sebagai fallback.
- **Scope berikutnya:** Lengkapi UAT kontrol UI admin/chatbot serta WCAG keyboard/manual admin; siapkan credential provider live melalui environment VPS, retensi, backup, dan environment production setelah kredensial/kebijakan tersedia. Chatbot intake live tetap bergantung provider AI.
- **Batas desain:** Palet bersama 60% limestone/ivory, 30% hijau arsitektural, dan 10% terracotta telah diterapkan. Pertahankan layout, font, ukuran, foto, animasi, dan perilaku responsive yang disetujui kecuali pemilik meminta perubahan.
- **Persiapan rilis:** Checklist tanpa deployment tersedia di [docs/production-readiness.md](./docs/production-readiness.md); item provider dan kebijakan tetap BLOCKED.

## Workstream

| Workstream | Status | Progress | Bukti / catatan |
|---|---|---:|---|
| Website publik dan bilingual | Sudah tersedia; perlu regresi visual saat integrasi | — | Halaman publik Next.js App Router dan locale `id`/`en` tersedia; navigasi mencakup Layanan dan PBG/SLF. Tautan menu footer sudah diverifikasi (7 rute berstatus 200), alamat kantor membuka pencarian Kota Padang di Google Maps, dan ukuran menu navbar diperbesar. |
| PRD dan scope produk | Selesai diperbarui | 100% | PRD sekarang mencakup Premium Website, database, CMS, role/permission, AI customer service, privasi, dan batas desain. |
| PostgreSQL dan model data | Database lokal aktif; operasi production tersisa | 90% | Container khusus `ruang-arsitek-postgres` memakai volume persisten baru `ruang_arsitek_postgres_data`, terikat hanya ke `127.0.0.1:5433`. Prisma mengonfirmasi 7 migrasi terpasang dan skema up-to-date; migrasi terbaru menambah rincian proyek konsultasi. Struktur awal 21 tabel ditambah 2 tabel AI; Restore QA 21 tabel telah diuji dan prosedurnya didokumentasikan. Backup terjadwal, provider preview/production, dan migrasi deployment belum disiapkan. PostgreSQL host di 5432 serta container/volume proyek lain tidak disentuh. |
| Login, sesi, role dan permission | Alur lokal terverifikasi; konfigurasi deployment tersisa | 95% | Integration `test:admin` menguji seluruh izin (`dashboard:read`, `content:manage`, `leads:manage`, `chat:manage`, `settings:manage`, `users:manage`, `audit:read`) terhadap endpoint yang diizinkan dan ditolak; reset sandi mencabut sesi lama (401), origin asing ditolak (403), serta uji paralel 14 alamat menghasilkan tepat 10 respons 401 dan 4 menerima 429 pada bucket akun bersama. Uji baru membuktikan Super Admin dapat mengubah email/sandi sendiri setelah verifikasi sandi kini, role terjaga, sesi lama dicabut, dan kredensial baru dapat login. Production tetap perlu environment dan proxy provider yang tepercaya. |
| Admin dashboard | Modul inti terhubung; UAT aksi UI sebagian | 90% | Browser terautentikasi menguji daftar/form, create/edit/status, pencarian/filter, validasi consent, upload gambar lokal, akses pengguna/role, knowledge base, lead, percakapan, bantuan, serta label navigasi; data dicek langsung di PostgreSQL. Pengujian semua tombol/kontrol dan pagination UI lintas halaman masih terbuka. AI Assistant memerlukan provider untuk jawaban live. |
| CMS portofolio, galeri, testimoni | CRUD dan sinkronisasi publik ID/EN terverifikasi lokal | 95% | Form admin kini menerima satu input Bahasa Indonesia; API tetap menyimpan ID/EN, menerjemahkan otomatis bila tersedia, dan fallback bila tidak. Versi English lama dipertahankan jika teks sumbernya tidak berubah saat edit. Browser/database sebelumnya memverifikasi CRUD, status, consent, media, dan sinkronisasi ID/EN; Blob production serta regression browser untuk form satu-input masih perlu dijalankan. |
| CMS salinan halaman publik | Model, editor, dan beberapa override tersambung | 50% | `SitePageContent` menyimpan salinan per halaman/locale. Browser membuktikan label navbar dari admin dibaca publik untuk ID/EN; nilai seed sesuai migrasi dipulihkan setelah QA. Tautan rute dan desain navbar tetap. Pemetaan semua section, footer, artikel, dan editor field terstruktur masih tersisa. |
| Media/object storage | Upload lokal teruji; production masih menunggu konfigurasi | 80% | Pengujian mengunggah PNG valid ke penyimpanan lokal dan membaca kembali hasilnya; signature gambar palsu ditolak (415). File QA dihapus sesudah test. Production memerlukan `BLOB_READ_WRITE_TOKEN`; format lain, ukuran maksimum, dan siklus hapus penuh belum semua diuji di browser. |
| AI customer service | Runtime/widget lokal tersedia; provider belum aktif | 60% | Consent, sumber knowledge base aktif, fallback WhatsApp, kuota PostgreSQL, dan panel riwayat tersedia. Form Knowledge Base kini menerima satu sumber Bahasa Indonesia dan mengisi English otomatis/fallback. Kunci AI belum tersedia; jawaban live dan evaluasi kualitas belum diverifikasi. |
| Integrasi AI multi-provider | Implementasi dan verifikasi lokal; provider live BLOCKED | 85% | Panel Super Admin mendukung sembilan provider, model/status, uji koneksi, rute chatbot/terjemahan terpisah, failover terbatas, tarif opsional, dan metadata token/durasi. API key hanya dibaca dari environment VPS/server; panel tidak menerima key dan tidak menyimpannya ke DB. Endpoint tetap, autentikasi ulang + same-origin + rate limit + audit metadata. Tes lokal menguji redaksi PII dan failover terbatas; endpoint tanpa login menjawab 401. Kredensial provider belum tersedia untuk uji live. Kolom enkripsi nullable dari migrasi lama tidak dipakai dan tidak dihapus secara destruktif. |
| Leads, riwayat dan WhatsApp handoff | Intake konsultasi publik dan inbox terhubung lokal | 90% | Browser mengirim formulir PBG/SLF; permintaan muncul di inbox admin dan rincian fungsi/status bangunan, luas, lantai, dokumen, serta catatan tampil. Query PostgreSQL memverifikasi kolom lead, `projectDetails` JSONB, dan consent `pbg_slf_form`; seluruh record QA dibersihkan. Form tidak membuka atau mengirim ke WhatsApp. Admin juga memeriksa daftar, filter, cari, update status lead/percakapan, detail, dan penghapusan riwayat. Runtime AI, retensi otomatis, dan penghapusan kontak masih terbuka. |
| SEO dan performa | Metadata dasar tersedia; domain production perlu dikonfirmasi | — | Sitemap/robots/canonical/hreflang ada, tetapi `APP_URL` lokal mengarah ke localhost dan fallback source masih domain contoh. Jangan menayangkan metadata canonical/sitemap production sebelum APP_URL domain resmi dikonfigurasi; SEO konten CMS dan Core Web Vitals belum diverifikasi. |
| Kualitas rilis fitur baru | Audit dependency bersih; build lokal lulus | 90% | Pada 2026-12-07: lint, typecheck, `test:admin`, Prisma validate, `npm audit --omit=dev` (0 temuan), dan production build lulus. Playwright menguji 32 rute ID/EN pada enam viewport (192 kombinasi) tanpa overflow; axe WCAG 2.2 AA memindai 32 halaman publik tanpa pelanggaran. UAT semua aksi UI, audit manual admin/CWV, provider production, serta uji dinamis eksternal masih terbuka. |

## Checklist Kebutuhan

### Rekonsiliasi scope PRD dan hitungan checklist

Checklist aktif berisi 35 butir yang mengelompokkan pekerjaan; 57 butir yang disebut pada permintaan sebelumnya tidak ditemukan sebagai daftar sumber di file kerja maupun riwayat Git yang tersedia. Karena teks 57 butir itu tidak tersedia, pemetaan satu-per-satu tidak dapat diklaim. Matriks berikut memetakan kriteria penerimaan PRD versi saat ini (15 kriteria) ke bukti dan butir aktif—tidak ada kriteria yang dibuang untuk mempertahankan hitungan checklist.

| Kriteria PRD | Cakupan monitor | Status berdasarkan bukti |
|---|---|---|
| 1. Desain disetujui, branding dan palet 60/30/10 | Batas desain; audit UI/UX | Tidak ada layout/branding diubah. Browser lulus pada 32 rute ID/EN × enam viewport tanpa overflow; penilaian visual penuh dan CWV belum. |
| 2. Publik dan CMS bilingual | Website publik; CMS; route smoke ID/EN | Route utama/detail dan sinkronisasi CMS ID/EN teruji lokal; terjemahan AI live bergantung kredensial. |
| 3. Admin/API terlindungi dari akses anonim | Auth; security headers; smoke login | Terverifikasi lokal: dashboard anonim redirect ke login, RBAC API menolak tanpa izin. |
| 4. Role/permission diberlakukan di server | Auth/RBAC integration | Terverifikasi untuk seluruh permission dengan akun QA. |
| 5. CRUD portofolio, galeri, testimoni dan media/terjemahan | CMS integration | CRUD, publikasi, arsip, consent, locale, dan sinkronisasi lokal teruji; seluruh kontrol UI belum. |
| 6. Object storage dan validasi berkas | Media/object storage | Upload lokal dan signature validation teruji; Blob production BLOCKED menunggu token. |
| 7. Chatbot berbasis knowledge, locale, tanpa klaim baru, fallback | AI/chatbot | Guardrail/fallback lokal tersedia; kualitas model live BLOCKED menunggu master key dan credential provider. |
| 8. Consent lead, privasi, retensi dan penghapusan | Leads/privacy/operations | Consent dan penghapusan alur teruji lokal; masa retensi/purge terjadwal menunggu keputusan pemilik. |
| 9. Akses percakapan/status berdasar izin | Chat/RBAC integration | Terverifikasi di API lokal; cakupan browser operator masih perlu UAT. |
| 10. Handoff WhatsApp dengan pratinjau dan aksi eksplisit | Chat/WhatsApp | Pratinjau dan tindakan pengguna terverifikasi di browser lokal; tujuan production perlu pengesahan pemilik. |
| 11. Secret tidak masuk repo/bundle klien | Secret/configuration review | Template env tidak memuat nilai rahasia; credentials tidak dicatat. Audit production bundle/environment masih memerlukan domain/provider final. |
| 12. Privacy page tanpa detail arsitektur internal | Privacy | Naskah ID/EN ditinjau lokal; pengesahan pengelola data/kontak kebijakan masih menunggu pemilik. |
| 13. WCAG, tipografi, keyboard, kontras, viewport 360–1920 | Accessibility checklist | axe WCAG 2.2 A/AA: 0 pelanggaran pada 32 halaman publik ID/EN; 192 kombinasi viewport 360/390/768/1024/1440/1920 tanpa overflow; keyboard/focus diperiksa manual pada sampel. Audit manual semua kontrol, halaman admin, dan CWV belum, sehingga kriteria belum VERIFIED penuh. |
| 14. Typecheck, lint, build, migration, security, alur utama | Release quality | Lint, typecheck, Prisma validate, production build, `test:admin`, dan production dependency audit lulus 2026-12-07; provider production serta UAT semua kontrol UI belum. |
| 15. Konfigurasi AI multi-provider, rute/failover aman dan tanpa secret terekspos | Integrasi AI multi-provider | Model/status, sanitasi PII, failover terbatas, migrasi, UI/API Super Admin, dan auth 401 teruji lokal. API key dikelola di environment server; tidak ada input key di dashboard. Uji live BLOCKED sampai secret provider dipasang. UI memiliki breakpoint responsif/focus style, tetapi belum menjalani axe dan browser visual khusus halaman baru ini. |

Semua requirement fitur di bagian 4–7 PRD tetap dirinci pada workstream di atas; checklist 35 adalah format pelacakan, bukan pengganti scope PRD.

### Keamanan dan verifikasi terbaru (2026-12-07)

- [x] Login admin menolak origin asing (uji HTTP menghasilkan 403) dan mengembalikan 503 tanpa DB, bukan membuka mode demo; dashboard tanpa database diarahkan ke login.
- [x] API memakai `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, proteksi framing, referrer, dan Permissions-Policy. Halaman publik menerima CSP nonce; `HSTS` hanya saat production.
- [x] Admin API memeriksa versi sesi terbaru dan halaman SSR dashboard memeriksa status aktif serta versi sesi.
- [x] Login memakai bucket persisten PostgreSQL per akun/alamat dengan HMAC, percobaan generik, validasi panjang body/password, cookie HttpOnly dan SameSite Strict.
- [x] Prisma validate, TypeScript, ESLint seluruh source (0 error, 0 warning), dan production build lulus setelah font Open Sans dipindah ke `next/font` dengan keluarga/bobot yang sama; ulang setelah update audit dependency juga lulus.
- [x] Playwright: route login ID/EN berstatus 200; halaman login 360/768/1920px tidak overflow; halaman privasi ID/EN pada 360px tidak overflow. Browser final melaporkan 0 error dan 0 warning.
- [x] Favicon menggunakan file mark Ruang Arsitek yang telah ada; permintaan `/favicon.ico` 404 sebelumnya tidak muncul lagi setelah metadata icon terpasang.
- [x] Privasi publik memakai salinan bilingual yang ditinjau di source, menjelaskan penggunaan informasi dan pemrosesan oleh penyedia layanan secara umum tanpa menampilkan stack internal atau override CMS lama. Judul halaman mengikuti template brand dan tidak menggandakan nama situs.
- [x] Uji fungsi sesi: token valid diterima, token yang dimodifikasi dan secret salah ditolak. Public `/id` mengembalikan HTTP 200 dan CSP nonce.
- [x] Uji alamat client: `x-real-ip` diutamakan, fallback X-Forwarded-For memakai hop paling kanan, dan input dibatasi 128 karakter. Source scan tidak menemukan `dangerouslySetInnerHTML`, assignment `innerHTML`, atau `eval` pada source aplikasi.
- [x] Audit tipografi menaikkan paragraf isi ke 16px/line-height 1.6; browser menegaskan hasilnya pada localhost tanpa overflow di viewport yang tersedia.
- [x] Focus indicator konsisten dan `prefers-reduced-motion` ditambahkan; uji keyboard manual pada semua rute masih terbuka.
- [x] Browser menerima halaman publik tanpa error console pada sesi review visual.
- [x] Aktifkan PostgreSQL proyek pada `127.0.0.1:5433` dengan container dan volume persisten khusus; tidak menggunakan database port 5432 atau volume proyek lain.
- [x] Terapkan 6 migrasi Prisma, termasuk `20261207000000_admin_auth_hardening` dan `20261207010000_ai_provider_integrations`; status akhir `Database schema is up to date`. Struktur sebelum migrasi AI memiliki 21 tabel dan 2 seed navigasi; migrasi AI menambah 2 tabel.
- [x] Buat satu akun Super Admin uji coba dengan hash sandi di database; login, akses dashboard, dan logout lokal berhasil (HTTP 200 masing-masing).
- [x] QA admin: login browser membuka dashboard; pencarian global menemukan data lintas modul, pusat bantuan dan aktivitas terbaru tampil, viewport 390px tanpa horizontal overflow.
- [x] Integration `test:admin`: login/session/logout, RBAC 403, reset sandi/revokasi sesi 401, rate limit 429, unggah PNG dan penolakan signature palsu, CRUD/publikasi portfolio ID/EN, fallback manual bilingual tanpa AI Gateway, pencarian/filter/paginasi, validasi consent dan bukti audit log, galeri/testimoni publik, arsip, knowledge base, leads, percakapan, serta Origin check.
- [x] Cleanup diverifikasi setelah pengujian terisolasi: nol record konten/knowledge/lead/conversation/user/audit/media tersisa dan berkas upload dihapus.
- [x] Uji validasi form akun kosong; browser menolak submit. CRUD role create/edit/delete berhasil dan role QA sementara tidak tersisa di DB.
- [x] Uji server-side RBAC dengan akun terisolasi tanpa izin konten (403); reset sandi melalui endpoint akses mencabut sesi lama (401).
- [x] Uji rate limit akun: 10 percobaan invalid dibalas 401 dan percobaan ke-11 dibalas 429; record bucket QA dihapus saat cleanup.
- [x] Browser + PostgreSQL E2E terisolasi: masing-masing 3 portofolio, galeri, dan testimoni diuji input ID/EN, gambar lokal, field kategori/urutan/status, edit, publish/draft/archive, filter/cari, dan sinkronisasi halaman publik ID/EN. Testimoni tanpa consent gagal dipublikasi. Query DB memeriksa isi terjemahan, status, relasi media, dan consent sebelum cleanup.
- [x] Navigasi diuji dari admin ke navbar publik ID/EN. Perilaku awal yang hardcoded diperbaiki; browser membuktikan label override tampil setelah disimpan. Label QA dan nilai seed yang sebelumnya terganti dipulihkan sesuai migrasi.
- [x] Knowledge base diuji dengan 3 entri bilingual: edit, aktif/nonaktif, cari, filter; DB memverifikasi terjemahan/status. Modul ini internal untuk chatbot dan bukan konten halaman publik.
- [x] Akses pengguna diuji melalui browser: role dengan izin, 2 akun, edit nama/role, nonaktifkan akun; tombol `Edit akun saya` kini membuka form email/sandi terbatas untuk Super Admin, tanpa kendali role/status. Integration QA memverifikasi sandi saat ini wajib benar, Origin asing ditolak, email/sandi baru tersimpan, role Super Admin tetap, sesi lama 401, login dengan kredensial baru berhasil, lalu seluruh akun QA/audit dibersihkan.
- [x] Konsultasi dan percakapan: 3 fixture lead/percakapan berisi pesan dan consent dibuat khusus QA di PostgreSQL karena layanan publik chatbot tidak aktif. Browser menguji pencarian/filter/status/detail/penghapusan riwayat; data QA dibersihkan. Intake publik dan AI live tetap BLOCKED tanpa secret provider.
- [x] Perbaiki race pencarian konsultasi: perubahan status yang berbarengan dengan pencarian sebelumnya dapat menampilkan respons daftar lama. Respons fetch kini memakai nomor urut request dan query aktif; alur status-update + pencarian di browser terverifikasi menampilkan hasil yang benar.
- [x] Integrasi AI diuji di dashboard pada jalur baca/status setelah Prisma Client digenerate ulang; konfigurasi tidak berisi provider/key dan tidak diubah. Uji koneksi/jawaban live tetap BLOCKED tanpa kredensial server.
- [x] Form PBG/SLF browser menyimpan permintaan ke konsultasi, tanpa membuka/mengirim pesan WhatsApp: uji browser berhasil dan data admin menampilkan rincian proyek. Query PostgreSQL mengonfirmasi `Lead.service`, lokasi, `projectDetails` JSONB, dan consent dengan sumber `pbg_slf_form`; QA menguji catatan, fungsi/status, lantai, luas, dan dokumen, lalu menghapus record. Mismatch nilai dropdown dengan validasi API dan client Prisma dev yang stale diperbaiki; server lokal direstart agar skema baru termuat.
- [x] Perbaiki panah “Halaman selanjutnya” dashboard yang sebelumnya hanya membuka Portofolio: sekarang nonaktif karena ringkasan tidak memiliki pagination. “Lihat semua” dan “Buat konten” mengarah ke modul Portofolio.
- [ ] Lengkapi browser E2E untuk seluruh aksi UI admin/chatbot. Bukti browser baru mencakup CRUD/status, gambar lokal, publikasi dan sync ID/EN untuk 3 CMS; filter/search/detail/status/penghapusan inbox; edit/deactivate knowledge; akses user/role; navigasi dari CMS; dan form PBG/SLF. Pagination UI tidak melewati halaman karena hanya 2–3 record QA; tidak semua kontrol/settings diuji. Pembuatan lead/conversation dilakukan lewat fixture DB, bukan chatbot publik karena provider tidak aktif.
- [ ] **BLOCKED — kredensial pemilik belum tersedia:** API key provider belum dipasang pada environment VPS/server; uji koneksi dan jawaban AI/terjemahan live serta Blob production belum dapat diverifikasi. CMS manual bilingual/fallback lokal tetap dapat digunakan tanpa AI.
- [x] Akar HTTP 500 portofolio ditemukan pada manifest klien Next.js yang stale saat dua locale dinamis dikompilasi dalam dev server lama. Setelah proses dev lama dihentikan, cache `.next-dev` dibersihkan dan server dijalankan ulang, kedua halaman publik ID/EN lulus integration test; production build juga lulus.
- [x] Matriks server-side seluruh permission diuji dengan akun terisolasi: hak yang sesuai mendapat akses, hak yang tidak sesuai ditolak; session revocation dan logout turut lulus.
- [x] Uji paralel rate limit dengan 14 alamat client berbeda pada satu akun QA: 10 permintaan menerima 401 dan 4 menerima 429; cleanup menghapus bucket QA. Race create konten dengan slug sama memberi satu 201/satu 409 dan tepat satu row, lalu konten QA diarsipkan/dibersihkan.
- [x] Tindak lanjut audit dependency: override transitive kompatibel untuk PostCSS, Effect, dan Zod; audit penuh serta production-only masing-masing melaporkan 0 vulnerabilities tanpa upgrade major.
- [x] Tambahkan `npm run test:admin` untuk integration workflow terisolasi; tidak menggantikan browser E2E penuh.
- [ ] Lengkapi pemeriksaan manual WCAG 2.2 AA untuk seluruh kontrol/halaman admin dan ukur layout shift/Core Web Vitals. Bukti yang tersedia: axe WCAG 2.2 A/AA tidak menemukan pelanggaran pada 32 halaman publik ID/EN; Playwright mengecek 32 rute × 6 viewport (360, 390, 768, 1024, 1440, 1920 CSS px) tanpa overflow; keyboard/focus diperiksa pada sampel.
- [x] Backup/restore lokal diuji di database QA terisolasi: arsip tervalidasi, 21 tabel dipulihkan, DB/arsip QA dibersihkan; tidak menyentuh database aktif.
- [x] Production build lokal dijalankan melalui `next start` di port QA terpisah; smoke final setelah perbaikan Kontak memberi 200 untuk `/id`, `/en`, Kontak ID/EN, PBG/SLF, dan login admin; dashboard anonim diarahkan 307 ke login. Server QA port 3100 dihentikan setelah pemeriksaan.
- [x] Perbaiki warning React duplicate-key pada aktivitas dashboard; `test:admin`, typecheck, lint, dan production build lulus setelah perubahan.
- [ ] **BLOCKED — provider dan keputusan pemilik belum tersedia:** uji provider AI/Blob, retensi/penghapusan terjadwal, backup otomatis/environment production, dan migrasi deployment setelah kredensial serta kebijakan bisnis disediakan.
- [!] Verifikasi penuh terakhir `scripts/verify-admin-workflows.mjs` mencapai PASS untuk uji perubahan kredensial Super Admin dan cleanup; proses kemudian berhenti pada assertion galeri publik (`/Galeri QA/`) yang tidak terkait dengan perubahan ini. Target ESLint dan typecheck untuk file yang diubah lulus.

Tidak ada commit atau deploy. Migration status lokal up-to-date; bukti restore lokal tidak menggantikan backup, restore, maupun disaster-recovery drill production.

### Verifikasi stabilitas lokal (2026-11-29)

- [x] Hentikan server dev ganda dan bangun ulang cache `.next-dev` setelah error webpack.
- [x] Tetapkan `npm run dev` ke port 3000 secara eksplisit agar tidak otomatis membuat server kedua di port lain ketika port tersebut terpakai.
- [x] Pemeriksaan HTTP setelah pemulihan: `/id`, `/en`, `/id/pricing`, `/id/portfolio`, `/id/gallery`, `/id/testimonials`, dan `/id/admin/login` mengembalikan 200.
- [x] Verifikasi login dan modul CMS melalui browser setelah pemulihan; API CRUD lokal dan publikasi ID/EN juga lulus integration test 2026-12-07.
- [ ] Konfigurasi AI Gateway dan object storage untuk menguji terjemahan serta unggahan production.

### Integrasi AI multi-provider (2026-12-07)

- [x] Registry endpoint resmi tetap untuk Gemini, OpenAI, Claude, DeepSeek, Groq, OpenRouter, xAI, Mistral, dan Vercel AI Gateway; model ID dapat dikonfigurasi tanpa URL bebas.
- [x] Fondasi migrasi rute layanan dan metadata pemakaian; panel Super Admin tidak menerima API key, status membaca environment server, dan perubahan pengaturan meminta autentikasi ulang.
- [x] Runtime chatbot/terjemahan menggunakan AI SDK, prompt terstruktur, batas token, timeout, failover terbatas, kuota terjemahan, dan estimasi biaya saat tarif dimasukkan.
- [x] Terapkan migrasi lokal dan cek `migrate status`; keenam migrasi sinkron.
- [x] Tes helper AES-GCM (round-trip, ciphertext tersembunyi, auth tag rusak ditolak, master key berbeda dari auth secret), redaksi PII, retry/failover maksimum dua provider × dua percobaan, lint, typecheck, integration `test:admin`, audit dependency (0 temuan), dan production build.
- [x] API Integrasi AI menolak GET anonim dengan HTTP 401 dan hanya mengembalikan status aman; test live tidak dilakukan.
- [ ] Uji provider live setelah pemilik memasang key provider sebagai secret environment VPS/server; status saat ini BLOCKED karena credential eksternal belum tersedia.

Editor JSON “Halaman publik” sudah dihapus dari UI admin; saat ini hanya editor label Navigasi yang tersedia. Pembaca override salinan halaman dan data yang telah tersimpan tetap ada di backend. Editor terstruktur untuk semua halaman belum selesai.

| Kebutuhan | Status | Bukti / pekerjaan tersisa |
|---|---|---|
| Premium UI publik, responsif, animasi | Baseline tersedia; palet 60/30/10 diterapkan | Pertahankan layout, tipografi, gambar, dan animasi yang telah disetujui. Warna utama limestone/ivory, hijau arsitektural, dan terracotta menjadi palet bersama. Verifikasi visual seluruh rute dan breakpoint masih tersisa. |
| Bilingual ID/EN | Form CMS satu sumber; terjemahan otomatis/fallback lokal tersedia | Portofolio, galeri, testimoni, dan Knowledge Base hanya meminta teks sumber Bahasa Indonesia. Versi English dibuat oleh provider pada rute translation bila terkonfigurasi; jika tidak, API menyimpan fallback Bahasa Indonesia. Credential live belum tersedia. |
| SEO optimization | Sebagian tersedia | Tinjau SEO halaman publik dan metadata dinamis untuk konten CMS. |
| Integrasi WhatsApp | CTA publik tersedia | Tambahkan konfigurasi admin dan handoff chatbot dengan pratinjau konteks serta tindakan pengguna. |
| Manajemen portofolio desain | Tersambung ke publik | Item terbit tampil di beranda dan daftar/detail portofolio. Halaman pembaca CMS menggunakan render per request supaya perubahan tidak menunggu deployment; terjemahan dan unggah live tetap menunggu konfigurasi provider. |
| Manajemen galeri | Tersambung ke publik | Item terbit dan gambar tampil pada halaman galeri dengan urutan nomor yang stabil. Render memakai request terbaru; verifikasi unggah live menunggu storage. |
| Manajemen testimoni | Tersambung ke publik | Query publik mensyaratkan consent; konsep editorial tetap ditandai sebagai ilustrasi. Halaman membaca konten saat request. |
| Salinan halaman publik | Terhubung sebagian | Salinan judul/intro, bagian tertentu, FAQ, harga, kartu galeri/cerita, dan beberapa CTA dapat dioverride lewat CMS PostgreSQL per locale. Perlu audit dan pemetaan semua blok halaman, navigasi/footer, dan konten artikel. |
| PostgreSQL | Aktif pada lokal | Migrasi dan login telah diverifikasi lokal; siapkan backup serta environment preview/production. |
| Login dan admin | Login dan API admin tersambung ke database lokal | Login, CRUD role/pengguna, seluruh pemeriksaan izin, reset sandi/revokasi sesi, Origin check, serta rate limit paralel multi-alamat telah diuji dengan data QA yang dibersihkan. Environment deployment dan trusted proxy production belum tersedia untuk uji live. |
| Dynamic role & permission | Pengelolaan akun/peran dan penerapan izin tersedia | Menu Akses pengguna: tambah/edit/nonaktifkan akun, reset sandi, tambah/edit/hapus peran, pemilihan izin modul. Peran Super Admin dilindungi; peran terpakai tidak dapat dihapus. API memeriksa izin PostgreSQL pada setiap request. Audit dan akses editor telah diuji lokal; review visual dan kontrol sesi setelah reset sandi masih tersisa. |
| AI customer service 24/7 | Runtime multi-provider tersedia; provider live belum teruji | Widget ID/EN, consent, pemilihan jawaban knowledge base, fallback WhatsApp, timeout, batas 20 permintaan/10 menit per hash alamat serta 500/hari global di PostgreSQL. Runtime memakai provider yang dipilih pada rute chatbot; belum diuji dengan credential asli. Pemilihan hanya mencakup 40 entri aktif terbaru, maksimal 3 jawaban. |
| Knowledge base perusahaan | Pengelolaan dan runtime lokal tersedia | Form satu sumber Indonesia dan runtime pemilihan jawaban tersedia; pemanggilan model langsung memerlukan provider terkonfigurasi. Evaluasi kualitas dan riwayat revisi terstruktur masih perlu dikerjakan. |
| Rekomendasi dan pengumpulan leads | Form tindak lanjut dari chat tersedia | Nama, telepon, lokasi umum, persetujuan terpisah dan bukti versi kebijakan. Rekomendasi bersumber knowledge base; kualitas pemilihan AI belum dievaluasi live. |
| Riwayat percakapan dan dashboard chatbot | Panel operasional dan API tersedia | Daftar berhalaman, filter status, detail pesan dengan pagination, perubahan status, dan penghapusan pesan dengan audit tersedia untuk Super Admin. Runtime chatbot dan izin operator dinamis belum selesai. |
| Privasi dan keamanan | Model consent dan audit disiapkan; kontrol operasional belum selesai | Terapkan minimisasi data, retensi/penghapusan, rate limit, backup, dan proteksi secret. |
| Kebijakan privasi publik | Naskah publik diperbarui | Halaman ID/EN menjelaskan data yang diberikan pengunjung, tujuan penggunaan, WhatsApp, dan cara meminta koreksi/penghapusan. Detail provider, database, serta mekanisme keamanan internal sudah dihapus dari naskah fallback dan halaman lokal telah ditinjau. Pemilik tetap perlu mengesahkan identitas pengelola data, masa retensi, dan kontak/prosedur penghapusan sebelum final. |
| Palet warna lintas halaman | Diterapkan lokal | Token bersama 60% limestone/ivory, 30% hijau arsitektural, dan 10% terracotta diterapkan pada halaman publik, admin, serta chatbot. Beranda, PBG/SLF, dan login admin telah ditinjau di localhost; belum semua rute dan breakpoint diperiksa satu per satu. |

## Keputusan dan Dependensi yang Perlu Ditentukan

Fondasi skema dapat dibuat tanpa server DB. Untuk menerapkan dan menguji migrasi, siapkan:

1. Provider database untuk preview/production serta kebijakan backup.
2. Provider object storage dan kebijakan batas/format unggah.
3. Provider/model AI, anggaran/batas pemakaian, dan kebijakan fallback.
4. Persetujuan privasi, data lead yang dikumpulkan, masa retensi, serta permintaan penghapusan.
5. Nomor WhatsApp resmi dan format ringkasan yang boleh diteruskan.
6. Domain publik production yang benar untuk `APP_URL`, canonical, sitemap, dan hreflang.

## Catatan Kondisi Sebelumnya

- Sebelum perubahan scope ini, typecheck dan production build pernah berhasil pada situs statis. Itu bukan verifikasi backend/admin/chatbot yang baru direncanakan.
- ESLint sebelumnya selesai dengan satu warning pemuatan font eksternal di layout.
- Konten desain dan galeri sebagian berupa referensi/visual konsep; bukan dokumentasi proyek klien.
- Hasil testimoni nyata hanya boleh diterbitkan setelah konten dan izin publikasi dikonfirmasi.

## Riwayat Pembaruan

### Runtime chatbot lokal (2026-11-29)

- [x] Widget ID/EN mengambang tanpa menggeser layout publik, notice privasi, status layanan, dan fallback WhatsApp.
- [x] API chat, cookie HttpOnly bertanda tangan, pemeriksaan origin, validasi pesan, timeout provider, dan pembatasan kuota persisten PostgreSQL.
- [x] AI memilih maksimal tiga sumber knowledge base aktif; jawaban menyalin isi sumber sehingga tidak menghasilkan klaim bisnis tambahan. Pemilihan sumber live belum diuji.
- [x] Permintaan dihubungi dengan persetujuan terpisah, penanganan kirim ulang tanpa lead duplikat, serta relasi ke percakapan.
- [x] Pratinjau pesan WhatsApp yang dapat diedit, handoff melalui tindakan pengguna, dan hapus riwayat sendiri. Data kontak dipertahankan terpisah sesuai notice.
- [x] 16 pemeriksaan API lokal lulus: origin, consent, ukuran pesan, cookie palsu, penyimpanan lead/consent, idempotensi, handoff, provider tidak tersedia, dan penghapusan riwayat. Data uji dibersihkan.
- [x] Chrome: buka panel, status provider belum aktif, dan pratinjau WhatsApp terverifikasi. Belum review breakpoint ponsel.
- [x] Migrasi rate limit diterapkan, Prisma generate/validate, TypeScript, lint target, dan production build lulus; satu warning font eksternal tetap ada.
- [ ] Kunci AI Gateway/Blob, uji provider asli, unggah production, evaluasi jawaban dan rekomendasi, serta retensi otomatis.

Tidak ada commit atau deploy. Seluruh PRD belum selesai; fitur yang bergantung layanan eksternal belum dicentang selesai.

### Role dan akun dinamis (2026-11-29)

- [x] Form akun/peran, sandi scrypt minimal 12 karakter, aktif/nonaktif, dan pemilihan izin.
- [x] Izin API content/media, leads, chat/knowledge, settings/pages, dan users diambil dari role PostgreSQL setiap request.
- [x] Editor dapat login; menu sesuai izin dan ringkasan privat Super Admin tidak dikirim ke akun editor.
- [x] 15 pemeriksaan integrasi lokal lulus: CRUD awal role/akun, login editor, konten diizinkan, leads/chat/users ditolak, role terpakai dilindungi, pencabutan izin aktif, akun Super Admin dilindungi, hash sandi tidak terekspos. Data uji dibersihkan.
- [ ] Uji runtime perubahan sesi dan rate limit login terhadap database yang kini aktif; migrasi sudah terpasang, tetapi alur E2E belum dijalankan.
- [ ] Review visual pengelolaan akses pada desktop/ponsel.

Runtime chatbot belum diterapkan pada tahap ini; credential AI Gateway dan Blob tetap belum tersedia. Tidak ada commit atau deploy.

### Panel percakapan (2026-11-29)

- [x] Daftar/detail riwayat PostgreSQL dengan pagination dan filter status.
- [x] Status OPEN/HANDED_OFF/RESOLVED dan penghapusan riwayat dengan audit transaksi.
- [x] Verifikasi API lokal: penolakan anonim 401, status tidak valid 400, origin asing 403, pembacaan admin, penyimpanan status, cascade pesan, dan audit (10 pemeriksaan lulus). Data uji dibersihkan.
- [x] TypeScript dan ESLint file terkait tanpa error.
- [ ] Pemeriksaan visual panel pada desktop/ponsel.
- [ ] Runtime chatbot publik dan izin operator dinamis.

Belum commit atau deploy. Tahap ini menyiapkan panel operasional; keseluruhan PRD belum selesai.

| Tanggal | Perubahan |
|---|---|
| 2026-12-07 | Form Portofolio, Galeri, Testimoni, dan AI Assistant/Knowledge Base disederhanakan menjadi satu input Bahasa Indonesia per teks, dengan English otomatis saat provider tersedia dan fallback ke sumber bila tidak. Saat edit, versi English tersimpan tetap dijaga jika sumber ID tidak berubah; sumber yang diubah diterjemahkan ulang. PRD diselaraskan. TypeScript, ESLint terarah, dan `git diff --check` lulus; regresi browser untuk UI satu-input masih perlu dijalankan. Tidak commit/deploy. |
| 2026-12-07 | Browser E2E dan query PostgreSQL per modul: 9 item CMS bilingual dengan gambar lokal, 3 knowledge entry, 3 akun uji + role, dan inbox terisolasi diverifikasi di admin/database; halaman publik ID/EN menampilkan hanya konten terbit. Uji consent gagal dengan benar. Perbaikan sinkronisasi label navbar dan race hasil pencarian lead diuji ulang. Status Integrasi AI dibaca tanpa mengubah key/provider; PBG/SLF ID/EN diperiksa. QA cleanup menghapus 9 konten, 3 KB, 3 lead, 2 conversation + 6 pesan, 3 user, 1 role, 6 aset/file upload, dan 33 audit; verifikasi sisa semua 0. Nilai seed navbar dipulihkan. TypeScript dan ESLint untuk komponen terkait lulus. Intake chatbot/provider, Blob production, dan UAT penuh tetap belum VERIFIED/BLOCKED. Tidak commit/deploy. |
| 2026-12-07 | UAT regresi terbaru: Playwright memeriksa 32 rute publik ID/EN pada 360/390/768/1024/1440/1920 CSS px (192 kombinasi) tanpa horizontal overflow; axe WCAG 2.2 A/AA menemukan 0 pelanggaran pada 32 halaman publik. Perilaku yang diuji mencakup menu mobile/Escape, pencarian, filter/accordion FAQ, pagination, CTA PBG/SLF, widget chat/Escape dan pemulihan fokus, login/password visibility, serta redirect dashboard anonim. Perbaikan kontras teks sekunder dan nama aksesibel diterapkan tanpa merombak layout/branding. `npm run lint`, `npm run typecheck`, `npm run db:validate`, `npm run test:admin`, `npm audit --audit-level=high` (0 temuan), dan `npm run build` lulus. Seluruh 14 kriteria PRD tetap dipetakan di atas; aksi UI setiap modul admin, pemeriksaan keyboard manual menyeluruh/CWV, dan provider/operasi production belum VERIFIED. Checklist rilis dibuat di `docs/production-readiness.md`. Tidak commit/deploy. |
| 2026-12-07 | Batch keamanan berdasarkan PRD: sesi admin memakai versi yang dapat dicabut pada halaman dan API; login diberi rate limit PostgreSQL per akun/alamat, respons kredensial generik, pembatasan ukuran body, cookie ketat, dan validasi origin. API mendapat header tanpa cache/proteksi MIME/framing/referrer; halaman memakai CSP nonce. Dashboard tidak menampilkan demo bila DB hilang. Prisma generate/validate, typecheck, full ESLint (0 error, 1 warning), build produksi, uji tanda tangan sesi dan alamat proxy, HTTP 403 origin asing/503 tanpa DB, HTTP 200+CSP pada `/id`, serta browser tanpa error console lulus. Pencarian source tidak menemukan DOM HTML sink/eval. PostgreSQL tidak dapat dijangkau sehingga migrasi auth dan alur DB belum diverifikasi. Teks isi dinaikkan ke 16px/1.6, focus indicator dan reduced-motion ditambahkan; visual browser tidak overflow pada viewport terukur 400/853/2133, bukan tepat 360–1920. Audit dependency otomatis belum dapat dijalankan. Belum commit/deploy. |
| 2026-11-27 | Scope awal disederhanakan menjadi situs presentasi tanpa admin, form, atau database. |
| 2026-11-27 | Website publik bilingual dan halaman testimoni ilustratif tersedia; visual konsep diberi label. |
| 2026-11-28 | Pemilik memutuskan memperluas produk: PostgreSQL, login/admin CMS, role/permission dinamis, manajemen media, serta AI customer service. PRD dan tracker diperbarui; implementasi belum dimulai. |
| 2026-11-29 | Prisma 7.10.1, skema, migrasi awal, dan PostgreSQL lokal disiapkan; migrasi diterapkan serta dicek statusnya. Tidak ada deploy atau commit. |
| 2026-11-29 | Login Super Admin, dashboard, dan API konten diverifikasi terhadap PostgreSQL lokal. CMS bilingual menyimpan konten dan audit log; data uji diarsipkan setelah pemeriksaan. |
| 2026-11-29 | Font login/admin memakai token publik, kontrol CMS dibesarkan; modul konsultasi, knowledge base, dan status integrasi ditambahkan. TypeScript dan ESLint target lulus. |
| 2026-11-29 | CMS diubah ke satu input Indonesia dengan terjemahan EN server-side via AI Gateway; file picker lokal dan endpoint unggah aman ditambahkan. Konten terbit disambungkan ke beranda/portofolio/galeri/testimoni. TypeScript, ESLint target, dan diff check lulus; live AI/Blob belum diuji karena environment belum memiliki key. |
| 2026-11-29 | Audit kesesuaian menemukan teks kebijakan privasi yang masih menyebut situs tanpa database. Halaman ID/EN diperbarui sesuai PostgreSQL, CMS, AI Gateway, object storage, serta WhatsApp. Inbox konsultasi dicatat sebagai modul admin tanpa intake publik hingga chatbot dibangun. |
| 2026-11-29 | Build lokal pertama mengungkap terlalu banyak koneksi PostgreSQL saat prerender. Prisma diubah menjadi singleton dengan pool 2 koneksi; halaman admin dan pembaca CMS dibuat render per request agar konten baru tidak menunggu deploy. Build berikutnya lulus (58 halaman statis, CMS/admin berjalan dinamis); tersisa satu warning font eksternal. |
| 2026-11-29 | Ditambah CMS salinan halaman publik: tabel/migrasi PostgreSQL, API berotorisasi dengan audit, editor JSON ID/EN, dan override salinan pada halaman utama serta halaman layanan, harga, portofolio, galeri, testimoni, kontak, FAQ, tentang, insight, privasi, dan ketentuan. Migrasi lokal diterapkan; typecheck, lint terkait, diff check, dan production build lulus (satu warning font eksternal tetap ada). Semua route publik utama diuji HTTP 200. Pemetaan semua section serta field editor yang lebih ramah masih dikerjakan; belum deploy atau commit. |
| 2026-11-29 | Label navbar publik dipindah dari komponen hardcoded ke CMS `navigation` PostgreSQL. Migrasi seed label Indonesia/Inggris diterapkan ke DB lokal; dashboard menyediakan field menu terstruktur. Desain, rute, dan ukuran navbar dipertahankan. Typecheck dan ESLint target lulus (satu warning font eksternal); verifikasi tampilan lokal tertahan karena SWC sandbox Windows tidak dapat mengakses path workspace. Belum deploy atau commit. |
| 2026-11-29 | Sesuai tinjauan kegunaan, editor “Halaman publik” yang menampilkan JSON template kosong dihapus. Modul admin kini khusus mengelola label navbar dua bahasa; data portofolio/galeri/testimoni tetap pada CMS masing-masing. TypeScript, ESLint target, dan production build lulus (satu warning font eksternal); belum deploy atau commit. |
| 2026-12-07 | Identitas dokumen diselaraskan menjadi Ruang Arsitek. PRD menambahkan halaman PBG/SLF, palet lintas halaman 60/30/10, dan kriteria privasi publik tanpa detail arsitektur internal. Halaman privasi ID/EN ditulis ulang untuk menjelaskan data pengunjung, tujuan penggunaan, WhatsApp, serta permintaan koreksi/penghapusan. Palet warna diterapkan pada publik, admin, dan chatbot; beberapa halaman ditinjau visual di localhost. `git diff --check` bersih. Typecheck belum dapat dijalankan karena shell tidak memiliki versi Node.js aktif. Belum commit atau deploy. |
| 2026-12-07 | Koneksi admin diperbaiki: Docker Desktop dijalankan, lalu dibuat container PostgreSQL khusus `ruang-arsitek-postgres` dan volume persisten baru pada localhost:5433 memakai kredensial lokal yang sudah ada. Container/volume proyek lain dan PostgreSQL 5432 tidak disentuh. Semua 5 migrasi Prisma diterapkan; `migrate status` menyatakan up-to-date. Kueri DB mengonfirmasi 21 tabel, 0 user, 0 role, dan 2 seed navigasi. Login pertama akan membuat Super Admin jika kredensial cocok dengan hash env; login valid belum diuji karena tidak memakai/menampilkan sandi plaintext. Belum commit atau deploy. |
| 2026-12-07 | Dibuat satu akun Super Admin uji coba menggunakan email terkonfigurasi dan sandi acak kuat; hanya hash sandi disimpan di PostgreSQL. Login API, pembukaan `/id/admin`, dan logout masing-masing berhasil HTTP 200. Sandi uji diberikan langsung kepada pemilik di chat. Belum commit atau deploy. |
| 2026-12-07 | QA dashboard admin lokal dengan Playwright: 8 modul tampil; GET portofolio/galeri/testimoni/navigasi/leads/percakapan/akses/knowledge merespons 200. Simpan label ID/EN, refresh/filter, dan CRUD role sementara berhasil; uji validasi akun kosong lolos. Panah pagination palsu dinonaktifkan, sedangkan “Lihat semua” dan “Buat konten” diuji mengarah ke Portofolio. Satu GET konten cold-load sempat 500 tetapi pengulangan 200 dan tidak terulang. Pencarian/bantuan/notifikasi adalah placeholder; simpan CMS/knowledge menunggu AI Gateway dan aksi leads/chat menunggu data riil. ESLint target, TypeScript, dan diff check lulus. Belum commit/deploy. |
| 2026-12-07 | Integrasi AI multi-provider: sembilan provider melalui AI SDK, endpoint resmi dipatok, key AES-256-GCM memakai master key server terpisah, panel Super Admin dengan reauth/same-origin/rate limit/audit, rute chatbot/terjemahan, retry/failover, batas token, estimasi biaya dari tarif konfigurasi, dan sanitasi pola PII. Migrasi `20261207010000_ai_provider_integrations` diterapkan; `migrate status` sinkron. Tes enkripsi/failover/redaksi, test:admin, GET anonim 401, full ESLint, TypeScript, `npm audit` (0), dan build produksi lulus. Environment lokal belum memiliki master key; uji API provider live BLOCKED. Tidak commit/deploy. |
| 2026-12-07 | Keputusan penyimpanan AI diperjelas sebelum deploy: API key tidak dikelola lewat UI atau PostgreSQL; dashboard hanya mengelola model/status/rute, runtime membaca secret environment server. Kode lama untuk enkripsi key dihapus dari jalur aktif, dokumen dan checklist disesuaikan. Kolom nullable dari migrasi sebelumnya dibiarkan tanpa penghapusan data. Uji provider live tetap BLOCKED sampai pemilik menambahkan secret pada VPS/hosting. Tidak commit/deploy. |

## Aturan Pembaruan

- Ubah status menjadi berjalan/selesai hanya setelah ada implementasi dan bukti pemeriksaan.
- Catat pemeriksaan yang benar-benar dijalankan; jangan menganggap hasil pemeriksaan historis sebagai bukti untuk fitur baru.
- Jangan merombak desain publik yang telah disetujui saat mengintegrasikan fitur backend.
- Jangan menghapus/mengklaim data atau testimoni nyata tanpa verifikasi dan izin.

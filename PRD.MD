# Product Requirements Document — Ruang Arsitek

**Produk:** Website premium arsitektur, interior, konstruksi, dan renovasi dengan layanan pelanggan AI<br>
**Platform:** Next.js, PostgreSQL, website responsif bilingual (Bahasa Indonesia dan English)<br>
**Status implementasi (2026-12-08):** PostgreSQL lokal, login, role/izin dinamis, dashboard, CMS, panel percakapan, dan runtime/widget chatbot tersedia pada kode lokal. Form CMS portofolio, galeri, testimoni, dan Knowledge Base memakai satu input sumber Bahasa Indonesia; versi English diterjemahkan otomatis bila provider tersedia dan fallback ke sumber bila tidak. CMS artikel insight dapat membuat, mengubah, menerbitkan, mengarsipkan, dan menampilkan artikel terbit dari PostgreSQL. Editor halaman memakai field/value per halaman dan locale; override footer serta privasi dibaca dari database dengan fallback bawaan. Integrasi AI multi-provider tersedia untuk Gemini, OpenAI, Claude, DeepSeek, Groq, OpenRouter, xAI, Mistral, dan Vercel AI Gateway; API key hanya berasal dari secret environment server/VPS, sedangkan dashboard mengelola model, status, rute chatbot/terjemahan, failover terbatas, dan metadata penggunaan. Credential provider live belum dikonfigurasi/diuji; unggahan production, retensi, serta sejumlah kriteria operasional belum terverifikasi. Palet 60/30/10 telah ditetapkan dan diterapkan; perubahan desain publik lain tetap memerlukan arahan pemilik.

**Status kualitas (2026-12-08):** Dependensi yang terpasang telah diaudit; tiga override transitive kompatibel menjaga major framework tetap sama dan `npm audit` menghasilkan 0 vulnerability. Production build, TypeScript, ESLint, validasi/migrasi Prisma, serta integration workflow admin lulus lokal. Uji rate limit paralel pada 14 alamat client menghasilkan sepuluh respons 401 dan empat 429 pada akun QA yang sama; record uji dibersihkan. Batch CMS terbaru memverifikasi artikel dan override footer ID/EN melalui database dan render publik; production build dan smoke route lulus. Backup/restore diuji pada database QA terisolasi; belum ada jadwal atau backup production. Masa retensi harus ditentukan pemilik sebelum purge otomatis diterapkan.

## 1. Ringkasan

Ruang Arsitek adalah website publik untuk memperkenalkan layanan dan portofolio studio, menerima calon klien melalui WhatsApp, serta menyediakan customer service AI 24/7. Pengelola menggunakan dashboard admin untuk memperbarui konten dan mengelola percakapan. PostgreSQL menyimpan akun dan hak akses, konten yang dikelola, leads, knowledge base, serta riwayat percakapan.

## 2. Tujuan

- Menyajikan pengalaman premium yang cepat, responsif, bilingual, dan mudah ditemukan melalui mesin pencari.
- Memudahkan calon klien memahami layanan, melihat karya, dan memulai konsultasi melalui WhatsApp atau chatbot.
- Memungkinkan pengelola memperbarui portofolio desain renovasi, galeri, dan testimoni tanpa perubahan kode.
- Menyediakan admin dan role/permission yang dinamis untuk operasional konten dan chatbot.
- Menjawab kebutuhan pelanggan sepanjang waktu dengan informasi perusahaan yang terjaga dan opsi eskalasi ke WhatsApp.

## 3. Pengguna dan Peran

- **Pengunjung/calon klien:** melihat informasi, menghubungi studio, dan bertanya kepada AI customer service.
- **Admin:** mengelola akun, peran dan izin, konten publik, knowledge base, leads, dan konfigurasi chatbot.
- **Editor konten:** mengelola media, portofolio, galeri, serta testimoni sesuai izin yang dimiliki.
- **Operator layanan:** meninjau leads dan riwayat percakapan serta mengambil alih konsultasi melalui WhatsApp.

Role dan izin harus dapat dikelola dari admin, mengikuti prinsip hak minimum. Akses admin wajib diautentikasi dan diperiksa di server, bukan hanya disembunyikan dari UI.

Status lokal (2026-12-07): PostgreSQL lokal aktif dan tujuh migrasi telah diterapkan. Menu Akses pengguna menyediakan manajemen akun/role, reset sandi akun non-protected, dan perubahan mandiri email/sandi Super Admin setelah sandi saat ini diverifikasi. Perubahan kredensial mencabut sesi dan meminta login ulang; bootstrap environment hanya berlaku sebelum akun Super Admin pertama ada. Login memakai pembatasan percobaan persisten per akun/alamat. Login/dashboard, CRUD API admin, sinkronisasi konten ID/EN, upload lokal, pencarian/filter/paginasi, serta cleanup data QA telah diuji. Pengujian seluruh interaksi UI, RBAC lintas role, reset/revokasi sesi E2E, provider AI dan object storage production masih terbuka. Tidak ada reset mandiri berbasis email.

## 4. Ruang Lingkup

### Website publik

- Halaman yang telah tersedia: beranda, layanan, desain renovasi/portofolio dan detail, hasil konstruksi, harga, galeri, testimoni, PBG/SLF, kontak, FAQ, tentang, insight, privasi, dan ketentuan.
- Bahasa Indonesia dan English pada halaman, navigasi, konten CMS, serta chatbot.
- SEO teknis dan editorial: metadata per locale, canonical/hreflang, sitemap, robots, data terstruktur yang sesuai, dan optimasi media/performa.
- CTA WhatsApp dengan nomor dan pesan yang dikonfigurasi pengelola.
- Widget AI customer service yang responsif dan mudah digunakan.

### Admin dan CMS

- Form login, logout, sesi aman, dan kontrol akses berbasis role/permission dinamis.
- Dashboard responsif untuk ringkasan konten, leads, percakapan, dan status chatbot.
- CRUD bilingual portofolio, galeri, testimoni, dan knowledge base dengan satu input sumber Bahasa Indonesia pada form admin. Saat disimpan, provider terjemahan yang dikonfigurasi membuat versi English; tanpa provider, teks Indonesia menjadi fallback sehingga penyimpanan tetap dapat dilakukan. Versi English yang sudah ada dipertahankan untuk field sumber yang tidak berubah saat edit.
- CMS untuk salinan halaman publik yang berubah tanpa mengubah layout: beranda, layanan, konstruksi, harga, galeri, testimoni, kontak, FAQ, tentang, insight, privasi, ketentuan, serta label navigasi. Konten per halaman dan locale disimpan di PostgreSQL; halaman memakai salinan bawaan sebagai fallback. Label navbar dapat dikelola melalui field Navigasi khusus di dashboard.
- CMS artikel insight: buat, edit, terbitkan, arsipkan, serta tampilkan daftar/detail artikel dari PostgreSQL. Artikel draft tidak boleh muncul pada halaman publik; konten bawaan hanya menjadi fallback saat tidak ada artikel CMS terbit.
- Unggah/pilih gambar, pratinjau, teks alternatif, keterangan, urutan, kategori, status draft/publikasi, dan penghapusan terkontrol. Simpan file media pada object storage; PostgreSQL menyimpan URL, metadata, dan relasi, bukan blob foto.
- Data testimoni (nama, kutipan, foto, persetujuan publikasi) hanya boleh diterbitkan setelah diverifikasi dan memperoleh izin.
- Konten berstatus terbit ditampilkan pada halaman publik terkait sesuai locale. Testimoni tanpa persetujuan publikasi tidak ditampilkan.
- Admin diberi tahu bahwa form memakai satu input Bahasa Indonesia, kapan versi English diterjemahkan otomatis, dan kapan fallback Bahasa Indonesia digunakan. Nama klien dan data konsultasi tidak dimasukkan ke permintaan terjemahan AI.
- Pengelolaan knowledge base: sumber informasi resmi, pertanyaan umum, layanan, aturan jawaban, locale, status aktif, dan pembaruan.
- Pengelolaan lead dan riwayat percakapan sesuai role, termasuk status tindak lanjut, ringkasan, waktu, dan jalur eskalasi.
- Konfigurasi kanal WhatsApp dan perilaku handoff tanpa mengekspos credential/provider secrets ke browser.

### AI Customer Service

Status implementasi lokal (2026-12-07): panel percakapan menerapkan izin `chat:manage`; daftar/detail, filter status, tindak lanjut, serta penghapusan riwayat dengan audit tersedia. Widget publik ID/EN dan API chat, consent, lead serta WhatsApp handoff sudah dibuat. Chatbot dan terjemahan dapat memakai rute provider yang diatur Super Admin secara terpisah; rute mendukung provider utama/cadangan dan paling banyak dua percobaan per provider. Chatbot tetap menggunakan knowledge base sebagai sumber jawaban dan menawarkan fallback konsultasi/WhatsApp. Kuota PostgreSQL membatasi permintaan. Provider live, evaluasi kualitas, retensi otomatis, serta konfigurasi production masih perlu diselesaikan.

- Melayani pertanyaan otomatis 24/7.
- Menjawab hanya berdasarkan knowledge base/informasi perusahaan yang disetujui; saat tidak yakin, menyatakan keterbatasan dan menawarkan konsultasi manusia.
- Memahami Bahasa Indonesia dan English serta mempertahankan bahasa yang dipakai pelanggan.
- Menjawab pertanyaan layanan, alur kerja, cakupan, harga yang disahkan, dan pertanyaan umum.
- Merekomendasikan layanan berdasar kebutuhan yang pelanggan sampaikan, tanpa membuat janji harga, jadwal, atau hasil yang tidak ada di sumber.
- Mengumpulkan data calon pelanggan secara bertahap dan transparan (misalnya nama, kanal kontak, lokasi umum, jenis kebutuhan, dan lingkup proyek). Persetujuan dan pemberitahuan privasi disampaikan sebelum data disimpan.
- Menawarkan pengalihan konsultasi ke WhatsApp dengan ringkasan yang pelanggan dapat tinjau. Jangan mengirim data ke WhatsApp tanpa tindakan/kehendak eksplisit pelanggan.
- Menyimpan riwayat percakapan untuk ditinjau operator dengan kebijakan akses, retensi, dan penghapusan yang ditetapkan.
- Dashboard menyediakan status layanan, pengelolaan knowledge base, daftar percakapan/leads, eskalasi, dan konfigurasi yang aman.

## 5. Batasan Desain

- **Desain website publik yang sekarang adalah baseline.** Palet warna menggunakan komposisi 60/30/10: warna dasar limestone/ivory, pendamping hijau arsitektural, dan aksen terracotta. Palet ini sudah diterapkan pada halaman publik, admin, dan chatbot. Jangan mengubah layout, tipografi, ukuran, foto, animasi, spacing, atau perilaku responsive tanpa arahan pemilik.
- Fitur publik baru (terutama widget chatbot) harus mengikuti visual yang telah ada dan ditempatkan tanpa menggeser atau merombak bagian yang sudah disetujui.
- Halaman login dan admin adalah permukaan baru: buat UI/UX premium, estetis, konsisten dengan identitas Ruang Arsitek, dan responsif di ponsel, tablet, dan desktop.
- Perubahan pada baseline publik hanya boleh dilakukan untuk integrasi yang diperlukan atau perbaikan bug; jaga tampilan tetap sama dan tinjau regresi visual setelah perubahan.

## 6. Teknologi dan Data

- Next.js App Router, TypeScript, React, dan next-intl yang sudah digunakan.
- PostgreSQL sebagai penyimpanan persisten. ORM/migrasi dipilih saat desain implementasi; skema dan migrasi harus dapat direproduksi.
- Entitas awal: pengguna, role, permission, relasi role-permission, konten/terjemahan, salinan halaman publik per locale, media dan relasi media, entri knowledge base, lead, percakapan/pesan, persetujuan privasi, konfigurasi integrasi, serta audit aktivitas admin.
- Penyimpanan foto menggunakan object storage yang dikonfigurasi, dengan validasi tipe/ukuran, nama aman, dan pemeriksaan akses.
- Provider AI opsional: Gemini, OpenAI, Claude, DeepSeek, Groq, OpenRouter, xAI, Mistral, dan Vercel AI Gateway. Setiap layanan dapat memiliki rute utama dan cadangan berbeda. API key tidak diinput melalui dashboard atau disimpan di PostgreSQL; pemilik memasangnya sebagai secret environment server/VPS (contoh: `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPSEEK_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `XAI_API_KEY`, `MISTRAL_API_KEY`, `AI_GATEWAY_API_KEY`). Dashboard Super Admin mengatur model, status, rute, dan uji koneksi tanpa menerima secret. Mutasi konfigurasi memerlukan role Super Admin, same-origin, rate limit, dan autentikasi ulang. Endpoint provider dipatok server; timeout, retry terbatas, batas token keluaran, serta estimasi biaya jika tarif model dimasukkan diterapkan. Gateway mendukung API key environment/OIDC dan `AI_GATEWAY_MODEL`. Detail setup dan batas operasional ada di [docs/ai-provider-integrations.md](./docs/ai-provider-integrations.md). Form CMS menggunakan satu sumber Bahasa Indonesia; versi English dibuat otomatis bila provider terjemahan aktif dan memakai fallback sumber bila tidak. Vercel Blob memerlukan `BLOB_READ_WRITE_TOKEN` pada production; development lokal dapat memakai `public/uploads/` yang dikecualikan dari Git. Jangan menyimpan secret di repository atau client bundle.
- Terapkan validasi input server-side, otorisasi setiap operasi, proteksi brute force/rate limit yang sesuai, pengelolaan sesi/cookie aman, dan sanitasi konten.
- Perubahan kredensial atau status akun mencabut sesi terdahulu; login membatasi percobaan secara persisten dan tidak membocorkan apakah akun terdaftar.
- Endpoint mutasi admin menolak origin yang tidak cocok atau tidak tersedia. API tidak boleh menyimpan response berisi sesi/data privat di cache.
- Terapkan security headers yang sesuai, termasuk CSP berbasis nonce untuk halaman dan proteksi framing/MIME/referrer; uji kompatibilitas CSP sebelum rilis.
- Simpan dan tampilkan data pribadi secara minimum. Tetapkan pemberitahuan, persetujuan, retensi/penghapusan, backup, serta prosedur pemulihan sebelum produksi.
- Halaman privasi publik menjelaskan data pengunjung, tujuan penggunaan, kanal berbagi, dan cara mengajukan permintaan privasi. Jangan tampilkan detail arsitektur internal, nama provider, skema database, atau mekanisme keamanan yang tidak perlu diketahui pengunjung.
- Aksesibilitas dan responsivitas: teks isi minimal 16px dengan line-height paragraf 1.5–1.7, keyboard/focus yang jelas, kontras WCAG 2.2 AA, serta uji viewport 360–1920px tanpa overflow atau layout shift.

## 7. Persyaratan Halaman dan Fitur

| Bagian | Persyaratan |
|---|---|
| Website publik | Pertahankan seluruh tampilan yang disetujui; seluruh halaman dan konten mendukung ID/EN. |
| Portofolio desain renovasi | CMS bilingual manual dengan terjemahan AI opsional dan fallback yang diberi tahu untuk item, gambar, kategori, slug, detail, dan publikasi; item terbit tampil pada beranda/daftar/detail. |
| Galeri | CMS untuk gambar perangkat, keterangan, kategori, urutan, alt text, terjemahan AI opsional dengan fallback, dan publikasi. |
| Testimoni klien | Pengelolaan kutipan/foto/nama beserta bukti persetujuan publikasi; bilingual manual dengan terjemahan AI opsional dan fallback, tampilkan hanya jika consent tercatat, dan pertahankan label ilustrasi aset konsep. |
| PBG / SLF | Halaman layanan menjelaskan perbedaan PBG dan SLF, dokumen awal, tahapan konsultasi, serta bahwa persyaratan akhir mengikuti kondisi bangunan dan ketentuan pemerintah daerah. Form konsultasi awal menyimpan data kontak, layanan, lokasi, kondisi proyek, dokumen tersedia, catatan, dan persetujuan ke inbox Konsultasi; pengiriman tidak membuka atau mengirim pesan WhatsApp otomatis. |
| Login dan admin | Login aman, dashboard responsif, role dan permission dinamis, pemeriksaan otorisasi pada server, dan audit perubahan penting. Super Admin dapat mengganti email/sandi miliknya sendiri setelah memverifikasi sandi saat ini; perubahan mencabut sesi dan mengharuskan login ulang, sedangkan pengelola lain tidak dapat mengubah akun Super Admin. |
| Chatbot | Widget bilingual 24/7, jawaban bersumber knowledge base, pengumpulan lead dengan persetujuan, riwayat, eskalasi WhatsApp, dan dashboard operasional. |
| WhatsApp | Tujuan dan teks pesan dikonfigurasi aman; handoff membawa konteks hanya setelah pelanggan memilih meneruskan. |
| SEO | Metadata per bahasa, URL yang konsisten, hreflang/canonical, sitemap, robots, dan performa media. |

## 8. Kriteria Penerimaan

1. Halaman publik mengikuti desain terakhir yang disetujui, termasuk palet 60/30/10; perubahan desain lain hanya dilakukan atas arahan pemilik.
2. Halaman publik dan konten CMS dapat dilihat dalam Bahasa Indonesia dan English.
3. Pengguna yang tidak login tidak dapat mengakses dashboard, API admin, atau operasi tulis.
4. Role/permission dapat dibuat atau diubah admin dan diterapkan pada setiap operasi server yang dilindungi.
5. Editor berizin dapat membuat, mengubah, mengurutkan, menerbitkan, dan mengarsipkan portofolio, galeri, testimoni, serta artikel insight beserta media/terjemahannya; perubahan CMS yang dipublikasikan tampil pada rute publik terkait.
6. Berkas media tersimpan pada object storage; database hanya menyimpan metadata/relasi dan tidak menerima tipe/ukuran berkas yang tidak diizinkan.
7. Chatbot menjawab dari knowledge base, mempertahankan locale, tidak mengarang fakta bisnis, serta menawarkan eskalasi ketika jawaban tidak tersedia.
8. Data lead hanya disimpan setelah persetujuan yang dapat dibuktikan; privasi, retensi, akses, dan penghapusan dapat dijalankan.
9. Riwayat chat dan status tindak lanjut terlihat hanya untuk role yang berwenang.
10. Handoff WhatsApp menampilkan tujuan/ringkasan yang akan dibagikan dan dipicu secara eksplisit oleh pengguna.
11. Secret, token AI, kredensial database, dan akses object storage tidak terekspos di repository atau bundle client.
12. Halaman privasi menerangkan praktik pengumpulan dan penggunaan informasi pengunjung tanpa mempublikasikan detail arsitektur internal yang tidak diperlukan.
13. Teks isi minimal 16px dan line-height paragraf 1.5–1.7; navigasi keyboard, focus indicator, kontras WCAG 2.2 AA, dan responsivitas 360–1920px telah diperiksa.
14. TypeScript, lint, build, pemeriksaan migrasi, pemeriksaan keamanan relevan, serta alur utama diuji dan hasil sebenarnya dicatat di `Monitor_Progress.md`.
15. Super Admin dapat mengelola model/status provider, status uji, rute utama/cadangan terpisah untuk chatbot dan terjemahan, serta estimasi penggunaan. API key hanya dibaca dari environment server dan tidak pernah dikirim ke dashboard/API response atau disimpan dalam database; integrasi live dilaporkan BLOCKED sampai pemilik memasang secret provider, sementara fallback tetap berfungsi.

## 9. Risiko dan Dependensi

- Pemilik perlu menentukan provider/model AI, batas biaya, object storage, konfigurasi WhatsApp resmi, admin awal, aturan retensi, dan kanal notifikasi/eskalasi.
- Jawaban chatbot berisiko tidak akurat; gunakan knowledge base terverifikasi, fallback, batasan jawaban, pemantauan, dan evaluasi berkala.
- Riwayat chat dan lead mengandung data pribadi; kebijakan privasi dan mekanisme persetujuan/penghapusan perlu siap sebelum fitur tersebut dipakai publik.
- Kredensial dan endpoint database/storage perlu disiapkan sebagai environment terpisah untuk lokal, preview, dan production.
- Harga, bukti proyek, identitas klien, dan testimoni harus diverifikasi sebelum dipublikasikan.
- Integrasi backend berpotensi mengubah perilaku halaman yang telah disetujui; regresi visual perlu ditangani sebagai kriteria rilis.

## 10. Tahapan Implementasi

1. **Fondasi dan keputusan dependensi:** ORM Prisma 7 + adapter PostgreSQL dipilih, model data dan migrasi awal disiapkan. Provider database aktif, penyimpanan media, provider AI, dan environment production masih perlu dikonfigurasi.
2. **Database dan keamanan:** model data, migrasi, validasi, sesi login, role/permission, audit log, serta admin awal yang aman.
3. **Admin dan CMS media:** dashboard responsif, pengelolaan bilingual portofolio/galeri/testimoni dan unggah media.
4. **AI customer service:** knowledge base, chat bilingual, persetujuan dan lead, riwayat, panel operasional, serta handoff WhatsApp.
5. **Integrasi dan rilis:** SEO konten dinamis, backup/retensi, verifikasi visual publik, uji keamanan dan alur, lalu deployment bertahap.

## 11. Definition of Done

- Kriteria penerimaan di atas lulus dan hasil pemeriksaannya tercatat.
- Login, admin/CMS, database, object storage, dan chatbot bekerja end-to-end dengan akses sesuai peran.
- Website publik tetap menggunakan desain baseline yang disetujui.
- Data pribadi dan secret ditangani sesuai kebijakan yang disepakati.
- Panduan konfigurasi, deployment, backup, dan operasional admin tersedia.

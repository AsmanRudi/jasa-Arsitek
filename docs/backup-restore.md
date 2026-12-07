# Prosedur backup dan restore PostgreSQL

Panduan ini untuk operasi lokal/QA dan persiapan production. Database production belum dikonfigurasi; jangan menjalankan prosedur QA pada production.

## Kebijakan akses

- Simpan dump di media terenkripsi dengan akses terbatas. Jangan mengunggah dump ke Git, ticket, atau chat.
- Folder `backups/` dikecualikan dari Git. Tetap pastikan hasil `git status` tidak memuat file dump sebelum berbagi perubahan.
- Jangan menaruh kata sandi koneksi di command line, log, atau dokumen. Konfigurasikan alias service PostgreSQL dan password file di luar repository; batasi ACL password file agar hanya akun operator yang dapat membacanya. Referensikan koneksi dengan alias service, bukan URL berisi password.
- Tetapkan jadwal, retensi, pemilik, enkripsi, lokasi salinan, serta uji pemulihan sebelum production. Tidak ada purge otomatis sampai pemilik menyetujui masa retensi data aplikasi dan backup.

## Backup

Gunakan `pg_dump` versi yang kompatibel dengan server dan format custom:

```powershell
New-Item -ItemType Directory -Force backups | Out-Null
$dump = "backups/ruang-arsitek-$(Get-Date -Format yyyyMMdd-HHmmss).dump"
pg_dump --dbname="service=ruang_arsitek_backup" --format=custom --no-owner --no-acl --file=$dump
```

Validasi arsip sebelum dipindahkan:

```powershell
pg_restore --list "backups/<nama-arsip>.dump"
```

## Restore QA yang aman

1. Buat database QA baru yang kosong dan terisolasi. Gunakan kredensial QA dari environment aman.
2. Tinjau daftar objek dengan `pg_restore --list`.
3. Restore ke database QA saja; jangan gunakan `--clean`, `--create`, atau URL production untuk uji.
4. Verifikasi jumlah tabel, migrasi Prisma, serta alur aplikasi yang diperlukan.
5. Hapus database QA setelah hasil dicatat dan konfirmasi bahwa database production tidak berubah.

Contoh setelah alias service `ruang_arsitek_restore_qa` dan password file menunjuk database QA kosong:

```powershell
pg_restore --no-owner --no-acl --dbname="service=ruang_arsitek_restore_qa" "backups/<nama-arsip>.dump"
```

Uji restore QA lokal yang tercatat pada 2026-12-07 membuat database sementara terpisah, memulihkan 21 tabel, memeriksa katalog, lalu menghapus database dan arsip QA. Ini bukan bukti backup terjadwal, enkripsi tersentral, pemulihan production, atau SLA pemulihan.

## Sebelum production

- Tentukan provider PostgreSQL, enkripsi dan kontrol akses backup, frekuensi backup, masa retensi, RPO/RTO, alarm kegagalan, serta pemilik proses.
- Uji pemulihan berkala pada environment terisolasi dan catat waktu serta hasil verifikasi.
- Pisahkan retensi backup dari retensi lead, percakapan, dan audit; tetapkan masing-masing bersama pemilik dan telaah privasi.

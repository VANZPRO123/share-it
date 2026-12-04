# Audit source Share It asli — paket staging 4 Desember 2026

## Berkas yang diperiksa

Paket `shareit-staging-source.zip` berisi:
- `apps-script/code.js` — 6.910 byte, 419 baris.
- `apps-script/index.html` — 43.137 byte, 2.662 baris.
- `apps-script/appsscript.json` — 204 byte.
- `README-STAGING.txt` — catatan paket.

Source backend menggunakan spreadsheet staging `1Wc6urI3_lQJQ2bx9tSbS5gAv-Yo93TCi94FwkIEki0A` dan sheet `Form Responses 1`. ID spreadsheet produksi tidak ditemukan di source staging yang diperiksa.

## Fungsi backend yang benar-benar ada

Hanya enam fungsi tingkat atas ditemukan:
- `doGet(e)`
- `getField(row, names)`
- `normalizeRow(row)`
- `getData()`
- `getKajianById(id)`
- `getDashboard()`

Tidak ditemukan implementasi `getCurrentUser`, `createKajian`, `updateKajian`, atau `deleteKajian`. Tidak ditemukan pemeriksaan token OAuth, verifikasi identitas, maupun pemeriksaan kepemilikan record. Karena itu, klaim autentikasi dan pembatasan edit/hapus yang belum pernah diuji tidak boleh dianggap sudah tersedia.

## Ketidakcocokan arsitektur yang harus diselesaikan

1. HTML memanggil `google.script.run` untuk `getData()` dan `getKajianById(id)`. Ini berjalan pada Apps Script HTML Service, bukan halaman statis GitHub Pages.
2. Worker saat ini mengizinkan nama metode `getCurrentUser`, `createKajian`, `updateKajian`, dan `deleteKajian`, padahal empat fungsi tersebut tidak ada di backend sumber.
3. Worker meneruskan request ke Apps Script, tetapi backend saat ini tidak memiliki handler API `doPost(e)` untuk menerima kontrak JSON Worker. Jadi Worker tidak dapat langsung menjadi bridge bagi backend ini.
4. `getData()` mengembalikan field `Email Address` dan `Timestamp` pada seluruh baris. Karena manifest menetapkan `ANYONE_ANONYMOUS`, data pribadi berpotensi terbuka bagi pengunjung anonim jika deployment staging dibuat demikian.
5. Manifest menjalankan Web App sebagai `USER_DEPLOYING` dan mengizinkan `ANYONE_ANONYMOUS`. Ini tidak boleh digunakan untuk data produksi atau data pribadi tanpa desain akses yang disetujui dan diuji.

## Dampak terhadap status migrasi

- Source ZIP sudah dapat diperiksa secara lokal.
- Integrasi source ke repository belum selesai.
- Source belum siap untuk deployment Worker + Pages.
- Belum ada bukti pengujian dua akun, kepemilikan, atau operasi tulis.
- Jangan mengaktifkan Pages staging dengan data pribadi sebelum backend dan kontrak API diperbaiki.
- Jangan merge PR atau melakukan cutover produksi.

## Urutan perbaikan yang disarankan

1. Commit tiga source file ke branch staging dengan pemeriksaan bahwa spreadsheet ID tetap staging.
2. Putuskan arsitektur: pertahankan HTML Service Apps Script untuk tahap pertama, atau migrasikan UI ke Pages dan ubah seluruh panggilan `google.script.run` menjadi `fetch()` ke Worker.
3. Rancang dan implementasikan `doPost(e)` serta allowlist metode yang cocok dengan backend; jangan izinkan metode yang belum ada.
4. Rancang autentikasi dan otorisasi server-side. Setiap operasi baca/tulis harus memiliki kebijakan privasi yang eksplisit; operasi update/delete harus memeriksa pemilik di server.
5. Hilangkan field email dari payload dashboard yang tidak membutuhkannya.
6. Jalankan tes kontrak, tes keamanan, dan acceptance dua akun pada spreadsheet uji sebelum deployment.

## Batasan

Audit ini adalah pemeriksaan statis atas file dalam ZIP. Tidak ada deployment, permintaan jaringan ke Apps Script, atau perubahan spreadsheet yang dilakukan.

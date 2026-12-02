# Share It — checklist deployment bertahap

## A. Apps Script uji
- [ ] Buat project Apps Script khusus pengujian.
- [ ] Pastikan `SPREADSHEET_ID` menunjuk spreadsheet uji dan `SHEET_NAME` adalah `Form Responses 1`.
- [ ] Tambahkan Script Property `GOOGLE_CLIENT_ID` dengan OAuth Web Client ID yang benar.
- [ ] Deploy sebagai Web App: execute as pemilik/deployer, akses Anyone (anonymous); operasi tulis tetap memerlukan verifikasi Google ID token di server.
- [ ] Salin URL deployment `/exec`; jangan masukkan URL produksi ke konfigurasi uji.
- [ ] Uji `doGet` dan `doPost` secara terpisah.

## B. Cloudflare Worker uji
- [ ] Buat Worker bernama `share-it-api`.
- [ ] Pasang `cloudflare-worker/worker.js`.
- [ ] Set `ALLOWED_ORIGIN=https://vanzpro123.github.io`.
- [ ] Set `APPS_SCRIPT_URL` ke URL `/exec` deployment uji.
- [ ] Jalankan `npm test`; tujuh pengujian lokal tersedia di `tests/worker.test.mjs`.
- [ ] Uji live redirect Apps Script ke `script.googleusercontent.com`.

## C. GitHub Pages
- [ ] Ganti `SHAREIT_API_URL` di `github-pages/index.html` dengan URL Worker uji.
- [ ] Pastikan OAuth client mengizinkan JavaScript origin `https://vanzpro123.github.io`.
- [ ] Aktifkan Pages hanya setelah source lengkap tersedia pada folder yang dipakai workflow.
- [ ] Uji login, baca data, tambah kajian, edit/hapus milik sendiri, dan penolakan edit/hapus lintas akun.
- [ ] Pastikan `ID KAJIAN` tetap dan statistik sesuai spreadsheet uji.

## D. Syarat sebelum produksi
- [ ] Semua pengujian A–C lulus dengan bukti nyata.
- [ ] Review hak akses, CORS, privasi data, dan error handling.
- [ ] Minta persetujuan eksplisit sebelum mengganti endpoint atau spreadsheet produksi.
- [ ] Simpan backup Apps Script dan spreadsheet sebelum cutover.
- [ ] Siapkan rollback ke URL Web App lama.

**Jangan merge PR atau aktifkan Pages saat `site/index.html` masih berupa halaman placeholder.**

# Share It — staging deployment checklist

## Batas migrasi saat ini
- Semua perubahan migrasi tetap di branch `migration-staging`.
- Branch staging tidak menerbitkan GitHub Pages produksi.
- URL Apps Script dan spreadsheet produksi tidak diubah.
- Kolom serta nilai `ID KAJIAN` wajib dipertahankan.

## 1. Apps Script staging
- [ ] Commit source Apps Script yang sudah ditinjau (`code.js`, `index.html`, `appsscript.json`).
- [ ] Pastikan `SPREADSHEET_ID` hanya menunjuk spreadsheet uji.
- [ ] Atur Script Property `GOOGLE_CLIENT_ID`.
- [ ] Deploy sebagai Web App uji dan verifikasi endpoint `/exec`.
- [ ] Uji login, baca data, tambah data, pembatasan edit/hapus berdasarkan pemilik.

## 2. Cloudflare staging
- [ ] Deploy `infrastructure/cloudflare-worker/worker.js` sebagai `share-it-api`.
- [ ] Set `ALLOWED_ORIGIN` ke origin Pages yang tepat.
- [ ] Set secret `APPS_SCRIPT_URL` ke URL `/exec` Apps Script uji.
- [ ] Verifikasi CORS preflight dan redirect JSON Apps Script.
- [ ] Pastikan Worker tidak mengarah ke produksi.

## 3. GitHub Pages staging
- [ ] Ganti halaman sementara `site/index.html` dengan UI Share It yang telah ditinjau.
- [ ] Hubungkan UI ke URL Worker staging.
- [ ] Verifikasi OAuth origin dan login.
- [ ] Jalankan seluruh pengujian end-to-end.

## 4. Gerbang cutover produksi
- [ ] Seluruh CI lulus.
- [ ] Pengujian manual staging lulus.
- [ ] Backup Apps Script dan spreadsheet tersedia.
- [ ] ID spreadsheet produksi serta pemetaan `ID KAJIAN` diverifikasi tetap sama.
- [ ] Persetujuan eksplisit diperoleh sebelum endpoint produksi diubah atau PR di-merge.
- [ ] Jalur rollback ke Web App Apps Script lama disiapkan.

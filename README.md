# Share It — KOMSI

Repositori pemulihan dan migrasi Share It. Semua perubahan migrasi dikerjakan pada branch `migration-staging`; branch `main` dan layanan produksi tidak diubah dalam tahap ini.

## Status migrasi

- API bridge Cloudflare Worker tersedia di `infrastructure/cloudflare-worker/`.
- Pengujian Worker tersedia di `tests/`.
- UI staging disajikan dari `site/index.html`.
- Deployment GitHub Pages hanya dipicu dari branch `main`; branch staging tidak menerbitkan situs produksi.
- Workflow Pages menolak UI yang masih berisi placeholder atau URL Worker yang belum diatur.
- Spreadsheet produksi dan ID KAJIAN produksi harus tetap dipertahankan.

## Pemeriksaan lokal

Gunakan Node.js 18 atau lebih baru:

```sh
npm test
npm run check
```

## Konfigurasi staging

1. Gunakan Apps Script khusus uji dan spreadsheet uji, bukan endpoint produksi.
2. Script Property Apps Script: `GOOGLE_CLIENT_ID` berisi OAuth Web Client ID yang digunakan UI.
3. Deploy Apps Script uji sebagai Web App, lalu simpan URL `/exec` sebagai secret Worker `APPS_SCRIPT_URL`.
4. Worker variable `ALLOWED_ORIGIN` harus sama persis dengan origin GitHub Pages.
5. UI harus menunjuk ke URL Worker staging dan OAuth client harus mengizinkan origin GitHub Pages.
6. Uji login, baca data, tambah, edit milik sendiri, penolakan edit milik orang lain, hapus milik sendiri, dan penolakan hapus milik orang lain.

## Perlindungan produksi

Jangan mengganti Spreadsheet ID produksi, menghapus/mengubah kolom `ID KAJIAN), mengganti endpoint produksi, merge PR, atau mengaktifkan deployment produksi sebelum seluruh pengujian end-to-end staging lulus dan ada persetujuan cutover eksplisit. Simpan backup sebelum cutover dan siapkan rollback ke Web App lama.


## Recent hardening
The staging Worker now enforces a 64 KiB request-body limit, rejects malformed JSON, limits chained redirects, and adds `nosniff` / `no-store` response headers. Regression tests cover oversized payloads, malformed JSON, and redirect chaining. See `docs/SECURITY-REVIEW.md` and `docs/VALIDATION-MATRIX.md`.

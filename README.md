# Share It — KOMSI

Repositori pemulihan dan migrasi Share It. Perubahan migrasi dilakukan pada branch `migration-staging`; layanan dan database produksi tidak diubah pada tahap staging.

## Status
- API bridge Cloudflare Worker berada di `infrastructure/cloudflare-worker/`.
- UI staging berada di `site/index.html`.
- Workflow GitHub Pages hanya menerbitkan dari `main` dan menolak konfigurasi UI/API yang masih placeholder.
- Workflow staging menjalankan pemeriksaan sintaks dan pengujian otomatis.
- Panduan data dan rollback tersedia pada `docs/DATA-CONTRACT.md` dan `docs/RELEASE-RUNBOOK.md`.

## Pemeriksaan lokal
Gunakan Node.js 18 atau lebih baru:

```sh
npm test
npm run check
```

## Konfigurasi staging
1. Gunakan project Apps Script dan spreadsheet khusus TEST.
2. Atur Script Property `GOOGLE_CLIENT_ID` sesuai OAuth Web Client ID UI.
3. Deploy Apps Script TEST dan simpan URL `/exec` sebagai Worker secret `APPS_SCRIPT_URL`.
4. Atur `ALLOWED_ORIGIN` ke origin UI staging secara persis.
5. Isi `SHAREIT_API_URL` pada UI dengan URL Worker staging.
6. Uji login, baca, tambah, edit milik sendiri, penolakan edit milik orang lain, hapus milik sendiri, dan penolakan hapus milik orang lain.

## Perlindungan produksi
Jangan mengganti spreadsheet produksi, mengubah ID KAJIAN historis, mengganti endpoint live, merge PR, atau mengaktifkan Pages sebelum seluruh pengujian end-to-end staging lulus dan ada persetujuan cutover eksplisit. Simpan backup dan siapkan rollback ke Web App lama.

## Status integrasi source
Paket lokal v0.3.3 berisi Apps Script, UI penuh, Worker, 32 tes, dan runbook. Source lengkap Apps Script dan UI tersebut belum seluruhnya committed ke branch ini; deployment staging belum dilakukan.
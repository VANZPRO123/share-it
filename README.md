# Share It — KOMSI

Repository untuk pemulihan dan migrasi aplikasi Share It.

## Status
- Source aplikasi sedang dipindahkan ke repositori.
- Folder infrastructure/cloudflare-worker berisi API bridge GitHub Pages ke Google Apps Script.
- Deployment belum dilakukan. Database produksi tidak disentuh.

## Konfigurasi
Atur secret APPS_SCRIPT_URL ke URL Web App Apps Script yang berakhiran /exec. Variabel ALLOWED_ORIGIN harus sama dengan origin GitHub Pages. Gunakan spreadsheet uji terlebih dahulu.

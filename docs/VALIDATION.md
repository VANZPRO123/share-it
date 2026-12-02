# Share It — hasil audit migrasi (2 Desember 2026)

## Yang sudah diperiksa secara lokal

- Sintaks JavaScript pada Apps Script, Cloudflare Worker, dan inline JavaScript halaman GitHub Pages lolos pemeriksaan Node.js.
- Pengujian backend dengan spreadsheet tiruan lolos untuk:
  - data publik tidak mengirim Email Address maupun Timestamp;
  - penanda canEdit hanya aktif untuk pemilik baris;
  - tambah kajian;
  - penolakan edit dan hapus lintas akun;
  - edit dan hapus oleh pemilik;
  - pembungkus respons JSON doPost.
- Pengujian Worker lolos untuk preflight CORS, penolakan origin yang tidak diizinkan, penolakan metode HTTP selain POST, allowlist operasi API, dan penerusan respons API.
- Nama sheet pada paket migrasi adalah `Form Responses 1`.
- Paket migrasi memakai Spreadsheet uji, bukan Spreadsheet produksi.

## Hal yang belum dibuktikan

- Belum ada deployment Apps Script/Cloudflare yang diuji langsung.
- Belum ada pengujian OAuth Google nyata dari origin GitHub Pages.
- Redirect ContentService dari Apps Script ke script.googleusercontent.com masih harus diuji melalui Worker.
- URL Worker pada frontend masih placeholder dan harus diganti setelah Worker benar-benar dibuat.
- Script Property `GOOGLE_CLIENT_ID` harus diisi pada proyek Apps Script uji.

## Keputusan rilis

Jangan gabungkan PR atau aktifkan GitHub Pages sebelum source UI lengkap ditempatkan di `site/index.html`, endpoint Worker dikonfigurasi, dan uji integrasi end-to-end lulus. Jangan mengganti Spreadsheet produksi tanpa persetujuan eksplisit.

## Arsitektur target

GitHub Pages (UI) → Cloudflare Worker (CORS/API bridge) → Apps Script Web App (validasi token dan operasi data) → Google Spreadsheet.

Spreadsheet produksi dan Web App lama tetap menjadi sistem aktif selama proses migrasi.

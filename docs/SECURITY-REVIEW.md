# Security review — Share It staging migration

## Status pemeriksaan

Review ini membedakan source yang benar-benar tersedia dari target arsitektur migrasi. Source asli dari ZIP staging telah diperiksa secara statis pada 4 Desember 2026.

## Proteksi Worker yang terlihat pada repository

- Exact Origin allowlist.
- Hanya POST dan CORS preflight yang diterima.
- API method allowlist.
- Maksimum 4 argumen.
- Batas request body 64 KiB.
- JSON malformed dan Content-Type yang tidak sesuai ditolak.
- URL upstream harus memakai HTTPS Google Apps Script `/macros/s/.../exec`.
- Redirect pertama hanya diterima ke `script.googleusercontent.com`; redirect berantai ditolak.
- Respons diberi `Cache-Control: no-store` dan `X-Content-Type-Options: nosniff`.

Proteksi transport ini tidak membuktikan bahwa backend upstream aman atau bahwa pengguna telah terautentikasi.

## Temuan source Apps Script dari ZIP staging

- Spreadsheet diarahkan ke spreadsheet uji, bukan spreadsheet produksi.
- Backend hanya memiliki `doGet`, `getData`, `getKajianById`, `getDashboard`, dan helper normalisasi.
- Tidak ditemukan `doPost`, verifikasi OAuth token, fungsi create/update/delete, atau pemeriksaan pemilik record.
- `getData()` mengembalikan `Email Address` dan `Timestamp` bersama data dashboard.
- Frontend memakai `google.script.run`; belum kompatibel langsung dengan halaman statis GitHub Pages + Worker.
- Manifest menetapkan `USER_DEPLOYING` dan `ANYONE_ANONYMOUS`.

## Risiko yang harus ditutup sebelum deployment

1. **Paparan data pribadi:** akses anonim + payload berisi email dapat membuka alamat email ke publik.
2. **Tidak ada autentikasi terverifikasi:** tidak ada bukti backend memvalidasi token atau mengikat permintaan ke identitas pengguna.
3. **Tidak ada otorisasi kepemilikan:** belum ada fungsi tulis maupun pembatasan edit/hapus berdasarkan pemilik.
4. **Kontrak API tidak cocok:** Worker mengizinkan metode yang belum ada di Apps Script dan Apps Script belum menyediakan handler `doPost`.
5. **Frontend tidak cocok dengan hosting statis:** pemanggilan `google.script.run` tidak tersedia di GitHub Pages.

## Gerbang keamanan wajib

- Tetapkan desain autentikasi yang diverifikasi server-side; jangan percaya email/owner yang dikirim browser.
- Terapkan otorisasi setiap operasi pada backend.
- Keluarkan email dan data pribadi lain dari respons publik.
- Sinkronkan allowlist Worker dengan metode backend yang benar-benar ada.
- Tambahkan tes negatif untuk token hilang/tidak valid dan akses lintas pemilik.
- Gunakan hanya spreadsheet serta Apps Script staging selama pengujian.
- Catat bukti pengujian dan lakukan review ulang sebelum menerima staging.

## Tidak dilakukan

Tidak ada perubahan pada spreadsheet produksi, Apps Script produksi, Cloudflare produksi, atau konfigurasi GitHub Pages produksi. Tidak ada klaim bahwa autentikasi atau pembatasan kepemilikan sudah lulus.

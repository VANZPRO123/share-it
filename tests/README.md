# Worker tests

Jalankan dengan Node.js 18 atau lebih baru:

```bash
node --test tests/worker.test.mjs
```

Cakupan: preflight CORS, origin asing, metode HTTP, allowlist API, konfigurasi deployment, redirect ContentService, dan respons upstream non-JSON.

Ini adalah pengujian lokal dengan mock fetch, bukan bukti integrasi live ke Google Apps Script atau Cloudflare.

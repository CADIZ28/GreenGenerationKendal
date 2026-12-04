# Green Generation Kendal — Pemilihan Ketua 2026

Situs pemilihan ketua Green Generation Kabupaten Kendal dengan hasil suara realtime.

- Domain: <https://greengenerationkendal.my.id>
- Frontend: Netlify
- Backend: Google Apps Script + Google Sheets
- Realtime: polling setiap 2 detik
- Satu NIA hanya dapat digunakan sekali; suara tidak dapat diubah
- Export hasil: CSV dan XLSX (3 sheet)
- Panel admin: `/admin/election` dengan login lama + `ADMIN_TOKEN` backend
- Mode maintenance ON/OFF dari panel admin; halaman `/maintenance.html` punya
  titik hijau admin di pojok untuk menyalakan atau mematikan mode ini

## Deploy

Konfigurasi Netlify ada di `netlify.toml`:

- Build command: `node scripts/build-netlify.mjs`
- Publish directory: `dist`
- Functions directory: `netlify/functions`

Environment variable yang wajib diisi di Netlify:

- `GOOGLE_APPS_SCRIPT_URL`
- `GG_ADMIN_KEY`

Instruksi lengkap setup Google Apps Script, Netlify, domain, dan pengujian ada di
[`README-SETUP.txt`](README-SETUP.txt).

## Keamanan

Repo ini harus tetap **private** karena `GOOGLE_APPS_SCRIPT.gs` memuat daftar nama
dan NIA peserta. Folder `dist` tidak dilacak Git dan dibuat ulang saat build;
hanya isi `dist` yang dipublikasikan sebagai situs.

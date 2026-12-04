# Green Generation Kendal — Pemilihan Ketua 2026

Situs pemilihan ketua Green Generation Kabupaten Kendal dengan hasil suara realtime.

- Frontend: **GitHub Pages** (statis)
- Backend: **Google Apps Script + Google Sheets**
- Realtime: polling setiap 2 detik langsung ke Apps Script
- Satu NIA hanya dapat digunakan sekali; suara tidak dapat diubah
- Export hasil: CSV dan XLSX (3 sheet)
- Panel admin: `/admin` dengan login lama + `ADMIN_TOKEN` Apps Script
- Mode maintenance ON/OFF dari panel admin; halaman `/maintenance.html` punya
  titik hijau admin di pojok untuk menyalakan atau mematikan mode ini
- Jadwal & countdown maintenance, pembukaan voting, dan penutupan voting

## Deploy GitHub Pages

Workflow ada di `.github/workflows/deploy-pages.yml`:

1. Buka repository GitHub > **Settings > Pages**.
2. Pada **Build and deployment > Source**, pilih **GitHub Actions** (bukan
   "Deploy from a branch"). Ini penting: mode branch ikut mempublikasikan
   `GOOGLE_APPS_SCRIPT.gs` yang berisi nama dan NIA peserta.
3. URL backend sudah terpasang sebagai default di `assets/gg-config.js`.
   Jika ingin memakai URL Web App lain, isi repository variable/secret
   `GOOGLE_APPS_SCRIPT_URL` di **Settings > Secrets and variables > Actions**;
   nilai itu akan menimpa default saat build.
4. Push ke branch `main` atau jalankan workflow **Deploy GitHub Pages** secara manual.
5. Situs tersedia di `https://cadiz28.github.io/GreenGenerationKendal/`.
   Kode mendeteksi base path `/GreenGenerationKendal` secara otomatis, jadi
   alamat itu maupun domain sendiri sama-sama berfungsi.

Build hanya menyalin file frontend ke `dist/`. Source backend, daftar NIA,
scripts, README, dan file Netlify lama tidak ikut dipublikasikan.

### Domain sendiri (opsional)

Untuk memakai `https://greengenerationkendal.my.id`:

1. Buat file `CNAME` di root repo berisi satu baris:
   `greengenerationkendal.my.id`
2. Di penyedia DNS, arahkan domain ke GitHub Pages:
   - Apex `greengenerationkendal.my.id` → A record GitHub Pages
     (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`)
   - `www` → CNAME ke `<username>.github.io`
3. Di **Settings > Pages > Custom domain**, isi domain tersebut dan aktifkan HTTPS.

Jangan mengaktifkan CNAME sebelum DNS siap jika masih ingin menguji alamat
`github.io`, karena GitHub Pages akan mengalihkan alamat `github.io` ke domain
kustom.

### Catatan paket GitHub

GitHub Pages untuk repository **private** membutuhkan paket GitHub Pro, Team,
atau Enterprise. Repository ini sebaiknya tetap private karena
`GOOGLE_APPS_SCRIPT.gs` memuat daftar nama dan NIA peserta. Yang dipublikasikan
hanya isi `dist/` (frontend tanpa daftar peserta).

Jika Pages masih memakai mode "Deploy from a branch", `_config.yml` mencegah
file backend/data peserta ikut terbit. Tetap disarankan pindah ke sumber
**GitHub Actions** agar hanya folder `dist/` yang dipublikasikan.

## Backend Apps Script

Instruksi lengkap setup Google Apps Script, Google Sheets, admin, maintenance,
countdown, domain, dan pengujian ada di
[`README-SETUP.txt`](README-SETUP.txt).

Ringkasan:

1. Buat Google Sheet khusus pemilihan.
2. Buka **Extensions > Apps Script**, salin seluruh `GOOGLE_APPS_SCRIPT.gs`.
3. Jalankan `setupGreenGeneration()`.
4. Salin `ADMIN_TOKEN` dari **Project Settings > Script Properties**.
5. Deploy sebagai **Web app** dengan akses **Anyone**, lalu salin URL `/exec`.
6. Isi URL itu sebagai `GOOGLE_APPS_SCRIPT_URL` di repository variable GitHub.

Frontend memanggil Apps Script langsung memakai POST sederhana
(`Content-Type: text/plain`) agar tidak memicu preflight CORS. Token admin
dikirim di body request, bukan di URL, dan hanya setelah admin memasukkannya.

## Keamanan

- Jangan commit `ADMIN_TOKEN` ke repository atau menaruhnya di file frontend.
- `GOOGLE_APPS_SCRIPT_URL` bukan rahasia, tetapi endpoint publik; validasi NIA
  dan pengecekan token tetap dilakukan di Apps Script.
- Validasi satu NIA satu suara dilakukan di server memakai `LockService`.
- Backup Google Sheet sebelum menekan **Kosongkan semua suara**.
- GitHub Pages tidak mendukung header keamanan kustom seperti Netlify
  (`_headers`). Jika header CSP/HSTS wajib, gunakan reverse proxy atau
  Cloudflare di depan domain.

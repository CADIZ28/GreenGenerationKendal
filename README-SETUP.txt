GREEN GENERATION — PEMILIHAN REALTIME (GITHUB PAGES + GOOGLE SHEETS)

FITUR YANG SUDAH DIPASANG
- Halaman publik /pemilihan menampilkan perolehan suara realtime (polling 2 detik).
- Satu NIA hanya bisa dipakai sekali. Setelah suara terkirim, NIA hangus di server.
- Ada peringatan + konfirmasi sebelum kirim: suara hanya sekali dan TIDAK DAPAT DIUBAH.
- Menu admin "Data Induk" (/admin/participants) berisi daftar NIA + nama resmi dari
  Google Sheet, status belum memilih/hangus, pencarian, import CSV/JSON, hapus NIA
  yang belum memilih, serta export CSV/XLSX data induk. Menu "Peserta" lama diganti
  dengan halaman ini.
- Panel admin /admin/election bisa:
  * buka/tutup voting,
  * melihat hasil realtime dan siapa yang sementara memimpin,
  * mengubah nomor & nama kandidat,
  * import NIA lewat CSV/JSON, melihat status "NIA hangus", dan menghapus NIA yang belum memilih,
  * mengosongkan seluruh suara (reset, NIA aktif kembali),
  * mengunduh XLSX dengan 3 sheet (Ringkasan, Suara Masuk, Daftar Pemilih)
    dan CSV berisi rincian satu baris per suara masuk.
- Mode maintenance ON/OFF dari panel admin. Saat aktif, pengunjung diarahkan ke
  /maintenance.html; titik hijau admin di pojok halaman maintenance dipakai untuk
  menyalakan atau mematikan mode ini.
- Panel admin Pemilihan punya bagian "Jadwal & countdown" untuk mengatur hitung
  mundur selesai maintenance, voting dibuka, dan voting ditutup (tanggal + jam).
- Saat SEMUA pemilih sudah memilih:
  * voting otomatis ditutup,
  * sheet FinalResults otomatis dibuat/diisi di Google Sheet,
  * tombol export muncul di panel admin.
- Semua data tetap tersimpan di Google Sheets: Voters, Votes, Candidates, Settings, FinalResults.

CATATAN REALTIME
Realtime di sini memakai polling 2 detik dari browser langsung ke Web App Google
Apps Script. Ini pilihan paling stabil untuk GitHub Pages + Google Sheets tanpa
server WebSocket tambahan. Artinya hasil muncul maksimal sekitar 2 detik setelah
suara masuk, bukan push instan.

LANGKAH SETUP BACKEND (WAJIB)
1. Buat Google Sheet baru khusus pemilihan (jangan pakai sheet lain yang penting).
2. Dari Google Sheet: Extensions > Apps Script.
3. Salin seluruh isi GOOGLE_APPS_SCRIPT.gs ke Code.gs (ganti kode lama).
4. Simpan, lalu jalankan fungsi setupGreenGeneration dan izinkan akses.
   Fungsi ini membuat sheet Voters, Votes, Candidates, Settings, FinalResults dan mengisi
   37 pemilih + 3 kandidat bawaan.
5. Buka Project Settings > Script Properties. Salin nilai ADMIN_TOKEN.
   Jangan bagikan token ini dan jangan menaruhnya di file frontend.
6. Deploy > New deployment > Web app.
   Execute as: Me. Who has access: Anyone. Deploy, lalu salin URL /exec.
7. Setiap kali GOOGLE_APPS_SCRIPT.gs diubah: Deploy > Manage deployments > Edit > New version.
   (New deployment juga boleh, tetapi URL /exec harus diperbarui di repository
   variable GOOGLE_APPS_SCRIPT_URL di GitHub.)

LANGKAH DEPLOY GITHUB PAGES
1. Upload folder ini ke repository GitHub. Jadikan repo PRIVATE karena
   GOOGLE_APPS_SCRIPT.gs memuat daftar nama dan NIA peserta.
2. Buka Settings > Pages. Pada Build and deployment > Source, pilih
   GitHub Actions (JANGAN "Deploy from a branch", karena mode branch ikut
   mempublikasikan GOOGLE_APPS_SCRIPT.gs berisi nama dan NIA peserta).
3. URL backend sudah terpasang sebagai default di assets/gg-config.js. Bila
   ingin memakai URL Web App lain, buka Settings > Secrets and variables >
   Actions lalu tambahkan GOOGLE_APPS_SCRIPT_URL (sebagai Variable atau Secret)
   berisi URL Web App /exec dari langkah backend. Nilai itu menimpa default.
   URL ini bukan rahasia. Token admin tetap hanya disimpan di Script Properties
   Apps Script dan tidak pernah ditulis ke file frontend.
4. Push ke branch main, atau buka tab Actions > Deploy GitHub Pages > Run workflow.
   Workflow .github/workflows/deploy-pages.yml akan:
   - menjalankan node scripts/build-pages.mjs,
   - menulis URL backend ke dist/assets/gg-config.js,
   - menyalin index.html menjadi 404.html sebagai fallback rute SPA,
   - menambahkan .nojekyll, lalu mengunggah folder dist/ ke GitHub Pages.
5. Setelah selesai, situs tersedia di:
   https://cadiz28.github.io/GreenGenerationKendal/
   Ganti "cadiz28" bila username GitHub berbeda. Kode mendeteksi base path
   /GreenGenerationKendal secara otomatis, jadi rute
   /admin, /pemilihan, /panduan, dan /maintenance.html tetap berfungsi.
6. Frontend memanggil Apps Script langsung. Pastikan deployment Web App
   disetel "Execute as: Me" dan "Who has access: Anyone".
   Request dikirim sebagai POST sederhana (Content-Type: text/plain) supaya
   tidak memicu preflight CORS yang tidak didukung Apps Script. Apps Script
   membalas lewat redirect ke script.googleusercontent.com yang mengizinkan
   CORS, jadi respons JSON bisa dibaca browser.

CATATAN PAKET GITHUB
GitHub Pages untuk repository PRIVATE membutuhkan paket GitHub Pro, Team,
atau Enterprise. Jika akun masih gratis, pilih salah satu:
- pindahkan daftar NIA dari GOOGLE_APPS_SCRIPT.gs ke Google Sheet saja, lalu
  hapus file backend dari repo dan jadikan repo public, atau
- gunakan repo public terpisah yang hanya berisi hasil build dist/, atau
- upgrade paket GitHub.
Jangan pernah commit ADMIN_TOKEN ke repository.

DOMAIN: https://greengenerationkendal.my.id (OPSIONAL)
Situs GitHub Pages juga bisa memakai domain sendiri:
1. Buat file CNAME di root repo berisi satu baris:
   greengenerationkendal.my.id
2. Di DNS (domain memakai Cloudflare), arahkan:
   - apex greengenerationkendal.my.id:
     A 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - www: CNAME ke <username>.github.io
   Saat verifikasi awal, gunakan mode DNS only (awan oranye dimatikan) atau
   pastikan Cloudflare tidak menimpa record GitHub Pages.
3. Di Settings > Pages > Custom domain, isi domain, klik Save, lalu aktifkan
   Enforce HTTPS setelah sertifikat siap.
4. Jangan mengaktifkan CNAME sebelum DNS siap jika masih ingin menguji alamat
   github.io, karena GitHub Pages akan mengalihkan github.io ke domain kustom.
Jika tidak memakai domain sendiri, jangan buat file CNAME; situs tetap berjalan
di alamat github.io dengan base path /GreenGenerationKendal.

CATATAN NETLIFY (LAMA)
File netlify.toml, _headers, _redirects, netlify/functions/, dan
scripts/build-netlify.mjs adalah sisa deployment Netlify. GitHub Pages tidak
memakainya dan file tersebut boleh dihapus setelah migrasi selesai. Jika masih
ingin memakai Netlify sebagai cadangan, isi environment variable
GOOGLE_APPS_SCRIPT_URL di Netlify; scripts/build-netlify.mjs akan menulis
konfigurasi yang sama ke dist/assets/gg-config.js.

LOGIN ADMIN
- Buka /admin.
- Username: Fahrel
- Password: CADIZAJA
- Setelah login, browser akan meminta "kunci admin backend". Isi dengan ADMIN_TOKEN
  dari Script Properties Apps Script.
- Kunci disimpan di sessionStorage hanya sampai tab/browser ditutup.
- Login lama tetap autentikasi sisi klien. Untuk keamanan produksi, ganti dengan
  auth server-side (Supabase Auth atau password admin di backend) bila situs
  dipakai publik luas.

MODE MAINTENANCE (ON/OFF)
- Buka panel admin /admin. Di header dashboard dan header halaman Pemilihan ada
  tombol "Maintenance".
- Tombol itu membuka halaman /maintenance.html.
- Di pojok kanan atas halaman maintenance ada titik hijau kecil (tombol admin
  tersembunyi). Klik titik itu, lalu masukkan
  ADMIN_TOKEN bila diminta. Gunakan tombol di panel itu untuk
  mengaktifkan atau menonaktifkan maintenance.
- Status maintenance disimpan di Google Sheet, sheet Settings, baris key = maintenance
  (TRUE/FALSE). Jadi berlaku untuk semua pengunjung, bukan hanya browser admin.
- Saat maintenance AKTIF, pengunjung di halaman utama dan /pemilihan otomatis
  diarahkan ke /maintenance.html. Panel /admin tetap bisa dibuka.
- Saat maintenance NONAKTIF, website tampil normal.
- Jika backend tidak bisa dihubungi, situs tetap tampil normal (tidak terkunci).
- PENTING: fitur ini butuh GOOGLE_APPS_SCRIPT.gs versi terbaru. Setelah file ini
  diperbarui, salin ulang seluruh isi GOOGLE_APPS_SCRIPT.gs ke Apps Script, lalu
  Deploy > Manage deployments > Edit > New version. Tanpa itu, tombol akan
  menampilkan pesan "Aksi tidak dikenal".
- Cache status maintenance di browser hanya 30 detik. Setelah toggle, pengunjung
  lain melihat perubahan paling lambat sekitar 30 detik kemudian.

COUNTDOWN / HITUNG MUNDUR
- Buka /admin > menu Pemilihan. Gulir ke bagian "Jadwal & countdown".
- Ada tiga jadwal (tanggal + jam, memakai waktu lokal perangkat admin):
  1. Selesai maintenance: tampil sebagai hitung mundur di halaman maintenance.
  2. Voting dibuka: tampil di halaman publik saat voting masih ditutup.
  3. Voting ditutup: tampil di halaman publik saat voting sedang dibuka.
- Kosongkan sebuah kolom untuk menyembunyikan hitung mundur terkait, lalu klik
  "Simpan jadwal". Tombol "Kosongkan jadwal" menghapus ketiganya.
- Countdown hanya informasi waktu. Untuk benar-benar membuka/menutup voting,
  tetap gunakan tombol "Buka voting" / "Tutup voting".
- Jadwal disimpan di Google Sheet, sheet Settings, baris key = maintenanceUntil,
  votingOpenAt, dan votingCloseAt (format ISO UTC). Berlaku untuk semua pengunjung.
- Butuh GOOGLE_APPS_SCRIPT.gs versi terbaru (aksi setCountdowns). Salin ulang file
  ke Apps Script lalu Deploy versi baru seperti pada bagian maintenance.

ALUR PESERTA
1. Peserta membuka /pemilihan.
2. Pilih kandidat, masukkan NIA, klik Kirim suara.
3. Muncul konfirmasi: suara hanya sekali dan tidak dapat diubah.
4. Setelah dikirim, NIA hangus. Peserta yang mencoba lagi akan ditolak server.
5. Perolehan suara publik dan admin diperbarui otomatis tiap 2 detik.

PENGUJIAN SEBELUM HARI-H
1. Buka panel admin, import 2–3 NIA uji.
2. Buka /pemilihan di dua browser/perangkat berbeda.
3. Kirim suara dari perangkat A, lihat perangkat B berubah dalam ±2 detik.
4. Coba kirim ulang dengan NIA yang sama: harus muncul pesan NIA sudah hangus.
5. Setelah semua NIA uji memilih: voting otomatis tertutup dan tombol export muncul.
6. Unduh XLSX, buka di Excel/Google Sheets, pastikan 3 sheet terisi.
7. Sebelum pemilihan sungguhan: kosongkan suara uji lewat panel admin (NIA aktif kembali),
   lalu import daftar NIA final.

CATATAN KEAMANAN & OPERASIONAL
- Jangan pernah menaruh ADMIN_TOKEN di HTML/JS frontend atau repository.
- Endpoint admin dilindungi dua lapis: login panel lama + ADMIN_TOKEN di Apps
  Script. Token dikirim di body request dan hanya setelah admin memasukkannya.
- Validasi satu NIA satu suara dilakukan di server memakai LockService, bukan hanya localStorage.
- Backup Google Sheet sebelum menekan "Kosongkan semua suara".
- File build lama tetap dipakai (patch pada assets/index-D8RoPNus.js). Jika suatu saat Anda
  punya source project asli, pindahkan perubahan ke source agar tidak perlu patch build lagi.
- Script patch tersimpan di scripts/:
  * scripts/build-backend.mjs  — membuat ulang GOOGLE_APPS_SCRIPT.gs
  * scripts/patch-bundle.mjs   — memasang patch ke bundle build (aman dijalankan berulang)
  Jalankan dengan: node scripts/build-backend.mjs lalu node scripts/patch-bundle.mjs.

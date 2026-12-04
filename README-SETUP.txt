GREEN GENERATION — PEMILIHAN REALTIME (NETLIFY + GOOGLE SHEETS)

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
Realtime di sini memakai polling 2 detik dari browser ke Netlify Function, lalu ke Google Apps Script.
Ini pilihan paling stabil untuk Netlify Functions + Google Sheets tanpa server WebSocket tambahan.
Artinya hasil muncul maksimal sekitar 2 detik setelah suara masuk, bukan push instan.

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
   (New deployment juga boleh, tetapi URL /exec harus diperbarui di Netlify.)

LANGKAH SETUP NETLIFY
1. Upload folder ini ke repository GitHub. Jadikan repo PRIVATE karena
   GOOGLE_APPS_SCRIPT.gs memuat daftar nama dan NIA peserta.
2. Di Netlify: Add new site > Import an existing project > pilih repo tersebut.
3. netlify.toml sudah mengatur:
   Build command: node scripts/build-netlify.mjs
   Publish directory: dist
   Functions directory: netlify/functions
   Script build hanya menyalin file frontend ke dist. Source backend, scripts,
   README, dan daftar NIA TIDAK ikut dipublikasikan ke web.
   Jangan pernah deploy folder root.
   Deploy manual hanya folder dist juga TIDAK cukup karena Netlify Function
   voting.mjs ada di netlify/functions. Untuk deploy tanpa GitHub, gunakan CLI:
     npx netlify-cli login
     node scripts/build-netlify.mjs
     npx netlify-cli deploy --prod --dir=dist --functions=netlify/functions
   Perintah itu mengunggah situs dari dist DAN function dari netlify/functions.
4. Site configuration > Environment variables, tambahkan:
   GOOGLE_APPS_SCRIPT_URL = URL Web App /exec dari langkah backend
   GG_ADMIN_KEY           = nilai ADMIN_TOKEN dari Script Properties
   Pastikan sama persis. Keduanya hanya dibaca di Netlify Function, bukan di browser.
5. Deploy ulang site setelah environment variable diisi.
6. Endpoint /.netlify/functions/voting hanya menerima POST, jadi jangan diuji
   dengan membuka URL itu langsung di browser. Gunakan panel admin setelah login.

DOMAIN: https://greengenerationkendal.my.id
Domain ini SUDAH mengarah ke Netlify dan tidak perlu diubah saat deploy baru:
- Situs Netlify: greengenerationkendal.netlify.app
- Apex greengenerationkendal.my.id: A 75.2.60.5 (Netlify)
- www.greengenerationkendal.my.id: CNAME ke greengenerationkendal.netlify.app,
  lalu diarahkan 301 ke apex.
- Nameserver domain: Cloudflare (trevor/anastasia.ns.cloudflare.com).
Setelah deploy, pastikan di Netlify > Domain management:
- greengenerationkendal.my.id terdaftar sebagai primary domain,
- HTTPS aktif,
- www tetap redirect ke apex.
Tidak ada perubahan kode yang diperlukan untuk domain. Jika situs Netlify dibuat
ulang dari repo baru, tambahkan lagi domain di Domain management dan ikuti nilai
DNS yang ditampilkan Netlify.

LOGIN ADMIN
- Buka /admin.
- Username: Fahrel
- Password: CADIZAJA
- Setelah login, browser akan meminta "kunci admin backend". Isi dengan ADMIN_TOKEN / GG_ADMIN_KEY.
- Kunci disimpan di sessionStorage hanya sampai tab/browser ditutup.
- Login lama tetap autentikasi sisi klien. Untuk keamanan produksi, ganti dengan auth server-side
  (Netlify Identity, Supabase Auth, atau password admin di backend) bila situs dipakai publik luas.

MODE MAINTENANCE (ON/OFF)
- Buka panel admin /admin. Di header dashboard dan header halaman Pemilihan ada
  tombol "Maintenance".
- Tombol itu membuka halaman /maintenance.html.
- Di pojok kanan atas halaman maintenance ada titik hijau kecil (tombol admin
  tersembunyi). Klik titik itu, lalu masukkan
  ADMIN_TOKEN / GG_ADMIN_KEY bila diminta. Gunakan tombol di panel itu untuk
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
- Endpoint admin dilindungi dua lapis: login panel lama + GG_ADMIN_KEY di Netlify + ADMIN_TOKEN di Apps Script.
- Validasi satu NIA satu suara dilakukan di server memakai LockService, bukan hanya localStorage.
- Backup Google Sheet sebelum menekan "Kosongkan semua suara".
- File build lama tetap dipakai (patch pada assets/index-D8RoPNus.js). Jika suatu saat Anda
  punya source project asli, pindahkan perubahan ke source agar tidak perlu patch build lagi.
- Script patch tersimpan di scripts/:
  * scripts/build-backend.mjs  — membuat ulang GOOGLE_APPS_SCRIPT.gs
  * scripts/patch-bundle.mjs   — memasang patch ke bundle build (aman dijalankan berulang)
  Jalankan dengan: node scripts/build-backend.mjs lalu node scripts/patch-bundle.mjs.

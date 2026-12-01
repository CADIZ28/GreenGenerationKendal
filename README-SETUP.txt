GREEN GENERATION — PERBAIKAN REAL-TIME VOTING

APA YANG DIPERBAIKI
- Pengiriman suara sekarang harus berhasil di server sebelum aplikasi mengonfirmasi suara.
- Google Sheets menjadi sumber data utama (bukan localStorage).
- Dashboard dan status voting mengambil data bersama dan polling setiap 4 detik.
- Validasi satu suara per nomor induk dilakukan di server dengan LockService.
- Daftar NIA/nama pemilih tidak dikirim ke endpoint publik; akses daftar lengkap dibatasi untuk admin.
- Admin: tambah pemilih, buka/tutup voting, dan reset suara melalui backend.

LANGKAH SETUP (WAJIB SEBELUM DEPLOY)
1. Buat Google Sheet khusus voting (disarankan spreadsheet baru agar data lama tidak tersentuh).
2. Dari Google Sheet itu, buka Extensions > Apps Script. Jika sudah ada kode, backup dahulu. Lalu salin isi GOOGLE_APPS_SCRIPT.gs ke Code.gs.
3. Simpan. Pilih fungsi setupGreenGeneration lalu klik Run dan berikan izin. Fungsi ini membuat sheet Voters, Votes, Settings dan mengisi daftar 37 pemilih yang sudah ada di ZIP asli.
4. Setelah setup selesai, buka Project Settings > Script Properties. Salin nilai ADMIN_TOKEN yang dibuat otomatis oleh setupGreenGeneration. Jangan bagikan nilai ini.
5. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy dan salin URL /exec. Jika mengubah kode Apps Script nanti, lakukan Deploy > Manage deployments > Edit > New version.
6. Di Netlify > Site configuration > Environment variables, tambahkan:
   GOOGLE_APPS_SCRIPT_URL = URL Web App /exec
   GG_ADMIN_KEY = nilai ADMIN_TOKEN dari Script Properties
   Pastikan nilainya sama persis. Jangan memasukkan token ke file frontend.
7. Saat membuka panel admin, setelah login dengan username/password lama, browser akan meminta kunci admin backend. Masukkan nilai ADMIN_TOKEN yang sama. Kunci disimpan di sessionStorage hanya untuk sesi tersebut.
8. Deploy situs melalui Git-connected deploy atau Netlify CLI agar folder netlify/functions ikut dibangun. Jangan hanya drag-and-drop folder assets statis. netlify.toml sudah disertakan.
9. Setelah deploy, uji dari dua perangkat/browser berbeda: pilih kandidat di perangkat A, tunggu maksimal 4 detik di dashboard perangkat B. Suara harus muncul di keduanya.

CATATAN PENTING
- File ZIP yang diterima adalah hasil build (hanya index.html + bundle JS/CSS), bukan source project asli. Patch ini memperbaiki bundle yang ada; perubahan desain tidak dimaksudkan.
- Login username/password lama yang ada di bundle masih autentikasi sisi-klien dan tidak cukup kuat untuk pemakaian resmi. Endpoint admin terpisah dilindungi ADMIN_TOKEN yang disimpan di Netlify dan Apps Script; jangan bagikan token ini.
- Jangan menguji dengan suara sungguhan sebelum setup backend selesai. Lakukan uji coba terkontrol terlebih dahulu.
- Backup Google Sheet sebelum menggunakan fitur kosongkan suara (clearVotes).

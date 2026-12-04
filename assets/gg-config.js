/* Konfigurasi backend untuk GitHub Pages.
   URL di bawah adalah Web App Apps Script yang dipakai situs publik.
   URL ini bukan rahasia (browser harus menghubunginya), tetapi token admin
   tetap hanya disimpan di Script Properties Apps Script.
   Saat deploy lewat GitHub Actions, scripts/build-pages.mjs menimpanya dengan
   repository variable GOOGLE_APPS_SCRIPT_URL bila variable itu diisi. */
window.GG_API_URL = "https://script.google.com/macros/s/AKfycbwlykA31JUyxyMnJ6V8OF8g-VMNAD2k7vS59lUfot-30kyuUugTsRiyKxlJemGjD8AteQ/exec";

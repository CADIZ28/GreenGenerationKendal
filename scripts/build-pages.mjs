// Menyiapkan folder publish GitHub Pages.
// Hanya file frontend yang disalin; source backend, daftar NIA, scripts,
// README, dan file Netlify lama tidak ikut dipublikasikan.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "dist");
const endpoint = (process.env.GOOGLE_APPS_SCRIPT_URL || "").trim();

if (endpoint && !/^https:\/\//i.test(endpoint)) {
  throw new Error("GOOGLE_APPS_SCRIPT_URL harus berupa URL https:// (Web App /exec).");
}

if (!endpoint) {
  const message =
    "GOOGLE_APPS_SCRIPT_URL belum diisi. Set repository variable tersebut di " +
    "GitHub > Settings > Secrets and variables > Actions > Variables.";
  if (process.env.CI) throw new Error(message);
  console.warn("PERINGATAN: " + message);
  console.warn("Build lokal tetap dibuat, tetapi API voting belum bisa dihubungi.");
}

const files = [
  "index.html",
  "maintenance.html",
  "favicon.svg",
  "logo.png",
  "manifest.webmanifest",
  "robots.txt",
];

const folders = ["assets", "gallery"];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const name of files) {
  const from = path.join(root, name);
  if (!fs.existsSync(from)) throw new Error("File wajib tidak ditemukan: " + name);
  fs.copyFileSync(from, path.join(out, name));
}

for (const name of folders) {
  const from = path.join(root, name);
  if (!fs.existsSync(from)) throw new Error("Folder wajib tidak ditemukan: " + name);
  fs.cpSync(from, path.join(out, name), { recursive: true });
}

// GitHub Pages project site menyajikan situs di /<repo>/. CSS hasil build bisa
// memakai url(/assets/...); ubah menjadi relatif terhadap file CSS supaya font
// tetap termuat di subfolder.
for (const name of fs.readdirSync(path.join(out, "assets"))) {
  if (!name.endsWith(".css")) continue;
  const cssPath = path.join(out, "assets", name);
  const css = fs.readFileSync(cssPath, "utf8");
  const next = css.replace(/url\(\/assets\//g, "url(");
  if (next !== css) fs.writeFileSync(cssPath, next, "utf8");
}

// Tulis konfigurasi API yang dipakai seluruh halaman.
const config = [
  "/* Dibuat otomatis oleh scripts/build-pages.mjs saat deploy GitHub Pages. */",
  "window.GG_API_URL = " + JSON.stringify(endpoint) + ";",
  "",
].join("\n");
fs.writeFileSync(path.join(out, "assets", "gg-config.js"), config, "utf8");

// GitHub Pages memakai 404.html sebagai fallback SPA. Isinya sama dengan
// index.html supaya rute seperti /admin dan /pemilihan tetap bisa dibuka.
fs.copyFileSync(path.join(out, "index.html"), path.join(out, "404.html"));

// Jangan biarkan Jekyll memproses file statis.
fs.writeFileSync(path.join(out, ".nojekyll"), "", "utf8");

// Domain kustom bersifat opsional. Jika file CNAME ada di root repo, ikutkan.
const cname = path.join(root, "CNAME");
if (fs.existsSync(cname)) {
  fs.copyFileSync(cname, path.join(out, "CNAME"));
}

console.log("Folder dist siap untuk GitHub Pages.");
console.log("API backend: " + (endpoint || "(belum diisi)"));

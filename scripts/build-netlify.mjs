// Menyiapkan folder publish Netlify. Source backend, daftar NIA, dan README
// sengaja TIDAK disalin supaya tidak bisa diunduh publik.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "dist");

// Pakai environment variable bila ada; jika tidak, pakai nilai default yang
// sudah di-commit di assets/gg-config.js.
function readDefaultEndpoint() {
  const file = path.join(root, "assets", "gg-config.js");
  if (!fs.existsSync(file)) return "";
  const content = fs.readFileSync(file, "utf8");
  const match = content.match(/window\.GG_API_URL\s*=\s*["']([^"']*)["']/);
  return match ? match[1].trim() : "";
}

const endpoint = (process.env.GOOGLE_APPS_SCRIPT_URL || readDefaultEndpoint()).trim();

if (!endpoint) {
  console.warn(
    "PERINGATAN: GOOGLE_APPS_SCRIPT_URL belum diisi. API voting tidak akan " +
      "bisa dihubungi dari hasil build Netlify ini."
  );
}

const files = [
  "index.html",
  "maintenance.html",
  "favicon.svg",
  "logo.png",
  "manifest.webmanifest",
  "robots.txt",
  "sitemap.xml",
  "_headers",
  "_redirects",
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

// Netlify juga memakai pemanggilan Apps Script langsung, sama seperti GitHub
// Pages. Tulis ulang konfigurasi dari environment variable.
const config = [
  "/* Dibuat otomatis oleh scripts/build-netlify.mjs. */",
  "window.GG_API_URL = " + JSON.stringify(endpoint) + ";",
  "",
].join("\n");
fs.writeFileSync(path.join(out, "assets", "gg-config.js"), config, "utf8");

console.log("Folder dist siap: hanya file frontend yang dipublikasikan.");
console.log("API backend: " + (endpoint || "(belum diisi)"));

// Menyiapkan folder publish Netlify. Source backend, daftar NIA, dan README
// sengaja TIDAK disalin supaya tidak bisa diunduh publik.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "dist");

const files = [
  "index.html",
  "maintenance.html",
  "favicon.svg",
  "logo.png",
  "manifest.webmanifest",
  "robots.txt",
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

console.log("Folder dist siap: hanya file frontend yang dipublikasikan.");

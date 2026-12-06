// Patch deterministik pada bundle hasil build (tanpa source asli).
// Aman dijalankan berulang: setiap perubahan hanya diterapkan jika penanda lama ditemukan.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const bundlePath = path.join(root, "assets", "index-D8RoPNus.js");
let code = fs.readFileSync(bundlePath, "utf8");

function replaceOnce(from, to, label) {
  const count = code.split(from).length - 1;
  if (count === 0) {
    console.log("LEWATI (sudah terpatch): " + label);
    return;
  }
  if (count !== 1) throw new Error(`${label}: ditemukan ${count} kecocokan, diharapkan 1.`);
  code = code.replace(from, to);
  console.log("PATCH: " + label);
}

replaceOnce(
  'const adminActions = new Set(["adminState","setVoting","addVoters","clearVotes"]);',
  'const adminActions = new Set(["adminState","setVoting","addVoters","removeVoter","setCandidates","setTitle","setMaintenance","setCountdowns","setDivisiPublic","clearVotes"]);',
  "daftar aksi admin",
);

// Bundle yang sudah terlanjur dipatch sebelumnya belum punya aksi countdown.
replaceOnce(
  'const adminActions = new Set(["adminState","setVoting","addVoters","removeVoter","setCandidates","setTitle","clearVotes"]);',
  'const adminActions = new Set(["adminState","setVoting","addVoters","removeVoter","setCandidates","setTitle","setMaintenance","setCountdowns","setDivisiPublic","clearVotes"]);',
  "tambah aksi countdown ke daftar admin",
);

// --- Migrasi Netlify -> GitHub Pages -------------------------------------

replaceOnce(
  'const response = await fetch("/.netlify/functions/voting", {',
  'const endpoint = (window.GG_API_URL || "").trim();\n  if (!endpoint) throw new Error("Backend belum dikonfigurasi: isi GOOGLE_APPS_SCRIPT_URL saat build GitHub Pages.");\n  const response = await fetch(endpoint, {',
  "endpoint Apps Script langsung",
);

replaceOnce(
  'headers: {"Content-Type":"application/json"},',
  'headers: {"Content-Type":"text/plain;charset=utf-8"},\n    redirect: "follow",\n    credentials: "omit",',
  "simple request tanpa preflight",
);

replaceOnce(
  'body: JSON.stringify({action, ...payload, ...(adminActions.has(action) ? {adminKey} : {})})',
  'body: JSON.stringify({action, ...payload, ...(adminActions.has(action) ? {token: adminKey} : {})})',
  "token admin untuk Apps Script",
);

replaceOnce(
  "Periksa deployment Netlify dan Apps Script.",
  "Periksa URL Web App Apps Script (GOOGLE_APPS_SCRIPT_URL).",
  "pesan error backend",
);

replaceOnce(
  "Masukkan kunci admin backend dari Netlify (GG_ADMIN_KEY):",
  "Masukkan kunci admin backend (ADMIN_TOKEN dari Apps Script):",
  "prompt kunci admin lama",
);

replaceOnce(
  "function Us(){return(0,N.jsxs)(On,{children:[",
  'function Us(){return(0,N.jsxs)(On,{basename:window.GG_BASE_PATH||"/",children:[',
  "basename router GitHub Pages",
);

replaceOnce(
  "src:`/logo.png`",
  'src:`${window.GG_BASE_PATH||""}/logo.png`',
  "path logo relatif terhadap base",
);

const galleryMarker = '${window.GG_BASE_PATH||""}/gallery/';
if (code.includes(galleryMarker)) {
  console.log("LEWATI (sudah terpatch): path galeri relatif terhadap base");
} else {
  const galleryCount = code.split("/gallery/").length - 1;
  code = code.split("/gallery/").join(galleryMarker);
  console.log("PATCH: path galeri relatif terhadap base (" + galleryCount + "x)");
}

replaceOnce(
  "window.location.href=`/maintenance.html`",
  'window.location.href=(window.GG_BASE_PATH||"")+`/maintenance.html`',
  "tombol maintenance mengikuti base path",
);

replaceOnce(
  'async function cs(){let e=await ggApi("adminState");return{totals:e.totals,roster:e.state.roster,isOpen:e.state.isOpen}}',
  'async function cs(){let e=await ggApi("adminState");return{totals:e.totals,roster:e.state.roster,candidates:e.state.candidates||[],votes:e.votes||[],isOpen:e.state.isOpen}}',
  "helper adminState",
);

replaceOnce(
  "window.setInterval(()=>{e()},4000);",
  "window.setInterval(()=>{e()},2000);",
  "polling realtime 2 detik",
);

replaceOnce(
  'async function ts(){return (await ggApi("state")).totals}',
  'async function ts(){let r=await ggApi("state"),c=(r.state&&r.state.candidates)||[];c.forEach(x=>{let y=R.find(z=>z.id===x.id);y&&(y.name=x.name||y.name,y.number=x.number||y.number)});return r.totals}',
  "sinkronisasi nama kandidat dari backend",
);

replaceOnce(
  'g=(0,_.useCallback)(async()=>{let[e,n]=await Promise.all([ts(),es()]);t(e),l(n)},[])',
  'g=(0,_.useCallback)(async()=>{let[e,n]=await Promise.all([ts(),es()]);t(e),l(n);let q=$o();if(q&&n){let z=await ggApi("checkVote",{nomorInduk:q.nomorInduk}).catch(()=>({voted:!0}));if(!z.voted){try{window.localStorage.removeItem(Uo)}catch{}r(null)}}},[])',
  "validasi ulang NIA yang direset admin",
);

replaceOnce(
  'sessionStorage.setItem(`GG_ADMIN_KEY`,t)}catch{}return{user:null,isAdmin:!0}}function Do(){',
  'sessionStorage.setItem(`GG_ADMIN_KEY`,window.prompt(`Masukkan kunci admin backend (ADMIN_TOKEN dari Apps Script):`)||``)}catch{}return{user:null,isAdmin:!0}}function Do(){',
  "login lama meminta kunci backend",
);

replaceOnce(
  'let k=window.prompt(`Masukkan kunci admin backend (ADMIN_TOKEN dari Apps Script):`);if(!k)throw Error(`Kunci admin backend wajib diisi untuk mengelola pemilihan.`);sessionStorage.setItem(`GG_ADMIN_KEY`,k.trim())',
  'sessionStorage.setItem(`GG_ADMIN_KEY`,window.prompt(`Masukkan kunci admin backend (ADMIN_TOKEN dari Apps Script):`)||``)',
  "perbaikan deklarasi pada blok try",
);

replaceOnce(
  'if($o())throw Error(`Perangkat ini sudah memberikan suara.`);',
  'if($o())throw Error(`NIA pada perangkat ini sudah hangus dan tidak dapat diubah.`);',
  "pesan NIA hangus",
);

replaceOnce(
  'S=async e=>{if(e.preventDefault(),!x)d(`Pilih salah satu kandidat terlebih dahulu.`);else{p(!0),d(``);',
  'S=async e=>{if(e.preventDefault(),!x)d(`Pilih salah satu kandidat terlebih dahulu.`);else if(!window.confirm(`Kirim suara untuk ${x.name} dengan NIA ${Ko(o)}? Suara hanya dikirim sekali dan TIDAK DAPAT DIUBAH.`))d(`Pengiriman dibatalkan. Periksa kembali pilihanmu.`);else{p(!0),d(``);',
  "konfirmasi sekali kirim",
);

replaceOnce(
  'Hitungan suara diperbarui langsung.`}',
  'Hitungan suara diperbarui tiap 2 detik. NIA hangus setelah dipakai dan suara tidak dapat diubah.`}',
  "teks realtime di hero",
);

replaceOnce(
  'children:`Boleh dengan spasi atau tanpa spasi. Yang penting semua angkanya benar.`}',
  'children:`NIA akan hangus setelah dikirim. Boleh dengan spasi atau tanpa spasi; pastikan angkanya benar.`}',
  "peringatan NIA di form",
);

replaceOnce(
  '`Satu suara per HP`]})',
  '`Sekali kirim, tidak dapat diubah`]})',
  "label trust form",
);

// Sembunyikan banner mode demo pada halaman pemilihan: datanya sudah di Google Sheets.
replaceOnce(
  'so&&(0,N.jsxs)(`span`,{className:`demo-chip`',
  'so&&n.pathname!==`/admin/election`&&(0,N.jsxs)(`span`,{className:`demo-chip`',
  "sembunyikan chip demo di pemilihan",
);

replaceOnce(
  'so&&(0,N.jsxs)(`div`,{className:`demo-banner`',
  'so&&n.pathname!==`/admin/election`&&(0,N.jsxs)(`div`,{className:`demo-banner`',
  "sembunyikan banner demo di pemilihan",
);

// Ganti komponen admin pemilihan lama dengan panel baru dari election-extra.js.
const startToken = "function fs(){let[e,t]=(0,_.useState)(null)";
const endToken = "function ps({data:e,actions:t})";
const start = code.indexOf(startToken);
const end = code.indexOf(endToken, start);
if (start >= 0 && end > start) {
  code = code.slice(0, start) + "function fs(){return window.GGAdminElection({});}" + code.slice(end);
  console.log("PATCH: panel admin pemilihan penuh");
} else if (code.includes("function fs(){return window.GGAdminElection({});}")) {
  console.log("LEWATI (sudah terpatch): panel admin pemilihan penuh");
} else {
  throw new Error("Komponen admin pemilihan tidak ditemukan.");
}

// Ganti halaman Peserta lama (data rekrutmen demo) dengan halaman Data Induk
// pemilih yang membaca roster resmi dari Google Apps Script.
const pesertaStart = "function ys({data:e,actions:t})";
const pesertaEnd = "var bs=[";
const dataIndukMarker = "function ys(){return window.GGAdminDataInduk({});}";
const pesertaIndex = code.indexOf(pesertaStart);
const pesertaEndIndex = code.indexOf(pesertaEnd, pesertaIndex);
if (pesertaIndex >= 0 && pesertaEndIndex > pesertaIndex) {
  code = code.slice(0, pesertaIndex) + dataIndukMarker + code.slice(pesertaEndIndex);
  console.log("PATCH: halaman peserta menjadi data induk");
} else if (code.includes(dataIndukMarker)) {
  console.log("LEWATI (sudah terpatch): halaman peserta menjadi data induk");
} else {
  throw new Error("Komponen peserta lama tidak ditemukan.");
}

replaceOnce(
  '{to:`/admin/participants`,label:`Peserta`,icon:Di}',
  '{to:`/admin/participants`,label:`Data Induk`,icon:Di}',
  "label menu data induk",
);

replaceOnce(
  'e.to===`/admin/participants`&&(0,N.jsx)(`small`,{children:i.candidates.length})',
  'e.to===`/admin/participants`&&null',
  "hapus jumlah peserta demo di sidebar",
);

// Tambahkan tombol menuju halaman maintenance di header dashboard admin.
replaceOnce(
  '(0,N.jsxs)(`div`,{className:`admin-page__date`,children:[(0,N.jsx)(sr,{size:16,strokeWidth:1.5}),Ii(new Date)]})',
  '(0,N.jsxs)(`div`,{className:`admin-page__actions`,children:[(0,N.jsxs)(`button`,{type:`button`,className:`button button--ghost`,onClick:()=>{window.location.href=(window.GG_BASE_PATH||``)+`/maintenance.html`},children:[`Maintenance`]}),(0,N.jsxs)(`span`,{className:`admin-page__date`,children:[(0,N.jsx)(sr,{size:16,strokeWidth:1.5}),Ii(new Date)]})]})',
  "tombol maintenance di dashboard admin",
);

// Ekspos dependensi React ke script tambahan, lalu akhiri file.
const bridge = [
  "",
  "/* === Jembatan untuk assets/election-extra.js === */",
  "window.GGReact=_;",
  "window.GGJSX=N;",
  "window.GGApi=ggApi;",
  "window.GGState=rs;",
  "window.GGParse=ss;",
].join("\n");
if (!code.includes("window.GGReact=_;")) {
  code = code.trimEnd() + "\n" + bridge + "\n";
  console.log("PATCH: jembatan script tambahan");
} else {
  console.log("LEWATI (sudah terpatch): jembatan script tambahan");
}

fs.writeFileSync(bundlePath, code, "utf8");
console.log("Bundle diperbarui: " + path.relative(root, bundlePath));

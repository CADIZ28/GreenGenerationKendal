/* Gerbang maintenance untuk halaman utama (index.html).
   Jika mode maintenance aktif di backend, pengunjung diarahkan ke /maintenance.html.
   Panel /admin sengaja dikecualikan supaya admin tetap bisa mengelola pemilihan. */
(function () {
  "use strict";

  var API_URL = typeof window.GG_API_URL === "string" ? window.GG_API_URL : "";
  var CACHE_KEY = "gg_maintenance_cache_v1";
  var CACHE_TTL = 30000;
  var base = window.GG_BASE_PATH || "";
  var path = window.location.pathname || "/";

  // Samakan path saat situs GitHub Pages berada di subfolder /nama-repo.
  if (base && (path === base || path.indexOf(base + "/") === 0)) {
    path = path.slice(base.length) || "/";
  }

  // /admin dan sub-rutenya selalu bisa dibuka.
  if (path === "/admin" || path.indexOf("/admin/") === 0) return;

  var root = document.documentElement;
  var settled = false;

  function reveal() {
    if (settled) return;
    settled = true;
    root.classList.remove("gg-maint-checking");
  }

  function toMaintenance() {
    settled = true;
    window.location.replace(base + "/maintenance.html");
  }

  function readCache() {
    try {
      var raw = window.localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.on !== "boolean") return null;
      if (Date.now() - Number(parsed.ts || 0) > CACHE_TTL) return null;
      return parsed;
    } catch (err) {
      return null;
    }
  }

  function writeCache(on) {
    try {
      window.localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ on: !!on, ts: Date.now() })
      );
    } catch (err) {
      /* localStorage bisa diblokir; abaikan. */
    }
  }

  function apply(on) {
    writeCache(on);
    if (on) toMaintenance();
    else reveal();
  }

  function check() {
    return fetch(API_URL, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "state" }),
      cache: "no-store",
      redirect: "follow",
      credentials: "omit",
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        if (!data || data.success === false) throw new Error("state gagal");
        var on =
          data.maintenance === true ||
          (data.state && data.state.maintenance === true);
        apply(on);
      });
  }

  if (!API_URL) {
    // Belum ada GOOGLE_APPS_SCRIPT_URL: jangan mengunci pengunjung.
    try {
      window.localStorage.removeItem(CACHE_KEY);
    } catch (err) {
      /* abaikan */
    }
    reveal();
    return;
  }

  var cached = readCache();

  if (cached && cached.on) {
    writeCache(true);
    toMaintenance();
    return;
  }

  if (cached) {
    // Status terakhir masih segar (nonaktif): tampilkan situs langsung,
    // lalu tetap cek ulang ke backend di latar belakang.
    reveal();
  } else {
    root.classList.add("gg-maint-checking");
  }

  var timer = window.setTimeout(reveal, 3500);

  check()
    .then(function () {
      window.clearTimeout(timer);
    })
    .catch(function () {
      window.clearTimeout(timer);
      // Gagal menghubungi backend: tampilkan situs supaya tidak terkunci.
      if (!cached) reveal();
    });
})();

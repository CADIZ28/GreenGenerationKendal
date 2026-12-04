/* Hitung mundur publik untuk jadwal voting.
   Menampilkan sisa waktu menuju voting dibuka (saat voting ditutup) atau
   voting ditutup (saat voting dibuka). Jadwal diatur dari panel admin. */
(function () {
  "use strict";

  var API_URL = typeof window.GG_API_URL === "string" ? window.GG_API_URL : "";
  var REFRESH_MS = 30000;

  var box = null;
  var els = null;
  var timer = null;
  var current = null;

  function isAdminPath() {
    var base = window.GG_BASE_PATH || "";
    var path = window.location.pathname || "/";
    if (base && (path === base || path.indexOf(base + "/") === 0)) {
      path = path.slice(base.length) || "/";
    }
    return path === "/admin" || path.indexOf("/admin/") === 0;
  }

  function parseDate(value) {
    if (!value) return 0;
    var time = new Date(value).getTime();
    return isNaN(time) ? 0 : time;
  }

  function pad(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function build() {
    if (box || !document.body) return;
    if (isAdminPath()) return;

    box = document.createElement("aside");
    box.className = "gg-countdown";
    box.hidden = true;
    box.setAttribute("aria-label", "Hitung mundur jadwal voting");

    var label = document.createElement("p");
    label.className = "gg-countdown__label";

    var grid = document.createElement("div");
    grid.className = "gg-countdown__grid";

    var units = [
      { key: "days", name: "Hari" },
      { key: "hours", name: "Jam" },
      { key: "minutes", name: "Menit" },
      { key: "seconds", name: "Detik" },
    ];

    var values = {};

    units.forEach(function (unit) {
      var cell = document.createElement("div");
      cell.className = "gg-countdown__unit";

      var strong = document.createElement("strong");
      strong.textContent = "00";

      var span = document.createElement("span");
      span.textContent = unit.name;

      cell.appendChild(strong);
      cell.appendChild(span);
      grid.appendChild(cell);
      values[unit.key] = strong;
    });

    var note = document.createElement("p");
    note.className = "gg-countdown__note";

    box.appendChild(label);
    box.appendChild(grid);
    box.appendChild(note);
    document.body.appendChild(box);

    els = { label: label, note: note, values: values };
    timer = window.setInterval(tick, 1000);
  }

  function hide() {
    current = null;
    if (box) box.hidden = true;
  }

  function tick() {
    if (!box || !els || !current) return;
    if (isAdminPath()) {
      box.hidden = true;
      return;
    }

    var target = current.target;
    var diff = target ? target - Date.now() : 0;
    if (diff < 0) diff = 0;

    var days = Math.floor(diff / 86400000);
    var hours = Math.floor((diff % 86400000) / 3600000);
    var minutes = Math.floor((diff % 3600000) / 60000);
    var seconds = Math.floor((diff % 60000) / 1000);

    els.values.days.textContent = pad(days);
    els.values.hours.textContent = pad(hours);
    els.values.minutes.textContent = pad(minutes);
    els.values.seconds.textContent = pad(seconds);

    if (target && diff <= 0) {
      if (current.mode === "open") {
        els.label.textContent = "WAKTU PEMBUKAAN TIBA";
        els.note.textContent = "Menunggu admin membuka voting. Muat ulang halaman untuk melihat status terbaru.";
      } else if (current.mode === "close") {
        els.label.textContent = "WAKTU VOTING BERAKHIR";
        els.note.textContent = "Menunggu admin menutup voting. Muat ulang halaman untuk melihat status terbaru.";
      }
      box.classList.add("is-ended");
    }

  }

  function show(mode, label, note, target) {
    if (!els) return;
    current = { mode: mode, target: target };
    box.classList.toggle("is-ended", mode === "ended");
    els.label.textContent = label;
    els.note.textContent = note || "";
    box.hidden = false;
    tick();
  }

  function apply(data) {
    if (!data || data.success === false) {
      hide();
      return;
    }

    var state = data.state || {};
    if (state.maintenance === true || data.maintenance === true) {
      hide();
      return;
    }

    var now = Date.now();
    var openAt = parseDate(state.votingOpenAt);
    var closeAt = parseDate(state.votingCloseAt);
    var isOpen = state.isOpen === true;

    if (isOpen) {
      if (closeAt && closeAt > now) {
        show(
          "close",
          "VOTING DITUTUP DALAM",
          "Gunakan hak pilihmu sebelum waktu berakhir.",
          closeAt
        );
      } else if (closeAt) {
        show(
          "ended",
          "WAKTU VOTING TELAH BERAKHIR",
          "Menunggu admin menutup voting. Muat ulang halaman untuk melihat status terbaru.",
          now
        );
      } else {
        hide();
      }
      return;
    }

    if (openAt && openAt > now) {
      show(
        "open",
        "VOTING DIBUKA DALAM",
        "Siapkan nomor induk (NIA) kamu. Voting dibuka sesuai jadwal.",
        openAt
      );
    } else if (openAt) {
      show(
        "ended",
        "WAKTU PEMBUKAAN TIBA",
        "Menunggu admin membuka voting. Muat ulang halaman untuk melihat status terbaru.",
        now
      );
    } else {
      hide();
    }
  }

  function load() {
    if (!API_URL) {
      hide();
      return;
    }
    fetch(API_URL, {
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
      .then(apply)
      .catch(function () {
        hide();
      });
  }

  function start() {
    build();
    if (!box) return;
    load();
    window.setInterval(load, REFRESH_MS);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") load();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();

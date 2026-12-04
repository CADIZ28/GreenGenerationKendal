/* Halaman maintenance: partikel, tombol, dan panel admin untuk
   mengaktifkan / menonaktifkan mode maintenance di backend. */
(function () {
  "use strict";

  var API_URL = typeof window.GG_API_URL === "string" ? window.GG_API_URL : "";
  var CACHE_KEY = "gg_maintenance_cache_v1";
  var KEY_NAME = "GG_ADMIN_KEY";
  var ADMIN_ACTIONS = { setMaintenance: true };

  var els = {
    particles: document.getElementById("particles"),
    status: document.getElementById("ggMaintStatus"),
    reload: document.getElementById("ggReload"),
    live: document.getElementById("ggLive"),
    top: document.getElementById("ggTop"),
    open: document.getElementById("ggAdminOpen"),
    modal: document.getElementById("ggMaintModal"),
    state: document.getElementById("ggMaintState"),
    copy: document.getElementById("ggMaintCopy"),
    notice: document.getElementById("ggMaintNotice"),
    toggle: document.getElementById("ggMaintToggle"),
    close: document.getElementById("ggMaintClose"),
    countdown: document.getElementById("ggCountdown"),
    cdLabel: document.getElementById("ggCountdownLabel"),
    cdNote: document.getElementById("ggCountdownNote"),
    cdDays: document.getElementById("ggCdDays"),
    cdHours: document.getElementById("ggCdHours"),
    cdMinutes: document.getElementById("ggCdMinutes"),
    cdSeconds: document.getElementById("ggCdSeconds"),
  };

  var current = null;
  var busy = false;
  var countdown = { target: 0, timer: 0 };

  /* ---------- Util ---------- */

  function readKey() {
    try {
      return window.sessionStorage.getItem(KEY_NAME) || "";
    } catch (err) {
      return "";
    }
  }

  function writeKey(value) {
    try {
      window.sessionStorage.setItem(KEY_NAME, value);
    } catch (err) {
      /* sessionStorage bisa diblokir; abaikan. */
    }
  }

  function clearKey() {
    try {
      window.sessionStorage.removeItem(KEY_NAME);
    } catch (err) {
      /* abaikan */
    }
  }

  function writeCache(on) {
    try {
      window.localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ on: !!on, ts: Date.now() })
      );
    } catch (err) {
      /* abaikan */
    }
  }

  function api(action, payload) {
    if (!API_URL) {
      return Promise.reject(
        new Error(
          "Backend belum dikonfigurasi. Isi GOOGLE_APPS_SCRIPT_URL saat build GitHub Pages."
        )
      );
    }

    var body = Object.assign({ action: action }, payload || {});
    if (ADMIN_ACTIONS[action]) body.token = readKey();

    return fetch(API_URL, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
      cache: "no-store",
      redirect: "follow",
      credentials: "omit",
    }).then(function (res) {
      return res
        .json()
        .catch(function () {
          return {};
        })
        .then(function (data) {
          if (!res.ok || data.success === false) {
            var error = new Error(
              data.message || "Permintaan gagal (" + res.status + ")."
            );
            error.status = res.status;
            throw error;
          }
          return data;
        });
    });
  }

  /* ---------- Partikel ---------- */

  if (els.particles) {
    var particleCount = window.innerWidth < 600 ? 25 : 65;

    for (var i = 0; i < particleCount; i += 1) {
      var p = document.createElement("span");
      p.className = "particle";
      p.style.left = Math.random() * 100 + "%";
      p.style.animationDuration = 8 + Math.random() * 18 + "s";
      p.style.animationDelay = -Math.random() * 20 + "s";
      p.style.opacity = Math.random() * 0.8;

      var size = 1 + Math.random() * 3;
      p.style.width = size + "px";
      p.style.height = size + "px";

      els.particles.appendChild(p);
    }
  }

  /* ---------- Tombol halaman ---------- */

  if (els.reload) {
    els.reload.addEventListener("click", function () {
      window.location.reload();
    });
  }

  if (els.top) {
    els.top.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  document.querySelectorAll("button").forEach(function (button) {
    if (button === els.toggle || button === els.open) return;
    button.addEventListener("click", function () {
      button.style.opacity = ".7";
      window.setTimeout(function () {
        button.style.opacity = "1";
      }, 250);
    });
  });

  /* ---------- Panel admin ---------- */

  function setNotice(text, isError) {
    if (!els.notice) return;
    if (!text) {
      els.notice.hidden = true;
      els.notice.textContent = "";
      return;
    }
    els.notice.hidden = false;
    els.notice.textContent = text;
    els.notice.className =
      "maint-modal__notice" + (isError ? " is-error" : "");
  }

  /* ---------- Hitung mundur maintenance ---------- */

  function pad2(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function formatTarget(milliseconds) {
    try {
      return new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZoneName: "short",
      }).format(new Date(milliseconds));
    } catch (err) {
      return new Date(milliseconds).toLocaleString();
    }
  }

  function stopCountdown() {
    if (countdown.timer) {
      window.clearInterval(countdown.timer);
      countdown.timer = 0;
    }
  }

  function paintCountdown() {
    if (!els.countdown || !countdown.target) return;

    var diff = countdown.target - Date.now();
    var ended = diff <= 0;
    if (ended) diff = 0;

    var days = Math.floor(diff / 86400000);
    var hours = Math.floor((diff % 86400000) / 3600000);
    var minutes = Math.floor((diff % 3600000) / 60000);
    var seconds = Math.floor((diff % 60000) / 1000);

    if (els.cdDays) els.cdDays.textContent = pad2(days);
    if (els.cdHours) els.cdHours.textContent = pad2(hours);
    if (els.cdMinutes) els.cdMinutes.textContent = pad2(minutes);
    if (els.cdSeconds) els.cdSeconds.textContent = pad2(seconds);

    els.countdown.classList.toggle("is-ended", ended);

    if (els.cdLabel) {
      els.cdLabel.textContent = ended
        ? "WAKTU MAINTENANCE BERAKHIR"
        : "KAMI KEMBALI DALAM";
    }

    if (els.cdNote) {
      els.cdNote.textContent = ended
        ? "Muat ulang halaman. Jika situs masih maintenance, admin belum mematikan mode maintenance."
        : "Perkiraan selesai: " + formatTarget(countdown.target);
    }
  }

  function setCountdown(value, on) {
    var target = value ? new Date(value).getTime() : 0;
    if (isNaN(target)) target = 0;
    countdown.target = target;

    if (!els.countdown) return;

    if (!target || !on) {
      els.countdown.hidden = true;
      stopCountdown();
      return;
    }

    els.countdown.hidden = false;
    paintCountdown();
    if (!countdown.timer) {
      countdown.timer = window.setInterval(paintCountdown, 1000);
    }
  }

  function render(on) {
    current = on;

    if (els.status) {
      els.status.classList.toggle("is-off", !on);
      var label = els.status.querySelector("span");
      if (label) label.textContent = on ? "MAINTENANCE AKTIF" : "MAINTENANCE NONAKTIF";
    }

    if (els.state) els.state.textContent = on ? "Aktif" : "Nonaktif";

    if (els.live) els.live.hidden = on;

    if (els.copy) {
      els.copy.textContent = on
        ? "Semua pengunjung diarahkan ke halaman ini. Panel /admin tetap bisa dibuka."
        : "Website tampil normal untuk pengunjung. Aktifkan untuk mengarahkan semua pengunjung ke halaman ini.";
    }

    if (els.toggle) {
      els.toggle.textContent = on
        ? "Matikan maintenance"
        : "Aktifkan maintenance";
      els.toggle.className = "btn " + (on ? "btn-secondary" : "btn-primary");
      els.toggle.disabled = busy;
    }

    writeCache(on);
    setCountdown(countdown.target, on);
  }

  function load() {
    return api("state").then(function (data) {
      var on =
        data.maintenance === true ||
        (data.state && data.state.maintenance === true);
      var until =
        (data.state && data.state.maintenanceUntil) ||
        data.maintenanceUntil ||
        "";
      render(on);
      setCountdown(until, on);
      return on;
    });
  }

  function openModal() {
    if (!els.modal) return;
    els.modal.hidden = false;
    if (els.open) els.open.setAttribute("aria-expanded", "true");
    setNotice("");
    if (els.toggle) {
      els.toggle.disabled = true;
      els.toggle.textContent = "Memuat…";
    }
    load()
      .then(function () {
        if (els.toggle) els.toggle.disabled = false;
        if (els.toggle) els.toggle.focus();
      })
      .catch(function (err) {
        setNotice("Gagal memuat status: " + err.message, true);
        if (els.state) els.state.textContent = "Tidak diketahui";
        if (els.toggle) {
          els.toggle.disabled = true;
          els.toggle.textContent = "Tidak tersedia";
        }
      });
  }

  function closeModal() {
    if (!els.modal) return;
    els.modal.hidden = true;
    if (els.open) els.open.setAttribute("aria-expanded", "false");
  }

  function toggleMaintenance() {
    if (busy) return;

    var target = !current;

    if (
      target &&
      !window.confirm(
        "Aktifkan mode maintenance? Semua pengunjung akan diarahkan ke halaman ini."
      )
    ) {
      return;
    }

    var key = readKey();
    if (!key) {
      var input = window.prompt(
        "Masukkan kunci admin backend (ADMIN_TOKEN dari Script Properties Apps Script):"
      );
      if (!input) return;
      key = input.trim();
      if (!key) return;
      writeKey(key);
    }

    busy = true;
    if (els.toggle) {
      els.toggle.disabled = true;
      els.toggle.textContent = "Memproses…";
    }
    setNotice("Menyimpan pengaturan…", false);

    api("setMaintenance", { maintenance: target })
      .then(function (data) {
        busy = false;
        render(data.maintenance === true);

        if (target) {
          setNotice(
            "Mode maintenance AKTIF. Pengunjung sekarang diarahkan ke halaman ini.",
            false
          );
        } else {
          setNotice(
            "Mode maintenance NONAKTIF. Mengalihkan ke website…",
            false
          );
          window.setTimeout(function () {
            window.location.href = (window.GG_BASE_PATH || "") + "/";
          }, 1400);
        }
      })
      .catch(function (err) {
        busy = false;

        if (
          err.status === 403 ||
          (err.message && err.message.indexOf("Akses admin ditolak") >= 0)
        ) {
          clearKey();
          setNotice(
            "Kunci admin ditolak. Periksa ADMIN_TOKEN di Script Properties Apps Script.",
            true
          );
        } else if (err.message && err.message.indexOf("tidak dikenal") >= 0) {
          setNotice(
            "Backend belum diperbarui. Salin ulang GOOGLE_APPS_SCRIPT.gs ke Apps Script, lalu Deploy versi baru.",
            true
          );
        } else {
          setNotice("Gagal mengubah mode: " + err.message, true);
        }

        render(current);
      });
  }

  if (els.open) els.open.addEventListener("click", openModal);
  if (els.close) els.close.addEventListener("click", closeModal);
  if (els.toggle) els.toggle.addEventListener("click", toggleMaintenance);

  if (els.modal) {
    els.modal.querySelectorAll("[data-close]").forEach(function (node) {
      node.addEventListener("click", closeModal);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeModal();
  });

  /* Muat status saat halaman dibuka supaya pill di pojok kanan akurat. */
  load().catch(function () {
    if (els.status) {
      var label = els.status.querySelector("span");
      if (label) label.textContent = "STATUS TIDAK DIKETAHUI";
    }
  });
})();

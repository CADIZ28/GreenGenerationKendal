/* Green Generation — tambahan voting realtime, admin penuh, dan export CSV/XLSX.
   File ini dimuat sebelum bundle React. Fungsi panel admin dipanggil oleh bundle. */
(function () {
  "use strict";

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function csvCell(value) {
    return '"' + String(value == null ? "" : value).replace(/"/g, '""') + '"';
  }

  function pad2(value) {
    return String(value < 10 ? "0" + value : value);
  }

  /* ISO dari backend -> nilai untuk input type="datetime-local" (waktu lokal). */
  function toLocalInput(value) {
    if (!value) return "";
    const date = new Date(value);
    if (isNaN(date.getTime())) return "";
    return (
      date.getFullYear() +
      "-" + pad2(date.getMonth() + 1) +
      "-" + pad2(date.getDate()) +
      "T" + pad2(date.getHours()) +
      ":" + pad2(date.getMinutes())
    );
  }

  /* Nilai input datetime-local -> ISO UTC untuk disimpan di Google Sheet. */
  function fromLocalInput(value) {
    if (!value) return "";
    const date = new Date(value);
    if (isNaN(date.getTime())) return "";
    return date.toISOString();
  }

  function buildCsv(data) {
    const rows = [["Waktu (ISO)", "NIA", "Nama pemilih", "ID kandidat", "Kandidat"]];
    (data.votes || []).forEach(function (v) {
      rows.push([v.createdAt, v.nomorInduk, v.voterName, v.candidateId, v.candidateName]);
    });
    return "\ufeff" + rows.map(function (row) { return row.map(csvCell).join(","); }).join("\r\n");
  }

  function colName(index) {
    let name = "";
    let i = index + 1;
    while (i > 0) {
      const rem = (i - 1) % 26;
      name = String.fromCharCode(65 + rem) + name;
      i = Math.floor((i - 1) / 26);
    }
    return name;
  }

  function sheetXml(rows) {
    const body = rows.map(function (row, r) {
      const cells = row.map(function (cell, c) {
        const ref = colName(c) + (r + 1);
        if (typeof cell === "number" && isFinite(cell)) return '<c r="' + ref + '"><v>' + cell + "</v></c>";
        return '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + esc(cell) + "</t></is></c>";
      }).join("");
      return '<row r="' + (r + 1) + '">' + cells + "</row>";
    }).join("");
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
      body + "</sheetData></worksheet>";
  }

  const CRC_TABLE = (function () {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n += 1) {
      let c = n;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function zipStore(files) {
    const encoder = new TextEncoder();
    const pieces = [];
    const central = [];
    let offset = 0;

    files.forEach(function (file) {
      const name = encoder.encode(file.name);
      const data = typeof file.data === "string" ? encoder.encode(file.data) : file.data;
      const crc = crc32(data);

      const local = new Uint8Array(30 + name.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, name.length, true);
      lv.setUint16(28, 0, true);
      local.set(name, 30);

      pieces.push(local, data);

      const record = new Uint8Array(46 + name.length);
      const cv = new DataView(record.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      record.set(name, 46);
      central.push(record);

      offset += local.length + data.length;
    });

    const centralSize = central.reduce(function (sum, item) { return sum + item.length; }, 0);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob(pieces.concat(central, [end]), {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
  }

  function buildSheets(data) {
    const totals = data.totals || {};
    const candidates = (data.candidates || (data.state && data.state.candidates) || []);
    const votes = data.votes || [];
    const roster = (data.roster || (data.state && data.state.roster) || []);
    const used = new Set(votes.map(function (v) { return v.nomorInduk; }));

    const summary = [
      ["HASIL PEMILIHAN KETUA GREEN GENERATION 2026"],
      ["Dibuat pada", new Date().toISOString()],
      ["Total suara", totals.total || 0],
      ["Pemilih terdaftar", roster.length],
      ["Sudah memilih", used.size],
      ["Semua pemilih selesai", totals.allVoted ? "YA" : "TIDAK"],
      [],
      ["Kandidat", "Nomor", "Suara", "Persentase"],
    ].concat(candidates.map(function (c) {
      const count = (totals.counts && totals.counts[c.id]) || 0;
      return [c.name, c.number, count, totals.total ? count / totals.total : 0];
    }));

    const voteRows = [["Waktu (ISO)", "NIA", "Nama pemilih", "ID kandidat", "Kandidat"]].concat(
      votes.map(function (v) { return [v.createdAt, v.nomorInduk, v.voterName, v.candidateId, v.candidateName]; }),
    );

    const voterRows = [["Nomor", "NIA", "Nama pemilih", "Status NIA"]].concat(
      roster.map(function (v) { return [v.nomor, v.nomorInduk, v.name, used.has(v.nomorInduk) ? "HANGUS / sudah memilih" : "Belum memilih"]; }),
    );

    return [summary, voteRows, voterRows];
  }

  function buildXlsx(data, sheetNames, sheetsOverride) {
    const sheets = sheetsOverride || buildSheets(data);
    const names = sheetNames || ["Ringkasan", "Suara Masuk", "Daftar Pemilih"];
    const contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      sheets.map(function (_, i) {
        return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
      }).join("") +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      "</Types>";

    const rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      "</Relationships>";

    const workbook = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
      names.map(function (name, i) {
        return '<sheet name="' + esc(name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
      }).join("") +
      "</sheets></workbook>";

    const workbookRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      sheets.map(function (_, i) {
        return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
      }).join("") +
      '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      "</Relationships>";

    const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>' +
      '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
      '</styleSheet>';

    const files = [
      { name: "[Content_Types].xml", data: contentTypes },
      { name: "_rels/.rels", data: rootRels },
      { name: "xl/workbook.xml", data: workbook },
      { name: "xl/_rels/workbook.xml.rels", data: workbookRels },
      { name: "xl/styles.xml", data: styles },
    ];
    sheets.forEach(function (rows, i) {
      files.push({ name: "xl/worksheets/sheet" + (i + 1) + ".xml", data: sheetXml(rows) });
    });
    return zipStore(files);
  }

  function download(filename, content, type) {
    const blob = typeof content === "string" ? new Blob([content], { type: type }) : content;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  window.GGExport = {
    csv: buildCsv,
    xlsx: buildXlsx,
    download: download,
  };

  window.GGAdminDivisi = function GGAdminDivisi() {
    const React = window.GGReact;
    const h = React.createElement;
    const api = window.GGApi;

    const empty = { title: "Pengurus Green Generation Kabupaten Kendal", groups: [] };
    const [data, setData] = React.useState(null);
    const [draft, setDraft] = React.useState(empty);
    const [showPublic, setShowPublic] = React.useState(!!window.GG_SHOW_DIVISI);
    const [busy, setBusy] = React.useState(false);
    const [notice, setNotice] = React.useState("");
    const [error, setError] = React.useState("");

    function normalizeDivisi(d) {
      const src = d && typeof d === 'object' ? d : {};
      const groups = Array.isArray(src.groups) ? src.groups.map(function (g) {
        return {
          name: String(g && g.name || ''),
          members: Array.isArray(g && g.members) ? g.members.map(function (m) {
            return { posisi: String(m && (m.posisi || m.role) || ''), nama: String(m && (m.nama || m.name) || '') };
          }) : []
        };
      }) : [];
      return { title: String(src.title || 'Pengurus Green Generation Kabupaten Kendal'), groups: groups };
    }

    const load = React.useCallback(async function () {
      const res = await api('adminState');
      const divisi = normalizeDivisi((res.state && res.state.divisi) || (window.GG_DIVISI) || empty);
      const show = !!(res.state && res.state.showDivisi);
      setData(res);
      setDraft(divisi);
      setShowPublic(show);
      window.GG_SHOW_DIVISI = show;
      window.GG_DIVISI = divisi;
      window.dispatchEvent(new CustomEvent('gg:divisi', { detail: { show } }));
      window.dispatchEvent(new CustomEvent('gg:divisi-data', { detail: { divisi } }));
      return divisi;
    }, []);

    React.useEffect(function () {
      let alive = true;
      (async function () {
        try { await load(); }
        catch (e) { if (alive) setError(e.message || 'Gagal memuat divisi.'); }
      })();
      return function () { alive = false; };
    }, [load]);

    function setTitle(v) { setDraft(function (d) { return Object.assign({}, d, { title: v }); }); }
    function setGroupName(i, v) { setDraft(function (d) { const groups = d.groups.slice(); groups[i] = Object.assign({}, groups[i], { name: v }); return Object.assign({}, d, { groups }); }); }
    function addGroup() { setDraft(function (d) { return Object.assign({}, d, { groups: d.groups.concat([{ name: 'Divisi Baru', members: [{ posisi: '', nama: '' }] }]) }); }); }
    function removeGroup(i) { if (!confirm('Hapus divisi ini?')) return; setDraft(function (d) { return Object.assign({}, d, { groups: d.groups.filter(function (_, idx) { return idx !== i; }) }); }); }
    function moveGroup(i, dir) { setDraft(function (d) { const j = i + dir; if (j < 0 || j >= d.groups.length) return d; const groups = d.groups.slice(); const t = groups[i]; groups[i] = groups[j]; groups[j] = t; return Object.assign({}, d, { groups }); }); }
    function addMember(gi) { setDraft(function (d) { const groups = d.groups.slice(); const g = Object.assign({}, groups[gi]); g.members = (g.members || []).concat([{ posisi: '', nama: '' }]); groups[gi] = g; return Object.assign({}, d, { groups }); }); }
    function removeMember(gi, mi) { setDraft(function (d) { const groups = d.groups.slice(); const g = Object.assign({}, groups[gi]); g.members = (g.members || []).filter(function (_, idx) { return idx !== mi; }); groups[gi] = g; return Object.assign({}, d, { groups }); }); }
    function setMember(gi, mi, key, val) { setDraft(function (d) { const groups = d.groups.slice(); const g = Object.assign({}, groups[gi]); const members = (g.members || []).slice(); members[mi] = Object.assign({}, members[mi]); members[mi][key] = val; g.members = members; groups[gi] = g; return Object.assign({}, d, { groups }); }); }

    async function run(fn, okMsg) {
      setBusy(true); setError(''); setNotice('');
      try { await fn(); await load(); if (okMsg) setNotice(okMsg); }
      catch (e) { setError(e.message || 'Terjadi kesalahan.'); }
      finally { setBusy(false); }
    }

    function save() {
      const clean = {
        title: String(draft.title || '').trim() || 'Pengurus Green Generation Kabupaten Kendal',
        groups: (draft.groups || []).map(function (g) {
          return {
            name: String(g.name || '').trim(),
            members: (g.members || []).map(function (m) { return { posisi: String(m.posisi || '').trim(), nama: String(m.nama || '').trim() }; }).filter(function (m) { return m.nama; })
          };
        }).filter(function (g) { return g.name; })
      };
      return run(function () { return api('setDivisiData', { divisi: clean }); }, 'Data divisi disimpan.');
    }

    function togglePublic() {
      return run(function () { return api('setDivisiPublic', { show: !showPublic }); }, !showPublic ? 'Divisi ditampilkan di portal publik.' : 'Divisi disembunyikan dari portal publik.');
    }

    if (!data) {
      return h('div', { className: 'admin-page' }, [
        h('header', { className: 'admin-page__header' }, h('div', null, [h('p', { className: 'eyebrow' }, 'Struktur organisasi'), h('h1', null, 'Divisi ', h('em', null, 'pengurus.'))])),
        h('p', { className: 'admin-page__subtitle' }, error || 'Memuat data divisi...'),
      ]);
    }

    return h('div', { className: 'admin-page' }, [
      h('header', { className: 'admin-page__header' }, [
        h('div', null, [
          h('p', { className: 'eyebrow' }, 'Struktur organisasi'),
          h('h1', null, 'Divisi ', h('em', null, 'pengurus.')),
          h('p', { className: 'admin-page__subtitle' }, 'Atur nama & divisi pengurus (sesuai PDF). Data ini yang tampil di portal publik saat diaktifkan. NIA tidak ditampilkan.'),
        ]),
        h('div', { className: 'admin-page__actions' }, [
          h('button', { type: 'button', className: 'button ' + (showPublic ? 'button--primary' : 'button--ghost'), disabled: busy, onClick: togglePublic }, showPublic ? 'Sembunyikan dari Publik' : 'Perlihatkan di Publik'),
          h('a', { className: 'button button--ghost', href: (window.GG_BASE_PATH || '') + '/divisi', target: '_blank', rel: 'noopener noreferrer' }, 'Buka halaman publik'),
          h('button', { type: 'button', className: 'button button--primary', disabled: busy, onClick: save }, busy ? 'Menyimpan...' : 'Simpan Perubahan'),
        ]),
      ]),

      notice ? h('p', { className: 'form-feedback is-success', style: { marginBottom: 12 } }, notice) : null,
      error ? h('p', { className: 'form-feedback is-error', style: { marginBottom: 12 } }, error) : null,

      h('section', { className: 'admin-panel', style: { marginBottom: 18 } }, [
        h('header', { className: 'admin-panel__head' }, h('div', null, [h('p', { className: 'eyebrow' }, 'Portal publik'), h('h2', null, 'Status tampilan')])),
        h('div', { className: 'election-admin__summary' }, [
          h('div', null, [h('span', null, 'Divisi publik'), h('strong', null, showPublic ? 'Tampil' : 'Tersembunyi')]),
          h('div', null, [h('span', null, 'Jumlah divisi'), h('strong', null, String((draft.groups || []).length))]),
          h('div', null, [h('span', null, 'Jumlah pengurus'), h('strong', null, String((draft.groups || []).reduce(function (n, g) { return n + ((g.members || []).length); }, 0)))]),
        ]),
        h('p', { className: 'admin-panel__copy', style: { marginTop: 10 } }, 'Klik "Perlihatkan di Publik" agar menu Divisi muncul di portal publik. Klik "Sembunyikan" untuk menyembunyikannya lagi.'),
      ]),

      h('section', { className: 'admin-panel', style: { marginBottom: 18 } }, [
        h('header', { className: 'admin-panel__head' }, h('div', null, [h('p', { className: 'eyebrow' }, 'Judul halaman'), h('h2', null, 'Judul')])),
        h('label', { className: 'field' }, [h('span', null, 'Judul'), h('input', { value: draft.title, onInput: function (e) { setTitle(e.target.value); }, placeholder: 'Pengurus Green Generation Kabupaten Kendal' })]),
      ]),

      (draft.groups || []).map(function (group, gi) {
        return h('section', { className: 'admin-panel', key: 'g-' + gi, style: { marginBottom: 16 } }, [
          h('header', { className: 'admin-panel__head', style: { alignItems: 'flex-start', gap: 12 } }, [
            h('div', { style: { flex: 1 } }, [
              h('p', { className: 'eyebrow' }, 'Divisi ' + (gi + 1)),
              h('label', { className: 'field', style: { marginTop: 6 } }, [
                h('span', null, 'Nama divisi / kelompok'),
                h('input', { value: group.name, onInput: function (e) { setGroupName(gi, e.target.value); }, placeholder: 'Contoh: Humas' }),
              ]),
            ]),
            h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } }, [
              h('button', { type: 'button', className: 'button button--ghost', disabled: busy || gi === 0, onClick: function () { moveGroup(gi, -1); } }, 'Naik'),
              h('button', { type: 'button', className: 'button button--ghost', disabled: busy || gi === draft.groups.length - 1, onClick: function () { moveGroup(gi, 1); } }, 'Turun'),
              h('button', { type: 'button', className: 'button button--ghost', disabled: busy, onClick: function () { removeGroup(gi); } }, 'Hapus'),
            ]),
          ]),
          h('div', { style: { display: 'grid', gap: 10 } }, (group.members || []).map(function (m, mi) {
            return h('div', { key: 'm-' + gi + '-' + mi, style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) auto', gap: 10, alignItems: 'end' } }, [
              h('label', { className: 'field' }, [h('span', null, 'Nama'), h('input', { value: m.nama, onInput: function (e) { setMember(gi, mi, 'nama', e.target.value); }, placeholder: 'Nama pengurus' })]),
              h('label', { className: 'field' }, [h('span', null, 'Posisi / divisi'), h('input', { value: m.posisi, onInput: function (e) { setMember(gi, mi, 'posisi', e.target.value); }, placeholder: 'Contoh: Ketua Umum / Departemen Infokomedia' })]),
              h('button', { type: 'button', className: 'button button--ghost', disabled: busy, onClick: function () { removeMember(gi, mi); } }, 'Hapus'),
            ]);
          })),
          h('div', { style: { marginTop: 10 } }, [
            h('button', { type: 'button', className: 'button button--ghost', disabled: busy, onClick: function () { addMember(gi); } }, '+ Tambah Anggota'),
          ]),
        ]);
      }),

      h('div', { className: 'election-admin__actions', style: { marginTop: 8 } }, [
        h('button', { type: 'button', className: 'button button--ghost', disabled: busy, onClick: addGroup }, '+ Tambah Divisi/Bagian'),
        h('button', { type: 'button', className: 'button button--primary', disabled: busy, onClick: save }, busy ? 'Menyimpan...' : 'Simpan Perubahan'),
      ]),

      h('p', { className: 'admin-panel__copy', style: { marginTop: 14 } }, 'Catatan: NIA tidak ditampilkan di portal publik. Pastikan Apps Script sudah di-deploy ulang (New version) agar simpan/toggle berfungsi.'),
    ]);
  };

  window.GGAdminElection = function GGAdminElection() {
    const React = window.GGReact;
    const h = React.createElement;
    const api = window.GGApi;

    const [data, setData] = React.useState(null);
    const [error, setError] = React.useState("");
    const [notice, setNotice] = React.useState("");
    const [busy, setBusy] = React.useState(false);
    const [raw, setRaw] = React.useState("");
    const [parsed, setParsed] = React.useState(null);
    const [draft, setDraft] = React.useState(null);
    const [schedule, setSchedule] = React.useState(null);

    const load = React.useCallback(async function () {
      const result = await api("adminState");
      const next = {
        isOpen: result.state.isOpen,
        maintenance: result.state.maintenance === true,
        maintenanceUntil: result.state.maintenanceUntil || "",
        votingOpenAt: result.state.votingOpenAt || "",
        votingCloseAt: result.state.votingCloseAt || "",
        showDivisi: result.state.showDivisi === true,
        candidates: result.state.candidates || [],
        roster: result.state.roster || [],
        votes: result.votes || [],
        totals: result.totals || { counts: {}, total: 0 },
      };
      setData(next);
      setDraft(function (old) { return old && old.length === next.candidates.length ? old : next.candidates.map(function (c) { return Object.assign({}, c); }); });
      setSchedule(function (old) {
        if (old) return old;
        return {
          maintenanceUntil: toLocalInput(next.maintenanceUntil),
          votingOpenAt: toLocalInput(next.votingOpenAt),
          votingCloseAt: toLocalInput(next.votingCloseAt),
        };
      });
      return next;
    }, []);

    React.useEffect(function () {
      let alive = true;
      (async function () {
        try { await load(); } catch (err) { if (alive) setError(err.message || "Data pemilihan gagal dimuat."); }
      })();
      const stop = window.GGState(function () { load().catch(function () {}); });
      return function () { alive = false; stop(); };
    }, [load]);

    function message(err, fallback) { return err && err.message ? err.message : fallback; }

    async function run(fn, success) {
      setBusy(true);
      setError("");
      setNotice("");
      try {
        await fn();
        await load();
        setNotice(success);
      } catch (err) {
        setError(message(err, "Operasi gagal."));
      } finally {
        setBusy(false);
      }
    }

    function parseInput(value) {
      setRaw(value);
      const result = window.GGParse(value);
      setParsed(result);
      return result;
    }

    async function onFile(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      setError("");
      try { parseInput(await file.text()); } catch (err) { setError("File tidak dapat dibaca. Gunakan CSV atau JSON."); }
      event.target.value = "";
    }

    function importVoters() {
      const result = parsed || parseInput(raw);
      if (!result.rows.length) { setError("Tidak ada NIA valid untuk ditambahkan."); return; }
      run(async function () { await api("addVoters", { voters: result.rows }); }, result.rows.length + " NIA diproses.");
      setRaw("");
      setParsed(null);
    }

    function saveCandidates() {
      run(async function () { await api("setCandidates", { candidates: draft }); }, "Data kandidat diperbarui.");
    }

    function updateSchedule(field, value) {
      setSchedule(function (old) { return Object.assign({}, old || {}, { [field]: value }); });
    }

    function saveSchedule() {
      const values = schedule || {};
      const payload = {
        maintenanceUntil: fromLocalInput(values.maintenanceUntil),
        votingOpenAt: fromLocalInput(values.votingOpenAt),
        votingCloseAt: fromLocalInput(values.votingCloseAt),
      };
      run(async function () { await api("setCountdowns", payload); }, "Jadwal countdown disimpan.");
    }

    function clearSchedule() {
      if (!window.confirm("Kosongkan semua jadwal countdown? Hitung mundur akan disembunyikan dari halaman publik.")) return;
      setSchedule({ maintenanceUntil: "", votingOpenAt: "", votingCloseAt: "" });
      run(async function () {
        await api("setCountdowns", { maintenanceUntil: "", votingOpenAt: "", votingCloseAt: "" });
      }, "Semua jadwal countdown dikosongkan.");
    }

    function exportCsv() {
      download("hasil-pemilihan.csv", buildCsv(data), "text/csv;charset=utf-8");
    }

    function exportXlsx() {
      download("hasil-pemilihan.xlsx", buildXlsx(data));
    }

    if (!data) {
      return h("div", { className: "admin-page" },
        h("p", { className: "admin-page__subtitle" }, "Memuat data pemilihan..."),
        error ? h("p", { className: "form-error", role: "alert" }, error) : null);
    }

    const total = data.totals.total || 0;
    const used = new Set(data.votes.map(function (v) { return v.nomorInduk; }));
    const allVoted = !!(data.totals.allVoted || (data.roster.length && used.size >= data.roster.length));
    const leader = data.candidates.slice().sort(function (a, b) {
      return (data.totals.counts[b.id] || 0) - (data.totals.counts[a.id] || 0);
    })[0];

    return h("div", { className: "admin-page election-admin-page" }, [
      h("header", { className: "admin-page__header", key: "head" }, [
        h("div", null, [
          h("p", { className: "eyebrow" }, "Pemilihan ketua"),
          h("h1", null, ["Suara ", h("em", null, "& pemilih.")]),
          h("p", { className: "admin-page__subtitle" }, "Pantau hasil realtime, atur kandidat dan pemilih, lalu unduh hasil akhirnya."),
        ]),
        h("div", { className: "admin-page__actions" }, [
          h("button", {
            type: "button",
            className: "button button--ghost",
            onClick: function () { window.location.href = (window.GG_BASE_PATH || "") + "/maintenance.html"; },
          }, "Maintenance"),
          h("button", {
            type: "button",
            className: "button " + (data.isOpen ? "button--ghost" : "button--primary"),
            disabled: busy,
            onClick: function () {
              run(function () { return api("setVoting", { isOpen: !data.isOpen }); }, data.isOpen ? "Voting ditutup." : "Voting dibuka.");
            },
          }, data.isOpen ? "Tutup voting" : "Buka voting"),
          h("span", { className: "election-status " + (data.isOpen ? "is-open" : "") }, data.isOpen ? "Voting terbuka" : "Voting ditutup"),
        ]),
      ]),
      error ? h("p", { className: "form-error", role: "alert", key: "error" }, error) : null,
      notice ? h("p", { className: "election-admin__notice", role: "status", key: "notice" }, notice) : null,
      allVoted ? h("section", { className: "election-final-banner", key: "final" }, [
        h("div", null, [
          h("strong", null, "Semua peserta sudah memilih."),
          h("p", null, "Voting ditutup otomatis. Ringkasan juga tersimpan di sheet FinalResults pada Google Sheet."),
        ]),
        h("div", { className: "admin-page__actions" }, [
          h("button", { type: "button", className: "button button--primary", onClick: exportXlsx }, "Unduh XLSX"),
          h("button", { type: "button", className: "button button--ghost", onClick: exportCsv }, "Unduh CSV"),
        ]),
      ]) : null,
      h("section", { className: "election-admin__summary", key: "summary" }, [
        h("div", null, [h("span", null, "Total suara masuk"), h("strong", null, total)]),
        h("div", null, [h("span", null, "Pemilih terdaftar"), h("strong", null, data.roster.length)]),
        h("div", null, [h("span", null, "NIA hangus / terpakai"), h("strong", null, used.size)]),
        h("div", null, [h("span", null, "Sementara memimpin"), h("strong", null, total && leader ? leader.name : "Belum ada suara")]),
      ]),
      h("section", { className: "admin-panel", key: "results" }, [
        h("header", { className: "admin-panel__head" }, [
          h("div", null, [
            h("p", { className: "eyebrow" }, "Diperbarui tiap 2 detik"),
            h("h2", null, "Perolehan per kandidat"),
          ]),
          h("div", { className: "admin-page__actions" }, [
            h("button", { type: "button", className: "button button--ghost", disabled: busy, onClick: function () { load().catch(function (e) { setError(message(e, "Gagal memuat ulang.")); }); } }, "Muat ulang"),
            h("button", { type: "button", className: "button button--primary", onClick: exportCsv }, "Export CSV"),
            h("button", { type: "button", className: "button button--ghost", onClick: exportXlsx }, "Export XLSX"),
          ]),
        ]),
        h("div", { className: "election-admin__results" }, data.candidates.map(function (c) {
          const count = data.totals.counts[c.id] || 0;
          const pct = total ? (count / total) * 100 : 0;
          return h("div", { className: "election-admin__row", key: c.id }, [
            h("div", { className: "election-admin__row-head" }, [
              h("strong", null, c.number + " — " + c.name),
              h("span", null, count + " suara · " + Math.round(pct) + "%"),
            ]),
            h("div", { className: "vote-bar__track" },
              h("span", { className: "vote-bar__fill", style: { width: pct + "%" } })),
          ]);
        })),
      ]),
      h("section", { className: "admin-panel", key: "candidates" }, [
        h("header", { className: "admin-panel__head" }, h("div", null, [
          h("p", { className: "eyebrow" }, "Kandidat"),
          h("h2", null, "Atur nama & nomor kandidat"),
        ])),
        h("p", { className: "admin-panel__copy" }, "Perubahan langsung tampil di halaman publik dan hasil export. Visi/misi bawaan tetap mengikuti desain site."),
        h("div", { className: "election-admin__form-grid" }, (draft || []).map(function (c, index) {
          return h("div", { className: "election-admin__form-row", key: c.id }, [
            h("input", {
              "aria-label": "Nomor kandidat",
              value: c.number,
              disabled: busy,
              onChange: function (e) {
                setDraft(function (old) { return old.map(function (item, i) { return i === index ? Object.assign({}, item, { number: e.target.value }) : item; }); });
              },
            }),
            h("input", {
              "aria-label": "Nama kandidat",
              value: c.name,
              disabled: busy,
              onChange: function (e) {
                setDraft(function (old) { return old.map(function (item, i) { return i === index ? Object.assign({}, item, { name: e.target.value }) : item; }); });
              },
            }),
          ]);
        })),
        h("div", { className: "admin-panel__footer" },
          h("button", { type: "button", className: "button button--primary", disabled: busy, onClick: saveCandidates }, "Simpan kandidat")),
      ]),
      h("section", { className: "admin-panel", key: "voters" }, [
        h("header", { className: "admin-panel__head" }, h("div", null, [
          h("p", { className: "eyebrow" }, "Daftar pemilih"),
          h("h2", null, "Import & kelola NIA"),
        ])),
        h("p", { className: "admin-panel__copy" }, "Tempel CSV (nomor_induk,nama) atau JSON [{nia, nama_lengkap}]. NIA yang sudah terpakai tidak bisa dihapus sebelum suara dikosongkan."),
        h("div", { className: "election-admin__import" }, [
          h("label", { className: "file-drop", key: "drop" }, [
            h("input", { type: "file", accept: ".csv,.json,text/csv,application/json", disabled: busy, onChange: onFile }),
            h("strong", null, "Pilih CSV atau JSON pemilih"),
          ]),
          h("textarea", {
            className: "election-admin__textarea",
            value: raw,
            disabled: busy,
            rows: 5,
            placeholder: "nomor_induk,nama\n02080218261121412,Qaisyara Niswah Rahmani",
            onChange: function (e) { parseInput(e.target.value); },
          }),
        ]),
        parsed ? h("p", { className: "election-admin__parse" }, parsed.rows.length + " baris siap diimpor" + (parsed.errors.length ? " · " + parsed.errors.length + " baris perlu diperbaiki" : "")) : null,
        parsed ? parsed.errors.slice(0, 3).map(function (err, i) { return h("p", { className: "form-error", key: "err" + i }, err); }) : null,
        h("div", { className: "admin-panel__footer" },
          h("button", { type: "button", className: "button button--primary", disabled: busy || !parsed || !parsed.rows.length, onClick: importVoters }, "Tambahkan NIA")),
        h("div", { className: "election-admin__voter-list" }, data.roster.map(function (v) {
          return h("div", { className: "election-admin__voter", key: v.nomorInduk }, [
            h("span", null, v.nomor + ". " + v.name),
            h("code", null, v.nomorInduk),
            h("span", { className: v.hasVoted || used.has(v.nomorInduk) ? "nia-badge is-used" : "nia-badge" },
              v.hasVoted || used.has(v.nomorInduk) ? "NIA hangus" : "Belum memilih"),
            h("button", {
              type: "button",
              className: "button button--ghost button--tiny",
              disabled: busy || v.hasVoted || used.has(v.nomorInduk),
              onClick: function () {
                run(function () { return api("removeVoter", { nomorInduk: v.nomorInduk }); }, "NIA dihapus dari daftar pemilih.");
              },
            }, "Hapus"),
          ]);
        })),
      ]),
      h("section", { className: "admin-panel", key: "schedule" }, [
        h("header", { className: "admin-panel__head" }, h("div", null, [
          h("p", { className: "eyebrow" }, "Jadwal & countdown"),
          h("h2", null, "Atur hitung mundur"),
        ])),
        h("p", { className: "admin-panel__copy" }, "Isi tanggal dan jam (waktu lokal perangkat ini). Kosongkan kolom untuk menyembunyikan hitung mundur terkait. Countdown maintenance tampil di halaman maintenance, sedangkan countdown voting tampil di halaman publik."),
        h("div", { className: "election-schedule", key: "fields" }, [
          h("label", { className: "election-schedule__field", key: "maint" }, [
            h("span", null, "Selesai maintenance"),
            h("input", {
              type: "datetime-local",
              value: (schedule && schedule.maintenanceUntil) || "",
              disabled: busy,
              onChange: function (e) { updateSchedule("maintenanceUntil", e.target.value); },
            }),
            h("small", null, "Tampil di halaman maintenance sebagai hitung mundur sampai situs kembali."),
          ]),
          h("label", { className: "election-schedule__field", key: "open" }, [
            h("span", null, "Voting dibuka"),
            h("input", {
              type: "datetime-local",
              value: (schedule && schedule.votingOpenAt) || "",
              disabled: busy,
              onChange: function (e) { updateSchedule("votingOpenAt", e.target.value); },
            }),
            h("small", null, "Tampil di halaman publik saat voting masih ditutup."),
          ]),
          h("label", { className: "election-schedule__field", key: "close" }, [
            h("span", null, "Voting ditutup"),
            h("input", {
              type: "datetime-local",
              value: (schedule && schedule.votingCloseAt) || "",
              disabled: busy,
              onChange: function (e) { updateSchedule("votingCloseAt", e.target.value); },
            }),
            h("small", null, "Tampil di halaman publik saat voting sedang dibuka."),
          ]),
        ]),
        h("p", { className: "admin-panel__copy" }, "Countdown hanya informasi waktu. Untuk benar-benar membuka atau menutup voting, gunakan tombol \"Buka voting\" / \"Tutup voting\" di atas."),
        h("div", { className: "admin-panel__footer" }, [
          h("button", { type: "button", className: "button button--primary", disabled: busy, onClick: saveSchedule, key: "save" }, "Simpan jadwal"),
          h("button", { type: "button", className: "button button--ghost", disabled: busy, onClick: clearSchedule, key: "clear" }, "Kosongkan jadwal"),
        ]),
      ]),
      h("section", { className: "admin-panel", key: "danger" }, [
        h("header", { className: "admin-panel__head" }, h("div", null, [
          h("p", { className: "eyebrow" }, "Zona berbahaya"),
          h("h2", null, "Kosongkan seluruh suara"),
        ])),
        h("p", { className: "admin-panel__copy" }, "Menghapus semua suara, mengembalikan seluruh NIA, dan membuka voting kembali. Data di Google Sheet ikut dihapus."),
        h("div", { className: "admin-panel__footer" },
          h("button", {
            type: "button",
            className: "button button--danger",
            disabled: busy,
            onClick: function () {
              if (window.confirm("Kosongkan SEMUA suara? NIA yang hangus akan aktif kembali dan tidak bisa dibatalkan.")) {
                run(function () { return api("clearVotes", {}); }, "Seluruh suara dikosongkan.");
              }
            },
          }, "Kosongkan semua suara")),
      ]),
    ]);
  };

  window.GGAdminDataInduk = function GGAdminDataInduk() {
    const React = window.GGReact;
    const h = React.createElement;
    const api = window.GGApi;

    const [data, setData] = React.useState(null);
    const [error, setError] = React.useState("");
    const [notice, setNotice] = React.useState("");
    const [busy, setBusy] = React.useState(false);
    const [query, setQuery] = React.useState("");
    const [raw, setRaw] = React.useState("");
    const [parsed, setParsed] = React.useState(null);

    const load = React.useCallback(async function () {
      const result = await api("adminState");
      const votes = result.votes || [];
      const used = new Set(votes.map(function (v) { return v.nomorInduk; }));
      const roster = (result.state.roster || []).map(function (v) {
        return Object.assign({}, v, { used: !!(v.hasVoted || used.has(v.nomorInduk)) });
      });
      const next = {
        roster: roster,
        votes: votes,
        isOpen: result.state.isOpen,
        usedCount: roster.filter(function (v) { return v.used; }).length,
      };
      setData(next);
      return next;
    }, []);

    React.useEffect(function () {
      let alive = true;
      (async function () {
        try { await load(); } catch (err) { if (alive) setError(err.message || "Data induk gagal dimuat."); }
      })();
      const stop = window.GGState(function () { load().catch(function () {}); });
      return function () { alive = false; stop(); };
    }, [load]);

    function message(err, fallback) { return err && err.message ? err.message : fallback; }

    async function run(fn, success) {
      setBusy(true);
      setError("");
      setNotice("");
      try {
        await fn();
        await load();
        setNotice(success);
      } catch (err) {
        setError(message(err, "Operasi gagal."));
      } finally {
        setBusy(false);
      }
    }

    function parseInput(value) {
      setRaw(value);
      const result = window.GGParse(value);
      setParsed(result);
      return result;
    }

    async function onFile(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      setError("");
      try { parseInput(await file.text()); } catch (err) { setError("File tidak dapat dibaca. Gunakan CSV atau JSON."); }
      event.target.value = "";
    }

    function importVoters() {
      const result = parsed || parseInput(raw);
      if (!result.rows.length) { setError("Tidak ada NIA valid untuk ditambahkan."); return; }
      run(async function () { await api("addVoters", { voters: result.rows }); }, result.rows.length + " NIA ditambahkan ke data induk.");
      setRaw("");
      setParsed(null);
    }

    function removeVoter(voter) {
      if (voter.used) { setError("NIA sudah hangus karena sudah memilih dan tidak dapat dihapus."); return; }
      if (!window.confirm("Hapus " + (voter.name || "pemilih") + " (" + voter.nomorInduk + ") dari data induk?")) return;
      run(function () { return api("removeVoter", { nomorInduk: voter.nomorInduk }); }, "NIA dihapus dari data induk.");
    }

    function rosterRows() {
      return [["Nomor", "NIA", "Nama pemilih", "Status NIA"]].concat(
        data.roster.map(function (v) {
          return [v.nomor, v.nomorInduk, v.name, v.used ? "HANGUS / sudah memilih" : "Belum memilih"];
        }),
      );
    }

    function exportCsv() {
      const content = "\ufeff" + rosterRows().map(function (row) {
        return row.map(csvCell).join(",");
      }).join("\r\n");
      download("data-induk.csv", content, "text/csv;charset=utf-8");
    }

    function exportXlsx() {
      download("data-induk.xlsx", buildXlsx(null, ["Data Induk"], [rosterRows()]));
    }

    if (!data) {
      return h("div", { className: "admin-page" },
        h("p", { className: "admin-page__subtitle" }, "Memuat data induk pemilih..."),
        error ? h("p", { className: "form-error", role: "alert" }, error) : null);
    }

    const needle = query.trim().toLowerCase();
    const filtered = needle ? data.roster.filter(function (v) {
      return (v.nomorInduk + " " + v.name).toLowerCase().indexOf(needle) >= 0;
    }) : data.roster;

    return h("div", { className: "admin-page election-admin-page data-induk-page" }, [
      h("header", { className: "admin-page__header", key: "head" }, [
        h("div", null, [
          h("p", { className: "eyebrow" }, "Data induk pemilih"),
          h("h1", null, ["Data ", h("em", null, "induk.")]),
          h("p", { className: "admin-page__subtitle" }, "Daftar NIA dan nama pemilih resmi dari Google Sheet. NIA yang sudah memakai hak suara otomatis hangus dan tidak dapat dihapus."),
        ]),
        h("div", { className: "admin-page__actions" }, [
          h("button", { type: "button", className: "button button--ghost", onClick: exportCsv }, "Export CSV"),
          h("button", { type: "button", className: "button button--primary", onClick: exportXlsx }, "Export XLSX"),
        ]),
      ]),
      error ? h("p", { className: "form-error", role: "alert", key: "error" }, error) : null,
      notice ? h("p", { className: "election-admin__notice", role: "status", key: "notice" }, notice) : null,
      h("section", { className: "election-admin__summary", key: "summary" }, [
        h("div", null, [h("span", null, "Total NIA terdaftar"), h("strong", null, data.roster.length)]),
        h("div", null, [h("span", null, "Belum memilih"), h("strong", null, data.roster.length - data.usedCount)]),
        h("div", null, [h("span", null, "NIA hangus"), h("strong", null, data.usedCount)]),
        h("div", null, [h("span", null, "Status voting"), h("strong", null, data.isOpen ? "Terbuka" : "Ditutup")]),
      ]),
      h("section", { className: "admin-panel", key: "import" }, [
        h("header", { className: "admin-panel__head" }, h("div", null, [
          h("p", { className: "eyebrow" }, "Tambah data induk"),
          h("h2", null, "Import NIA & nama"),
        ])),
        h("p", { className: "admin-panel__copy" }, "Tempel CSV (nomor_induk,nama) atau JSON [{nia, nama_lengkap}], atau pilih file. NIA duplikat otomatis dilewati oleh backend."),
        h("div", { className: "election-admin__import" }, [
          h("label", { className: "file-drop", key: "drop" }, [
            h("input", { type: "file", accept: ".csv,.json,text/csv,application/json", disabled: busy, onChange: onFile }),
            h("strong", null, "Pilih CSV atau JSON data induk"),
          ]),
          h("textarea", {
            className: "election-admin__textarea",
            value: raw,
            disabled: busy,
            rows: 5,
            placeholder: "nomor_induk,nama\n02080218261121412,Qaisyara Niswah Rahmani",
            onChange: function (e) { parseInput(e.target.value); },
          }),
        ]),
        parsed ? h("p", { className: "election-admin__parse" }, parsed.rows.length + " baris siap diimpor" + (parsed.errors.length ? " · " + parsed.errors.length + " baris perlu diperbaiki" : "")) : null,
        parsed ? parsed.errors.slice(0, 3).map(function (err, i) { return h("p", { className: "form-error", key: "err" + i }, err); }) : null,
        h("div", { className: "admin-panel__footer" },
          h("button", { type: "button", className: "button button--primary", disabled: busy || !parsed || !parsed.rows.length, onClick: importVoters }, "Tambahkan ke data induk")),
      ]),
      h("section", { className: "admin-panel", key: "roster" }, [
        h("header", { className: "admin-panel__head" }, h("div", null, [
          h("p", { className: "eyebrow" }, "Diperbarui tiap 2 detik"),
          h("h2", null, "Daftar pemilih"),
        ])),
        h("div", { className: "participants-toolbar" }, [
          h("div", { className: "table-search" }, [
            h("span", { "aria-hidden": "true" }, "Cari"),
            h("input", { value: query, onChange: function (e) { setQuery(e.target.value); }, placeholder: "Cari nama atau NIA...", "aria-label": "Cari data induk" }),
            query ? h("button", { type: "button", onClick: function () { setQuery(""); }, "aria-label": "Hapus pencarian" }, "×") : null,
          ]),
          h("span", { className: "participants-toolbar__count" }, filtered.length + " dari " + data.roster.length + " NIA"),
        ]),
        filtered.length ? h("div", { className: "election-admin__voter-list" }, filtered.map(function (v) {
          return h("div", { className: "election-admin__voter", key: v.nomorInduk }, [
            h("span", null, (v.nomor || "") + ". " + (v.name || "Tanpa nama")),
            h("code", null, v.nomorInduk),
            h("span", { className: v.used ? "nia-badge is-used" : "nia-badge" }, v.used ? "NIA hangus" : "Belum memilih"),
            h("button", {
              type: "button",
              className: "button button--ghost button--tiny",
              disabled: busy || v.used,
              onClick: function () { removeVoter(v); },
            }, "Hapus"),
          ]);
        })) : h("div", { className: "table-empty" }, [
          h("h3", null, "Data induk tidak ditemukan."),
          h("p", null, "Coba kata kunci lain atau import NIA baru di atas."),
        ]),
      ]),
    ]);
  };
})();

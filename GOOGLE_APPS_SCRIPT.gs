/** Green Generation voting backend v2. Deploy as Web App (Execute as Me, access Anyone). */
const VOTERS = [
  {
    "nomor": 1,
    "nomorInduk": "02080218261121412",
    "name": "Qaisyara Niswah Rahmani"
  },
  {
    "nomor": 2,
    "nomorInduk": "02091215261111417",
    "name": "Keandra Fardhan Rafka Santoso"
  },
  {
    "nomor": 3,
    "nomorInduk": "02100316261111412",
    "name": "Taufan Tri Kurnia"
  },
  {
    "nomor": 4,
    "nomorInduk": "02090426261111412",
    "name": "Lukman Nur Hidayat"
  },
  {
    "nomor": 5,
    "nomorInduk": "02100419261121412",
    "name": "Shifa Aprilia Nahyan"
  },
  {
    "nomor": 6,
    "nomorInduk": "02080518261121412",
    "name": "Meycha Aulia Hapsari"
  },
  {
    "nomor": 7,
    "nomorInduk": "02091222261121412",
    "name": "Nurlailatul Azizah"
  },
  {
    "nomor": 8,
    "nomorInduk": "02100425261121412",
    "name": "Arsyila Nurul Aisyah"
  },
  {
    "nomor": 9,
    "nomorInduk": "02091231261121412",
    "name": "Cinta Nur Adilah"
  },
  {
    "nomor": 10,
    "nomorInduk": "02090529261121412",
    "name": "Khansadita Mahirotul Hanania"
  },
  {
    "nomor": 11,
    "nomorInduk": "02100704261121412",
    "name": "Talita Azzilia Nurul Fatma"
  },
  {
    "nomor": 12,
    "nomorInduk": "02090904261111202",
    "name": "Girsang Simon Rovaldo Yahaziel"
  },
  {
    "nomor": 13,
    "nomorInduk": "02030412261111412",
    "name": "Ferry Aji Aprilian"
  },
  {
    "nomor": 14,
    "nomorInduk": "02090609261121412",
    "name": "Putri Cahya Ristiani"
  },
  {
    "nomor": 15,
    "nomorInduk": "02080731261111412",
    "name": "Muhammad Azzam Mahfud"
  },
  {
    "nomor": 16,
    "nomorInduk": "02080430261121429",
    "name": "Difa Zahra Aulia"
  },
  {
    "nomor": 17,
    "nomorInduk": "02090614261111412",
    "name": "Afsar Afifuddin Ashraf"
  },
  {
    "nomor": 18,
    "nomorInduk": "02100526261121412",
    "name": "Queensea Paramitha Dewi Suyanto"
  },
  {
    "nomor": 19,
    "nomorInduk": "02091116261121412",
    "name": "Alisha Myori Sumirat"
  },
  {
    "nomor": 20,
    "nomorInduk": "02091213261121412",
    "name": "Nurin Illyana"
  },
  {
    "nomor": 21,
    "nomorInduk": "02071020261121412",
    "name": "Alika Sekar Syauqina Azzahra"
  },
  {
    "nomor": 22,
    "nomorInduk": "02080225261111412",
    "name": "Dendy Hasyim Arif"
  },
  {
    "nomor": 23,
    "nomorInduk": "02100817261121412",
    "name": "Almira Fatmawaty Kurnianto"
  },
  {
    "nomor": 24,
    "nomorInduk": "02090821261121412",
    "name": "Selfina Zingga Ananta"
  },
  {
    "nomor": 25,
    "nomorInduk": "02080802261111412",
    "name": "Muhammad Akfi P. E. Z"
  },
  {
    "nomor": 26,
    "nomorInduk": "02090424261111429",
    "name": "Nafi Akhsanitaqwim"
  },
  {
    "nomor": 27,
    "nomorInduk": "02080507261121412",
    "name": "Bevta Moulidya Aviani"
  },
  {
    "nomor": 28,
    "nomorInduk": "02090508261111412",
    "name": "Muhammad Iqtada Dinal Haq"
  },
  {
    "nomor": 29,
    "nomorInduk": "02100829261121412",
    "name": "Umi Fadhilah Rahmadhani"
  },
  {
    "nomor": 30,
    "nomorInduk": "02090203261111412",
    "name": "Hamasy A’latsamar"
  },
  {
    "nomor": 31,
    "nomorInduk": "02081126261121412",
    "name": "Zian Nafisa"
  },
  {
    "nomor": 32,
    "nomorInduk": "02100106261121429",
    "name": "Zahra Nafiz Aulia Hasruddin"
  },
  {
    "nomor": 33,
    "nomorInduk": "02080224261121412",
    "name": "Asna Khoirun Nisa"
  },
  {
    "nomor": 34,
    "nomorInduk": "02080303261121412",
    "name": "Diajeng Puspa Angelita"
  },
  {
    "nomor": 35,
    "nomorInduk": "02080928261113324",
    "name": "Fahrel Septianto"
  },
  {
    "nomor": 36,
    "nomorInduk": "02080405261111412",
    "name": "Roem Hanan Azzamiyuka"
  },
  {
    "nomor": 37,
    "nomorInduk": "02070914261111412",
    "name": "Naufal Khabib Ramadhani"
  }
];
const CANDIDATES = [
  {
    "id": "queensea",
    "number": "01",
    "name": "Queensea Paramitha Dewi Suyanto"
  },
  {
    "id": "keandra",
    "number": "02",
    "name": "Keandra Fardhan Rafka"
  },
  {
    "id": "selfina",
    "number": "03",
    "name": "Selfina Zingga Ananta"
  }
];
const VOTER_SHEET = 'Voters';
const VOTE_SHEET = 'Votes';
const SETTINGS_SHEET = 'Settings';
const CANDIDATE_SHEET = 'Candidates';
const FINAL_SHEET = 'FinalResults';

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function props_() { return PropertiesService.getScriptProperties(); }
function db_() {
  const id = props_().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Jalankan setupGreenGeneration() terlebih dahulu.');
  return SpreadsheetApp.openById(id);
}
function admin_(body) {
  const expected = props_().getProperty('ADMIN_TOKEN');
  if (!expected || body.token !== expected) throw new Error('Akses admin ditolak. Periksa ADMIN_TOKEN di Script Properties Apps Script.');
}
function nia_(value) { return String(value ?? '').replace(/\D/g, ''); }
function header_(sheet, values) {
  if (sheet.getLastRow() === 0) sheet.appendRow(values);
}
function setupGreenGeneration() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Buka Apps Script dari Google Sheet tujuan terlebih dahulu.');
  const props = props_();
  props.setProperty('SPREADSHEET_ID', ss.getId());
  if (!props.getProperty('ADMIN_TOKEN')) props.setProperty('ADMIN_TOKEN', Utilities.getUuid() + Utilities.getUuid());

  const voters = ss.getSheetByName(VOTER_SHEET) || ss.insertSheet(VOTER_SHEET);
  header_(voters, ['nomor', 'nomorInduk', 'name']);
  if (voters.getLastRow() === 1) VOTERS.forEach(v => voters.appendRow([v.nomor, v.nomorInduk, v.name]));

  const votes = ss.getSheetByName(VOTE_SHEET) || ss.insertSheet(VOTE_SHEET);
  header_(votes, ['createdAt', 'nomorInduk', 'voterName', 'candidateId', 'candidateName']);

  const settings = ss.getSheetByName(SETTINGS_SHEET) || ss.insertSheet(SETTINGS_SHEET);
  header_(settings, ['key', 'value']);
  if (settings.getLastRow() === 1) {
    settings.appendRow(['isOpen', 'TRUE']);
    settings.appendRow(['title', 'Pemilihan Ketua Green Generation 2026']);
    settings.appendRow(['maintenance', 'FALSE']);
    settings.appendRow(['maintenanceUntil', '']);
    settings.appendRow(['votingOpenAt', '']);
    settings.appendRow(['votingCloseAt', '']);
  }

  const cds = ss.getSheetByName(CANDIDATE_SHEET) || ss.insertSheet(CANDIDATE_SHEET);
  header_(cds, ['id', 'number', 'name']);
  if (cds.getLastRow() === 1) CANDIDATES.forEach(c => cds.appendRow([c.id, c.number, c.name]));

  const final = ss.getSheetByName(FINAL_SHEET) || ss.insertSheet(FINAL_SHEET);
  if (final.getLastRow() === 0) final.appendRow(['Dibuat saat semua pemilih selesai memilih.']);

  return { spreadsheetId: ss.getId(), adminToken: props.getProperty('ADMIN_TOKEN') };
}

function settingsGet_(key, fallback) {
  const sh = db_().getSheetByName(SETTINGS_SHEET);
  if (!sh || sh.getLastRow() < 2) return fallback;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
  const row = rows.find(r => String(r[0]) === key);
  return row ? String(row[1]) : fallback;
}
function settingsSet_(key, value) {
  const sh = db_().getSheetByName(SETTINGS_SHEET) || db_().insertSheet(SETTINGS_SHEET);
  header_(sh, ['key', 'value']);
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues() : [];
  const index = rows.findIndex(r => String(r[0]) === key);
  const textKeys = ['maintenanceUntil', 'votingOpenAt', 'votingCloseAt'];
  const asText = textKeys.indexOf(key) >= 0;
  if (index < 0) {
    sh.appendRow([key, String(value)]);
    const cell = sh.getRange(sh.getLastRow(), 2);
    if (asText) cell.setNumberFormat('@');
    cell.setValue(String(value));
  } else {
    const cell = sh.getRange(index + 2, 2);
    if (asText) cell.setNumberFormat('@');
    cell.setValue(String(value));
  }
}
function isOpen_() { return settingsGet_('isOpen', 'TRUE').toUpperCase() === 'TRUE'; }
function isMaintenance_() { return settingsGet_('maintenance', 'FALSE').toUpperCase() === 'TRUE'; }
function isoOrEmpty_(value) {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  return d.toISOString();
}

function readCandidates_() {
  const sh = db_().getSheetByName(CANDIDATE_SHEET);
  if (!sh || sh.getLastRow() < 2) return CANDIDATES.map(c => ({ ...c }));
  return sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues()
    .filter(r => String(r[0] || '').trim())
    .map(r => ({ id: String(r[0]), number: String(r[1] || ''), name: String(r[2] || '') }));
}
function readRoster_() {
  const sh = db_().getSheetByName(VOTER_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues()
    .filter(r => nia_(r[1]).length >= 3)
    .map((r, i) => ({ nomor: Number(r[0]) || i + 1, nomorInduk: nia_(r[1]), name: String(r[2] || '') }));
}
function readVotes_() {
  const sh = db_().getSheetByName(VOTE_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues()
    .filter(r => nia_(r[1]).length >= 3)
    .map(r => ({
      createdAt: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
      nomorInduk: nia_(r[1]),
      voterName: String(r[2] || ''),
      candidateId: String(r[3] || ''),
      candidateName: String(r[4] || '')
    }));
}
function writeFinal_(state) {
  const sh = db_().getSheetByName(FINAL_SHEET) || db_().insertSheet(FINAL_SHEET);
  if (sh.getLastRow() > 0) sh.clear();
  const rows = [
    ['HASIL AKHIR PEMILIHAN', settingsGet_('title', 'Pemilihan Ketua Green Generation 2026')],
    ['Selesai pada', new Date()],
    ['', '', ''],
    ['Kandidat', 'Suara', 'Persentase'],
    ...state.candidates.map(c => {
      const count = state.totals.counts[c.id] || 0;
      return [c.number + ' - ' + c.name, count, state.totals.total ? (count / state.totals.total) : 0];
    }),
    ['', '', ''],
    ['Total suara', state.totals.total],
    ['Pemilih terdaftar', state.roster.length],
    ['Pemilih sudah memilih', state.totals.votedCount]
  ];
  sh.getRange(1, 1, rows.length, 3).setValues(rows);
  sh.getRange(1, 1).setFontWeight('bold');
  sh.getRange(4, 1, 1, 3).setFontWeight('bold');
  sh.getRange(5, 3, state.candidates.length, 1).setNumberFormat('0.0%');
}


function defaultDivisi_() {
  return {
    title: "Pengurus Green Generation Kabupaten Kendal",
    groups: [
      { name: "Trimitra", members: [
        { posisi: "Ketua Umum", nama: "Qaisyara Niswah Rahmani" },
        { posisi: "Ketua I", nama: "Asna Khoirun Nisa" },
        { posisi: "Ketua II", nama: "Keandra Fardhan Rafka S" }
      ]},
      { name: "Administrasi", members: [
        { posisi: "Sekretaris", nama: "Naufal Ramadhani" },
        { posisi: "Sekretaris", nama: "Selfina Zingga Ananta" },
        { posisi: "Bendahara", nama: "Zian Nafisa" },
        { posisi: "Bendahara", nama: "Queensea Paramitha Dewi" }
      ]},
      { name: "Divisi Manajemen", members: [
        { posisi: "Project Manager Perencana", nama: "Roem Hanan Azzamiyuka" },
        { posisi: "Project Manager Perencana", nama: "Ferry Aji Aprilian" },
        { posisi: "Project Manager Perencana", nama: "Girsang Simon Rovaldo Y." },
        { posisi: "Project Manager Perencana", nama: "Cinta Nur Adilah" },
        { posisi: "Project Manager Pelaksana", nama: "Nafi Akhsanitaqwim" },
        { posisi: "Project Manager Pelaksana", nama: "Hamasy Afilatsamar" },
        { posisi: "Project Manager Pelaksana", nama: "Alisha Myori Sumirat" },
        { posisi: "Project Manager Pelaksana", nama: "Alika Sekar Syauqina" },
        { posisi: "Project Manager Pelaksana", nama: "Nurul Iliyana" }
      ]},
      { name: "Humas", members: [
        { posisi: "Sub Bidang Sekolah", nama: "Muhamad Azzam Mahfud" },
        { posisi: "Sub Bidang Sekolah", nama: "Bevta Moulidya Aviani" },
        { posisi: "Sub Bidang Sekolah", nama: "Meycha Auliya" },
        { posisi: "Sub Bidang Komunitas", nama: "Afsar Afifudin Ashraf" },
        { posisi: "Sub Bidang Komunitas", nama: "Khansadita Mahirotul" },
        { posisi: "Sub Bidang Komunitas", nama: "Zahra Nafiz Aulia Hasrudin" }
      ]},
      { name: "Koordinator", members: [
        { posisi: "Koordinator Departemen", nama: "Difa Zahra Aulia" },
        { posisi: "Koordinator Departemen", nama: "Putri Cahya Ristiani" },
        { posisi: "Koordinator Departemen", nama: "Dendy Hasyim" },
        { posisi: "Koordinator Wilayah", nama: "M. Akfi Pandunegoro El Zaed" },
        { posisi: "Koordinator Wilayah", nama: "Umi Fadhillah Rahmadhani" },
        { posisi: "Koordinator Wilayah", nama: "Nur Lailatul Azizah" }
      ]},
      { name: "Departemen", members: [
        { posisi: "Departemen Edusosling", nama: "Diajeng Puspa Anggelita" },
        { posisi: "Departemen Edusosling", nama: "Shifa Aprilia Nahyan" },
        { posisi: "Departemen Edusosling", nama: "Arsyila Nurul Aisyah" },
        { posisi: "Departemen Infokomedia", nama: "Fahrel Septianto" },
        { posisi: "Departemen Infokomedia", nama: "Lukman Nur Hidayat" },
        { posisi: "Departemen Infokomedia", nama: "Almira Fatmawaty Kurnianto" },
        { posisi: "Departemen Ekocraft", nama: "M. Iqtada Dinalhaq" },
        { posisi: "Departemen Ekocraft", nama: "Talita Azzila Nurul Fatma" },
        { posisi: "Departemen Ekocraft", nama: "Taufan Tri Kurniawan" }
      ]}
    ]
  };
}

function readDivisi_() {
  const raw = settingsGet_('divisiData', '');
  if (!raw) return defaultDivisi_();
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.groups)) return defaultDivisi_();
    const groups = parsed.groups.map(g => ({
      name: String(g && g.name || '').trim(),
      members: Array.isArray(g && g.members) ? g.members.map(m => ({
        posisi: String(m && (m.posisi || m.role || '') || '').trim(),
        nama: String(m && (m.nama || m.name || '') || '').trim()
      })).filter(m => m.nama) : []
    })).filter(g => g.name);
    return { title: String(parsed.title || 'Pengurus Green Generation Kabupaten Kendal').trim() || 'Pengurus Green Generation Kabupaten Kendal', groups: groups.length ? groups : defaultDivisi_().groups };
  } catch (e) {
    return defaultDivisi_();
  }
}

function saveDivisi_(input) {
  const title = String(input && input.title || 'Pengurus Green Generation Kabupaten Kendal').trim() || 'Pengurus Green Generation Kabupaten Kendal';
  const groupsIn = Array.isArray(input && input.groups) ? input.groups : [];
  const groups = groupsIn.map(g => ({
    name: String(g && g.name || '').trim(),
    members: Array.isArray(g && g.members) ? g.members.map(m => ({
      posisi: String(m && (m.posisi || m.role || '') || '').trim(),
      nama: String(m && (m.nama || m.name || '') || '').trim()
    })).filter(m => m.nama) : []
  })).filter(g => g.name);
  const clean = { title, groups };
  settingsSet_('divisiData', JSON.stringify(clean));
  return clean;
}
function readState_() {
  const candidates = readCandidates_();
  const votes = readVotes_();
  const roster = readRoster_();
  const used = new Set(votes.map(v => v.nomorInduk));
  const counts = {};
  candidates.forEach(c => counts[c.id] = 0);
  votes.forEach(v => { if (Object.prototype.hasOwnProperty.call(counts, v.candidateId)) counts[v.candidateId] += 1; });
  let updatedAt = null;
  votes.forEach(v => { if (!updatedAt || v.createdAt > updatedAt) updatedAt = v.createdAt; });
  const totals = {
    counts,
    total: votes.length,
    updatedAt,
    votersTotal: roster.length,
    votedCount: used.size,
    allVoted: roster.length > 0 && used.size >= roster.length
  };
  return {
    state: {
      isOpen: isOpen_(),
      maintenance: isMaintenance_(),
      maintenanceUntil: settingsGet_('maintenanceUntil', ''),
      votingOpenAt: settingsGet_('votingOpenAt', ''),
      votingCloseAt: settingsGet_('votingCloseAt', ''),
      showDivisi: settingsGet_('showDivisi', 'FALSE') === 'TRUE',
      divisi: readDivisi_(),
      candidates,
      roster: roster.map(v => ({ ...v, hasVoted: used.has(v.nomorInduk) }))
    },
    votes,
    totals
  };
}
function publicData_() {
  const data = readState_();
  return {
    maintenance: data.state.maintenance,
    state: {
      isOpen: data.state.isOpen,
      maintenance: data.state.maintenance,
      maintenanceUntil: data.state.maintenanceUntil,
      votingOpenAt: data.state.votingOpenAt,
      votingCloseAt: data.state.votingCloseAt,
      candidates: data.state.candidates
    },
    totals: data.totals
  };
}
function doGet(e) {
  try { return json_({ success: true, ...publicData_() }); }
  catch (err) { return json_({ success: false, message: String(err.message || err) }); }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = String(body.action || 'submitVote');
    const adminActions = ['adminState', 'setVoting', 'addVoters', 'removeVoter', 'setCandidates', 'setTitle', 'setMaintenance', 'setCountdowns', 'setDivisiPublic', 'setDivisiData', 'clearVotes'];
    if (adminActions.indexOf(action) >= 0) admin_(body);

    if (action === 'state') return json_({ success: true, ...publicData_() });
    if (action === 'checkVote') {
      const nia = nia_(body.nomorInduk);
      return json_({ success: true, voted: readVotes_().some(v => v.nomorInduk === nia) });
    }
    if (action === 'adminState') {
      const d = readState_();
      return json_({ success: true, state: d.state, votes: d.votes, totals: d.totals });
    }

    lock.waitLock(20000);
    const ss = db_();
    const votes = ss.getSheetByName(VOTE_SHEET);
    const voters = ss.getSheetByName(VOTER_SHEET);

    if (action === 'submitVote') {
      if (!isOpen_()) throw new Error('Voting sedang ditutup.');
      const nia = nia_(body.nomorInduk);
      const candidate = readCandidates_().find(c => c.id === String(body.candidateId || ''));
      if (!candidate) throw new Error('Kandidat tidak valid.');
      const roster = readRoster_();
      const voter = roster.find(v => v.nomorInduk === nia);
      if (!voter) throw new Error('Nomor induk tidak terdaftar. Hubungi admin.');
      if (readVotes_().some(v => v.nomorInduk === nia)) throw new Error('NIA ini sudah hangus dan tidak dapat digunakan lagi.');
      const now = new Date();
      votes.appendRow([now, nia, voter.name, candidate.id, candidate.name]);
      const fresh = readState_();
      if (fresh.totals.allVoted && isOpen_()) {
        settingsSet_('isOpen', 'FALSE');
        writeFinal_(fresh);
        fresh.state.isOpen = false;
      }
      return json_({ success: true, vote: { createdAt: now.toISOString() }, totals: fresh.totals, isOpen: fresh.state.isOpen, allVoted: fresh.totals.allVoted });
    }

    if (action === 'setVoting') {
      settingsSet_('isOpen', body.isOpen ? 'TRUE' : 'FALSE');
      return json_({ success: true, isOpen: isOpen_(), totals: readState_().totals });
    }

    if (action === 'setTitle') {
      settingsSet_('title', String(body.title || '').slice(0, 160));
      return json_({ success: true, title: settingsGet_('title', '') });
    }

    if (action === 'setMaintenance') {
      settingsSet_('maintenance', body.maintenance ? 'TRUE' : 'FALSE');
      return json_({ success: true, maintenance: isMaintenance_() });
    }

    if (action === 'setCountdowns') {
      settingsSet_('maintenanceUntil', isoOrEmpty_(body.maintenanceUntil));
      settingsSet_('votingOpenAt', isoOrEmpty_(body.votingOpenAt));
      settingsSet_('votingCloseAt', isoOrEmpty_(body.votingCloseAt));
      return json_({
        success: true,
        state: {
          maintenanceUntil: settingsGet_('maintenanceUntil', ''),
          votingOpenAt: settingsGet_('votingOpenAt', ''),
          votingCloseAt: settingsGet_('votingCloseAt', '')
        }
      });
    }

    const adminActions = ['adminState', 'setVoting', 'addVoters', 'removeVoter', 'setCandidates', 'setTitle', 'setMaintenance', 'setCountdowns', 'setDivisiPublic', 'setDivisiData', 'clearVotes'];

    if (action === 'addVoters') {
      const roster = readRoster_();
      const seen = new Set(roster.map(v => v.nomorInduk));
      let added = 0;
      (Array.isArray(body.voters) ? body.voters : []).forEach(v => {
        const nia = nia_(v.nomorInduk || v.nia || v.nomor_induk);
        if (nia.length >= 3 && !seen.has(nia)) {
          const max = voters.getLastRow() > 1 ? Math.max(...voters.getRange(2, 1, voters.getLastRow() - 1, 1).getValues().map(r => Number(r[0]) || 0)) : 0;
          voters.appendRow([max + 1, nia, String(v.name || v.nama_lengkap || v.nama || '')]);
          seen.add(nia);
          added += 1;
        }
      });
      return json_({ success: true, added, ...readState_() });
    }

    if (action === 'removeVoter') {
      const nia = nia_(body.nomorInduk);
      if (readVotes_().some(v => v.nomorInduk === nia)) throw new Error('NIA sudah terpakai. Kosongkan suara terlebih dahulu.');
      const sh = voters;
      const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues() : [];
      const index = rows.findIndex(r => nia_(r[1]) === nia);
      if (index < 0) throw new Error('NIA tidak ditemukan dalam daftar pemilih.');
      sh.deleteRow(index + 2);
      return json_({ success: true, removed: true, ...readState_() });
    }

    if (action === 'setCandidates') {
      const list = Array.isArray(body.candidates) ? body.candidates : [];
      const sh = db_().getSheetByName(CANDIDATE_SHEET) || db_().insertSheet(CANDIDATE_SHEET);
      header_(sh, ['id', 'number', 'name']);
      const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues() : [];
      list.forEach(c => {
        const id = String(c.id || '').trim();
        if (!id) return;
        const values = [id, String(c.number || ''), String(c.name || '')];
        const index = rows.findIndex(r => String(r[0]) === id);
        if (index < 0) sh.appendRow(values);
        else { sh.getRange(index + 2, 1, 1, 3).setValues([values]); rows[index] = values; }
      });
      return json_({ success: true, candidates: readCandidates_() });
    }

    if (action === 'clearVotes') {
      if (votes.getLastRow() > 1) votes.deleteRows(2, votes.getLastRow() - 1);
      const final = db_().getSheetByName(FINAL_SHEET);
      if (final && final.getLastRow() > 0) final.clear();
      settingsSet_('isOpen', 'TRUE');
      return json_({ success: true, ...readState_() });
    }

    throw new Error('Aksi tidak dikenal.');
  } catch (err) {
    return json_({ success: false, message: String(err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

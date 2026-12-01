/** Green Generation voting backend. Deploy as Web App (Execute as Me, access Anyone). */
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
function setupGreenGeneration() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Buka Apps Script dari Google Sheet tujuan terlebih dahulu.');
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SPREADSHEET_ID', ss.getId());
  if (!props.getProperty('ADMIN_TOKEN')) props.setProperty('ADMIN_TOKEN', Utilities.getUuid() + Utilities.getUuid());
  let voters = ss.getSheetByName(VOTER_SHEET) || ss.insertSheet(VOTER_SHEET);
  if (voters.getLastRow() === 0) { voters.appendRow(['nomor','nomorInduk','name']); VOTERS.forEach(v => voters.appendRow([v.nomor,v.nomorInduk,v.name])); }
  let votes = ss.getSheetByName(VOTE_SHEET) || ss.insertSheet(VOTE_SHEET);
  if (votes.getLastRow() === 0) votes.appendRow(['createdAt','nomorInduk','voterName','candidateId','candidateName']);
  let settings = ss.getSheetByName(SETTINGS_SHEET) || ss.insertSheet(SETTINGS_SHEET);
  if (settings.getLastRow() === 0) { settings.appendRow(['key','value']); settings.appendRow(['isOpen','TRUE']); }
  return {spreadsheetId:ss.getId(),adminToken:props.getProperty('ADMIN_TOKEN')};
}
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function db_() { const id=PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'); if(!id) throw new Error('Jalankan setupGreenGeneration() terlebih dahulu.'); return SpreadsheetApp.openById(id); }
function admin_(body) { const expected=PropertiesService.getScriptProperties().getProperty('ADMIN_TOKEN'); if(!expected || body.token!==expected) throw new Error('Akses admin ditolak. Periksa GG_ADMIN_KEY di Netlify.'); }
function readState_() { const ss=db_(), vs=ss.getSheetByName(VOTER_SHEET), sh=ss.getSheetByName(VOTE_SHEET), st=ss.getSheetByName(SETTINGS_SHEET); const voterRows=vs.getLastRow()>1?vs.getRange(2,1,vs.getLastRow()-1,3).getValues():[]; const voteRows=sh.getLastRow()>1?sh.getRange(2,1,sh.getLastRow()-1,5).getValues():[]; const settings=st.getLastRow()>1?st.getRange(2,1,st.getLastRow()-1,2).getValues():[]; const isOpen=String((settings.find(r=>r[0]==='isOpen')||[])[1]??'TRUE').toUpperCase()==='TRUE'; const roster=voterRows.map(r=>({nomor:Number(r[0]),nomorInduk:String(r[1]),name:String(r[2])})); const votes=voteRows.map(r=>({createdAt:new Date(r[0]).toISOString(),nomorInduk:String(r[1]),voterName:String(r[2]),candidateId:String(r[3]),candidateName:String(r[4])})); const counts={}; CANDIDATES.forEach(c=>counts[c.id]=0); votes.forEach(v=>{if(Object.prototype.hasOwnProperty.call(counts,v.candidateId))counts[v.candidateId]++;}); const updatedAt=votes.length?votes[votes.length-1].createdAt:null; return {state:{isOpen,roster,votes:votes.map(v=>({candidateId:v.candidateId,createdAt:v.createdAt}))},totals:{counts,total:votes.length,updatedAt}}; }
function doGet(e) { try { const data=readState_(); return json_({success:true,state:{isOpen:data.state.isOpen},totals:data.totals}); } catch(err) { return json_({success:false,message:String(err.message||err)}); } }
function doPost(e) { const lock=LockService.getScriptLock(); try { const body=JSON.parse(e.postData.contents||'{}'); const action=String(body.action||'submitVote'); if(['adminState','setVoting','addVoters','clearVotes'].includes(action)) admin_(body); if(action==='state') { const d=readState_(); return json_({success:true,state:{isOpen:d.state.isOpen},totals:d.totals}); } if(action==='adminState') return json_({success:true,...readState_()}); lock.waitLock(15000); const ss=db_(), voters=ss.getSheetByName(VOTER_SHEET), votes=ss.getSheetByName(VOTE_SHEET), settings=ss.getSheetByName(SETTINGS_SHEET);
    if(action==='submitVote') { const state=readState_(); if(!state.state.isOpen) throw new Error('Voting sedang ditutup.'); const nia=String(body.nomorInduk||'').replace(/\D/g,''); const candidate=CANDIDATES.find(c=>c.id===String(body.candidateId||'')); if(!candidate) throw new Error('Kandidat tidak valid.'); const voter=state.state.roster.find(v=>v.nomorInduk.replace(/\D/g,'')===nia); if(!voter) throw new Error('Nomor induk tidak terdaftar.'); if(state.state.votes.some(v=>v.nomorInduk.replace(/\D/g,'')===nia)) throw new Error('Nomor induk ini sudah memberikan suara.'); const now=new Date(); votes.appendRow([now,nia,voter.name,candidate.id,candidate.name]); const fresh=readState_(); return json_({success:true,vote:{createdAt:now.toISOString()},totals:fresh.totals}); }
    if(action==='setVoting') { const row=settings.getRange(2,1,Math.max(1,settings.getLastRow()-1),2).getValues().findIndex(r=>r[0]==='isOpen'); if(row<0) settings.appendRow(['isOpen',String(!!body.isOpen).toUpperCase()]); else settings.getRange(row+2,2).setValue(String(!!body.isOpen).toUpperCase()); return json_({success:true,...readState_()}); }
    if(action==='addVoters') { const current=readState_().state.roster; const seen=new Set(current.map(v=>v.nomorInduk)); let added=0; (Array.isArray(body.voters)?body.voters:[]).forEach(v=>{const nia=String(v.nomorInduk||v.nia||v.nomor_induk||'').replace(/\D/g,''); if(nia.length>=3&&!seen.has(nia)){voters.appendRow([voters.getLastRow(),nia,String(v.name||v.nama_lengkap||v.nama||'')]);seen.add(nia);added++;}}); return json_({success:true,added,...readState_()}); }
    if(action==='clearVotes') { if(votes.getLastRow()>1) votes.deleteRows(2,votes.getLastRow()-1); return json_({success:true,...readState_()}); }
    throw new Error('Aksi tidak dikenal.');
  } catch(err) { return json_({success:false,message:String(err.message||err)}); } finally { try{lock.releaseLock()}catch(_){} } }

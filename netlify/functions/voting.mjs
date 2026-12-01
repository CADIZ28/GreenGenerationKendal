export default async (request) => {
  if (request.method !== "POST") return new Response(JSON.stringify({success:false,message:"Method not allowed"}), {status:405,headers:{"content-type":"application/json"}});
  try {
    const body = await request.json();
    const action = String(body.action || "");
    const adminActions = new Set(["adminState","setVoting","addVoters","clearVotes"]);
    const secret = process.env.GG_ADMIN_KEY;
    if (adminActions.has(action) && (!secret || body.adminKey !== secret)) return new Response(JSON.stringify({success:false,message:"Akses admin ditolak. Silakan login ulang atau periksa konfigurasi admin."}), {status:403,headers:{"content-type":"application/json"}});
    const endpoint = process.env.GOOGLE_APPS_SCRIPT_URL;
    if (!endpoint) return new Response(JSON.stringify({success:false,message:"Backend belum dikonfigurasi: GOOGLE_APPS_SCRIPT_URL belum diatur di Netlify."}), {status:503,headers:{"content-type":"application/json"}});
    const payload = {...body, token: adminActions.has(action) ? secret : undefined}; delete payload.adminKey;
    const upstream = await fetch(endpoint, {method:"POST",headers:{"content-type":"text/plain;charset=utf-8"},body:JSON.stringify(payload),redirect:"follow"});
    const raw = await upstream.text();
    let data; try { data = JSON.parse(raw); } catch { throw new Error("Respons Google Apps Script bukan JSON. Periksa deployment Web App."); }
    return new Response(JSON.stringify(data), {status: upstream.ok ? 200 : upstream.status,headers:{"content-type":"application/json","cache-control":"no-store"}});
  } catch (error) {
    return new Response(JSON.stringify({success:false,message:error.message || "Backend voting gagal dihubungi."}), {status:502,headers:{"content-type":"application/json"}});
  }
};

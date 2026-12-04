const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const ADMIN_ACTIONS = new Set([
  "adminState",
  "setVoting",
  "addVoters",
  "removeVoter",
  "setCandidates",
  "setTitle",
  "setMaintenance",
  "setCountdowns",
  "clearVotes",
]);

export default async (request) => {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ success: false, message: "Method not allowed" }), {
      status: 405,
      headers: JSON_HEADERS,
    });
  }

  try {
    const body = await request.json();
    const action = String(body.action || "submitVote");
    const isAdmin = ADMIN_ACTIONS.has(action);
    const secret = process.env.GG_ADMIN_KEY;

    if (isAdmin && (!secret || body.adminKey !== secret)) {
      return new Response(
        JSON.stringify({ success: false, message: "Akses admin ditolak. Silakan login ulang atau periksa konfigurasi admin." }),
        { status: 403, headers: JSON_HEADERS },
      );
    }

    const endpoint = process.env.GOOGLE_APPS_SCRIPT_URL;
    if (!endpoint) {
      return new Response(
        JSON.stringify({ success: false, message: "Backend belum dikonfigurasi: GOOGLE_APPS_SCRIPT_URL belum diatur di Netlify." }),
        { status: 503, headers: JSON_HEADERS },
      );
    }

    const payload = { ...body, action };
    if (isAdmin) payload.token = secret;
    delete payload.adminKey;

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
      cache: "no-store",
    });

    const raw = await upstream.text();
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("Respons Google Apps Script bukan JSON. Periksa deployment Web App.");
    }

    return new Response(JSON.stringify(data), {
      status: upstream.ok ? 200 : upstream.status,
      headers: JSON_HEADERS,
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, message: error.message || "Backend voting gagal dihubungi." }),
      { status: 502, headers: JSON_HEADERS },
    );
  }
};

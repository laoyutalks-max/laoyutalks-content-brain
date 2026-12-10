const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const MAX_BODY = 128 * 1024;
function response(data, status = 200, headers = {}) { return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...headers } }); }
function cors(request, env) {
  const origin = request.headers.get("Origin"), allowed = env.APP_ORIGIN;
  if (!origin || !allowed || origin !== allowed) return {};
  return { "access-control-allow-origin": origin, "access-control-allow-methods": "GET,POST,PATCH,PUT,OPTIONS", "access-control-allow-headers": "Authorization,Content-Type", "access-control-max-age": "86400", "vary": "Origin" };
}
async function supabase(env, path, token, options = {}) {
  return fetch(env.SUPABASE_URL.replace(/\/$/, "") + path, { ...options, headers: { apikey: env.SUPABASE_ANON_KEY, authorization: "Bearer " + token, "content-type": "application/json", ...(options.headers || {}) } });
}
async function authenticate(request, env) {
  const match = /^Bearer\s+(.+)$/i.exec(request.headers.get("Authorization") || "");
  if (!match) return null;
  const r = await fetch(env.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/user", { headers: { apikey: env.SUPABASE_ANON_KEY, authorization: "Bearer " + match[1] } });
  if (!r.ok) return null;
  const user = await r.json();
  return user && user.id ? { user, token: match[1] } : null;
}
async function readBody(request) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY) throw new Error("Request body too large");
  const raw = await request.text();
  if (raw.length > MAX_BODY) throw new Error("Request body too large");
  return raw ? JSON.parse(raw) : {};
}
async function workspaceFor(env, auth) {
  const path = "/rest/v1/workspace_members?select=workspace_id&user_id=eq." + encodeURIComponent(auth.user.id) + "&limit=1";
  const r = await supabase(env, path, auth.token);
  if (!r.ok) throw new Error("Could not resolve workspace");
  const rows = await r.json();
  return rows[0]?.workspace_id || null;
}
export default {
  async fetch(request, env) {
    const headers = cors(request, env), origin = request.headers.get("Origin");
    if (origin && (!env.APP_ORIGIN || origin !== env.APP_ORIGIN)) return response({ error: "Origin not allowed" }, 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY || !env.APP_ORIGIN) return response({ error: "API is not configured" }, 503, headers);
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/v1/")) return response({ error: "Not found" }, 404, headers);
    let auth;
    try { auth = await authenticate(request, env); } catch { return response({ error: "Authentication service unavailable" }, 503, headers); }
    if (!auth) return response({ error: "Sign-in required" }, 401, headers);
    if (!env.OWNER_USER_ID || auth.user.id !== env.OWNER_USER_ID) return response({ error: "This creator workspace is restricted to its configured owner" }, 403, headers);
    try {
      if (url.pathname === "/api/v1/episodes" && request.method === "GET") {
        const r = await supabase(env, "/rest/v1/episodes?select=id,title,topic,series,language,status,created_at,updated_at&order=created_at.desc", auth.token);
        return new Response(await r.text(), { status: r.status, headers: { ...headers, ...JSON_HEADERS } });
      }
      if (url.pathname === "/api/v1/episodes" && request.method === "POST") {
        const body = await readBody(request), title = String(body.title || "").trim();
        if (!title || title.length > 120) return response({ error: "Title is required (maximum 120 characters)" }, 400, headers);
        const workspaceId = await workspaceFor(env, auth);
        if (!workspaceId) return response({ error: "No workspace membership found" }, 403, headers);
        const payload = { workspace_id: workspaceId, title, topic: String(body.topic || "").slice(0, 4000), series: String(body.series || "AI × Manufacturing").slice(0, 80), language: String(body.language || "English + 中文").slice(0, 40), status: "Idea" };
        const r = await supabase(env, "/rest/v1/episodes", auth.token, { method: "POST", headers: { prefer: "return=representation" }, body: JSON.stringify(payload) });
        return new Response(await r.text(), { status: r.status, headers: { ...headers, ...JSON_HEADERS } });
      }
      const episode = /^\/api\/v1\/episodes\/([0-9a-f-]+)$/.exec(url.pathname);
      if (episode && request.method === "PATCH") {
        const body = await readBody(request), update = {};
        for (const key of ["title", "topic", "series", "language", "status"]) if (body[key] !== undefined) update[key] = String(body[key]).slice(0, key === "topic" ? 4000 : 120);
        if (!Object.keys(update).length) return response({ error: "No supported fields supplied" }, 400, headers);
        const r = await supabase(env, "/rest/v1/episodes?id=eq." + episode[1], auth.token, { method: "PATCH", headers: { prefer: "return=representation" }, body: JSON.stringify(update) });
        return new Response(await r.text(), { status: r.status, headers: { ...headers, ...JSON_HEADERS } });
      }
      const script = /^\/api\/v1\/episodes\/([0-9a-f-]+)\/script$/.exec(url.pathname);
      if (script && request.method === "GET") {
        const r = await supabase(env, "/rest/v1/episode_scripts?select=body,version,updated_at&episode_id=eq." + script[1] + "&limit=1", auth.token);
        if (!r.ok) return new Response(await r.text(), { status: r.status, headers: { ...headers, ...JSON_HEADERS } });
        const rows = await r.json();
        return response(rows[0] || null, 200, headers);
      }
      if (script && request.method === "PUT") {
        const body = await readBody(request), content = String(body.body || "");
        if (!content.trim() || content.length > 100000) return response({ error: "Script must contain 1–100,000 characters" }, 400, headers);
        const r = await supabase(env, "/rest/v1/rpc/save_episode_script", auth.token, { method: "POST", body: JSON.stringify({ p_episode_id: script[1], p_body: content }) });
        return new Response(await r.text(), { status: r.status, headers: { ...headers, ...JSON_HEADERS } });
      }
      if (/\/(script\/generate|voice-jobs|video-jobs)$/.test(url.pathname) && request.method === "POST") return response({ error: "Generation provider is not configured. No job was created." }, 501, headers);
      return response({ error: "Route not found" }, 404, headers);
    } catch (error) {
      const message = error instanceof SyntaxError ? "Invalid JSON body" : error.message === "Request body too large" ? error.message : "Request could not be completed";
      return response({ error: message }, error instanceof SyntaxError || message === "Request body too large" ? 400 : 500, headers);
    }
  }
};
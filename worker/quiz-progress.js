const ALLOWED_ORIGIN = "https://teague22.github.io";
const MAX_BYTES = 1000000;
const CODE_RE = /^[A-Z0-9][A-Z0-9-]{3,31}$/;

function corsHeaders(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
  if (origin === ALLOWED_ORIGIN) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (url.pathname === "/" && request.method === "GET") {
      return json({ ok: true, service: "quiz-progress" }, 200, origin);
    }

    const match = url.pathname.match(/^\/progress\/([^/]+)$/);
    if (!match) return json({ error: "Not found" }, 404, origin);

    const code = decodeURIComponent(match[1]).trim().toUpperCase();
    if (!CODE_RE.test(code)) return json({ error: "Invalid code" }, 400, origin);
    if (!env.PROGRESS) return json({ error: "KV binding PROGRESS is missing" }, 500, origin);

    const key = "progress:" + code;

    if (request.method === "GET") {
      const value = await env.PROGRESS.get(key);
      if (value === null) return json({ error: "No progress saved for this code" }, 404, origin);
      return new Response(value, {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
      });
    }

    if (request.method === "PUT") {
      const body = await request.text();
      if (body.length > MAX_BYTES) return json({ error: "Progress is too large" }, 413, origin);
      try { JSON.parse(body); } catch { return json({ error: "Body must be JSON" }, 400, origin); }
      await env.PROGRESS.put(key, body);
      return json({ ok: true, code }, 200, origin);
    }

    return json({ error: "Method not allowed" }, 405, origin);
  },
};

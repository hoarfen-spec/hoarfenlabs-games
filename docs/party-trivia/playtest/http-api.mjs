import {
  bearer,
  createRoom,
  csrfOk,
  getEvents,
  health,
  joinRoom,
  json,
  pushEvent,
  readJson,
  validPin,
} from "./rooms.mjs";

function pinFrom(path, suffix) {
  const m = path.match(suffix);
  return m ? m[1] : "";
}

export async function handleApi(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method || "GET";

  if (path === "/health" || path === "/api/health") {
    const body = await health();
    return json(body, body.ok ? 200 : 503);
  }

  if (path === "/api/rooms" && method === "POST") {
    if (!csrfOk(request)) return json({ error: "csrf" }, 403);
    try {
      return json(await createRoom());
    } catch (err) {
      return json({ error: "busy" }, err.status || 503);
    }
  }

  const joinPin = pinFrom(path, /^\/api\/rooms\/(\d{6})\/join$/);
  if (joinPin && method === "POST") {
    if (!csrfOk(request)) return json({ error: "csrf" }, 403);
    if (!validPin(joinPin)) return json({ error: "pin" }, 400);
    const room = await joinRoom(joinPin);
    if (!room) return json({ error: "missing" }, 404);
    return json(room);
  }

  const pin = pinFrom(path, /^\/api\/rooms\/(\d{6})$/);
  if (pin && method === "GET") {
    const token = bearer(request);
    const after = Number(url.searchParams.get("after") || 0);
    const out = await getEvents(pin, after, token);
    if (out.error) return json({ error: out.error }, out.status || 401);
    return json(out);
  }

  if (pin && method === "POST") {
    if (!csrfOk(request)) return json({ error: "csrf" }, 403);
    const token = bearer(request);
    let body;
    try {
      body = await readJson(request);
    } catch (err) {
      return json({ error: err.message === "too_large" ? "too_large" : "json" }, err.status || 400);
    }
    const msg = body && typeof body.msg === "object" ? body.msg : body;
    if (!msg || typeof msg !== "object" || Array.isArray(msg)) return json({ error: "msg" }, 400);
    const out = await pushEvent(pin, token, msg);
    if (out.error) return json({ error: out.error }, out.status || 401);
    return json(out);
  }

  return json({ error: "not found" }, 404);
}

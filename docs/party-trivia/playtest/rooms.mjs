import crypto from "node:crypto";
import { sql } from "./db.mjs";

const PIN_RE = /^\d{6}$/;
const MAX_ROOMS = 40;
const MAX_EVENTS = 400;
const MAX_BODY = 32_000;
const ROOM_TTL_SQL = "interval '8 hours'";

export function csrfOk(request) {
  const method = request.method || "GET";
  if (method === "GET" || method === "HEAD") return true;
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site === "cross-site" || site === "same-site") return false;
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return false;
  return true;
}

export function bearer(request) {
  const raw = request.headers.get("authorization") || "";
  const m = raw.match(/^Bearer\s+(\S+)/i);
  return m ? m[1] : "";
}

export function validPin(pin) {
  return PIN_RE.test(String(pin || ""));
}

function newPin() {
  return String(100000 + crypto.randomInt(900000));
}

function newToken() {
  return crypto.randomBytes(18).toString("hex");
}

async function pruneOld() {
  await sql(`delete from game_rooms where created_at < now() - ${ROOM_TTL_SQL}`);
  const count = await sql("select count(*)::int as n from game_rooms");
  const n = count[0]?.n || 0;
  if (n >= MAX_ROOMS) {
    await sql(
      "delete from game_rooms where pin in (select pin from game_rooms order by created_at asc limit $1)",
      [Math.max(8, n - MAX_ROOMS + 8)],
    );
  }
}

export async function createRoom() {
  await pruneOld();
  for (let i = 0; i < 12; i++) {
    const pin = newPin();
    const hostKey = newToken();
    const token = newToken();
    try {
      await sql("insert into game_rooms (pin, host_key) values ($1, $2)", [pin, hostKey]);
      await sql("insert into game_tokens (token, pin, role) values ($1, $2, $3)", [token, pin, "host"]);
      return { pin, hostKey, token };
    } catch (err) {
      const dup = err && (err.code === "23505" || /duplicate|unique/i.test(String(err.message)));
      if (dup) continue;
      throw err;
    }
  }
  const error = new Error("pin_busy");
  error.status = 503;
  throw error;
}

export async function joinRoom(pin) {
  if (!validPin(pin)) return null;
  const rows = await sql("select pin from game_rooms where pin = $1", [pin]);
  if (!rows.length) return null;
  const token = newToken();
  await sql("insert into game_tokens (token, pin, role) values ($1, $2, $3)", [token, pin, "player"]);
  return { pin, token };
}

export async function getEvents(pin, after, token) {
  if (!validPin(pin) || !token) return { status: 401, error: "auth" };
  const ok = await sql("select role from game_tokens where token = $1 and pin = $2", [token, pin]);
  if (!ok.length) return { status: 401, error: "auth" };
  const seq = Number.isFinite(after) ? Math.max(0, after) : 0;
  const events = await sql(
    "select seq, body from game_events where pin = $1 and seq > $2 order by seq asc limit 80",
    [pin, seq],
  );
  return {
    events: events.map((row) => ({ seq: row.seq, msg: row.body })),
  };
}

export async function pushEvent(pin, token, msg) {
  if (!validPin(pin) || !token) return { status: 401, error: "auth" };
  const ok = await sql("select role from game_tokens where token = $1 and pin = $2", [token, pin]);
  if (!ok.length) return { status: 401, error: "auth" };
  const count = await sql("select count(*)::int as n from game_events where pin = $1", [pin]);
  if ((count[0]?.n || 0) >= MAX_EVENTS) return { status: 429, error: "full" };
  const seqRows = await sql("select coalesce(max(seq), 0)::int as n from game_events where pin = $1", [pin]);
  const seq = (seqRows[0]?.n || 0) + 1;
  await sql("insert into game_events (pin, seq, body) values ($1, $2, $3)", [
    pin,
    seq,
    msg,
  ]);
  return { seq };
}

export async function readJson(request) {
  const text = await request.text();
  if (text.length > MAX_BODY) {
    const error = new Error("too_large");
    error.status = 413;
    throw error;
  }
  if (!text) return {};
  return JSON.parse(text);
}

export async function health() {
  const out = { ok: true, name: "Mestre Bitaites", db: "off", pin: true };
  try {
    const rooms = await sql("select count(*)::int as n from game_rooms");
    out.db = "up";
    out.rooms = rooms[0]?.n || 0;
  } catch (err) {
    out.ok = false;
    out.db = "error";
  }
  return out;
}

export function json(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

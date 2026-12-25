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
  const site = String(request.headers.get("sec-fetch-site") || "").toLowerCase();
  if (site === "same-origin" || site === "none") return true;
  if (site === "cross-site" || site === "same-site") return false;
  const origin = request.headers.get("origin");
  if (origin && origin !== "null") return true;
  // Smart TVs often omit Sec-Fetch-Site and send Origin: null on same-origin fetch.
  // Room APIs do not use cookies; a cross-site page in a current browser sends cross-site.
  return !site;
}

export function bearer(request) {
  const raw = request.headers.get("authorization") || "";
  const m = raw.match(/^Bearer\s+(\S+)/i);
  return m ? m[1] : "";
}

export function validPin(pin) {
  return PIN_RE.test(String(pin || ""));
}

const MSG_TYPES = new Set(["join", "gather", "last", "ask", "play", "start", "end", "podium", "winner", "special", "sync", "score"]);
const SEATS = new Set(["child", "teen", "adult"]);
const CHARS = new Set(["certeza", "quase", "eco", "nuvem", "leme", "pebble"]);
const NIGHTS = new Set(["mesa", "japao"]);
const BANDS = new Set(["child", "family", "adult"]);
const GATHER_MODES = new Set(["off", "wait", "final"]);
const IMG_RE = /^img\/[a-z0-9._-]+\.(jpg|jpeg|png|svg)(\?v=\d+)?$/i;
const TOKEN_RE = /^[a-f0-9]{24,64}$/;

export function validToken(token) {
  return TOKEN_RE.test(String(token || ""));
}

function clipStr(value, n) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .slice(0, n);
}

function cleanImg(src) {
  const t = String(src || "");
  return IMG_RE.test(t) ? t : "img/topic-special.svg";
}

function cleanMask(arr) {
  if (!Array.isArray(arr)) return [0, 1];
  const nums = arr.map(Number).filter((n) => n === 0 || n === 1 || n === 2 || n === 3);
  const uniq = [...new Set(nums)].slice(0, 4);
  return uniq.length ? uniq.sort((a, b) => a - b) : [0, 1];
}

export function cleanPlayer(p) {
  if (!p || typeof p !== "object") return null;
  const id = clipStr(p.id, 40);
  if (!id) return null;
  return {
    id,
    name: clipStr(p.name, 24) || "Jogador",
    seat: SEATS.has(p.seat) ? p.seat : "adult",
    char: CHARS.has(p.char) ? p.char : "nuvem",
    said: clipStr(p.said, 80),
  };
}

function cleanGather(g) {
  if (!g || typeof g !== "object") return null;
  const players = Array.isArray(g.players) ? g.players.slice(0, 8).map(cleanPlayer).filter(Boolean) : [];
  const endsAt = Number(g.endsAt);
  return {
    mode: GATHER_MODES.has(g.mode) ? g.mode : "wait",
    endsAt: Number.isFinite(endsAt) ? endsAt : 0,
    players,
  };
}

function cleanLobby(lobby) {
  if (!lobby || typeof lobby !== "object") return null;
  const out = {};
  for (const seat of SEATS) {
    const row = lobby[seat] && typeof lobby[seat] === "object" ? lobby[seat] : {};
    out[seat] = {
      char: CHARS.has(row.char) ? row.char : "nuvem",
      said: clipStr(row.said, 80),
    };
  }
  return out;
}

function cleanQuestion(q) {
  if (!q || typeof q !== "object") return null;
  const options = Array.isArray(q.options) ? q.options.slice(0, 4).map((o) => clipStr(o, 120)) : [];
  while (options.length < 4) options.push("—");
  const correct = Number(q.correct);
  const teenN = Number(q.teenN);
  const out = {
    id: clipStr(q.id, 48),
    topic: clipStr(q.topic, 80),
    topicKey: clipStr(q.topicKey, 40),
    img: cleanImg(q.img),
    nav: clipStr(q.nav, 40),
    whose: clipStr(q.whose, 48),
    owner: clipStr(q.owner, 48),
    band: BANDS.has(q.band) ? q.band : "family",
    teenN: teenN === 3 || teenN === 4 ? teenN : 4,
    stem: clipStr(q.stem, 280),
    options,
    correct: Number.isInteger(correct) && correct >= 0 && correct < 4 ? correct : 0,
    explain: clipStr(q.explain, 200),
    mask: {
      child: cleanMask(q.mask && q.mask.child),
      teen: cleanMask(q.mask && q.mask.teen),
      adult: cleanMask(q.mask && q.mask.adult),
    },
  };
  if (q.oven === true) out.oven = true;
  return out;
}

function cleanDealt(dealt) {
  if (!dealt || typeof dealt !== "object") return null;
  const out = { mesa: [], japao: [] };
  for (const night of NIGHTS) {
    if (!Array.isArray(dealt[night])) continue;
    out[night] = dealt[night].slice(0, 40).map(cleanQuestion).filter(Boolean);
  }
  return out;
}

export function sanitizeMsg(raw, pin) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  if (!MSG_TYPES.has(raw.type)) return null;
  const out = { type: raw.type };
  if (validPin(pin)) out.pin = pin;
  else if (validPin(raw.pin)) out.pin = raw.pin;
  if (NIGHTS.has(raw.night)) out.night = raw.night;
  if (Number.isInteger(raw.round) && raw.round >= 0 && raw.round < 200) out.round = raw.round;
  if (raw.gather) {
    const gather = cleanGather(raw.gather);
    if (gather) out.gather = gather;
  }
  if (raw.lobby) {
    const lobby = cleanLobby(raw.lobby);
    if (lobby) out.lobby = lobby;
  }
  if (raw.player) {
    const player = cleanPlayer(raw.player);
    if (player) out.player = player;
  }
  if (raw.dealt) {
    const dealt = cleanDealt(raw.dealt);
    if (dealt) out.dealt = dealt;
  }
  if (raw.type === "score") {
    const who = clipStr(raw.who, 40);
    if (who) out.who = who;
    const last = String(raw.last || "");
    if (last === "ok" || last === "bad" || last === "miss") out.last = last;
    const total = Number(raw.total);
    if (Number.isFinite(total)) out.total = Math.max(0, Math.min(99999, Math.round(total)));
    const lastScore = Number(raw.lastScore);
    if (Number.isFinite(lastScore)) out.lastScore = Math.max(0, Math.min(9999, Math.round(lastScore)));
  }
  return out;
}

export async function verifyToken(pin, token) {
  if (!validPin(pin) || !validToken(token)) return false;
  const ok = await sql("select 1 from game_tokens where token = $1 and pin = $2", [token, pin]);
  return ok.length > 0;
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
  if (!validPin(pin) || !validToken(token)) return { status: 401, error: "auth" };
  if (!(await verifyToken(pin, token))) return { status: 401, error: "auth" };
  const seq = Number.isFinite(after) ? Math.max(0, after) : 0;
  const events = await sql(
    "select seq, body from game_events where pin = $1 and seq > $2 order by seq asc limit 80",
    [pin, seq],
  );
  return {
    events: events
      .map((row) => {
        const msg = sanitizeMsg(row.body, pin);
        return msg ? { seq: row.seq, msg } : null;
      })
      .filter(Boolean),
  };
}

export async function pushEvent(pin, token, msg) {
  if (!validPin(pin) || !validToken(token)) return { status: 401, error: "auth" };
  if (!(await verifyToken(pin, token))) return { status: 401, error: "auth" };
  const clean = sanitizeMsg(msg, pin);
  if (!clean) return { status: 400, error: "msg" };
  const count = await sql("select count(*)::int as n from game_events where pin = $1", [pin]);
  if ((count[0]?.n || 0) >= MAX_EVENTS) return { status: 429, error: "full" };
  const seqRows = await sql("select coalesce(max(seq), 0)::int as n from game_events where pin = $1", [pin]);
  const seq = (seqRows[0]?.n || 0) + 1;
  await sql("insert into game_events (pin, seq, body) values ($1, $2, $3)", [
    pin,
    seq,
    clean,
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

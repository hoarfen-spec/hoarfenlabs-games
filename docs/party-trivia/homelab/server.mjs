import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.STATIC_ROOT || path.resolve(__dirname, "../playtest");
const PORT = Number(process.env.PORT || 8765);
const DATABASE_URL = process.env.DATABASE_URL || "";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8"
};

const pool = DATABASE_URL ? new pg.Pool({ connectionString: DATABASE_URL }) : null;

async function health() {
  const out = { ok: true, name: "Mestre Bitaites", db: "off" };
  if (!pool) return out;
  try {
    const packs = await pool.query("select count(*)::int as n from packs");
    const chars = await pool.query("select count(*)::int as n from characters");
    out.db = "up";
    out.packs = packs.rows[0].n;
    out.characters = chars.rows[0].n;
  } catch (err) {
    out.ok = false;
    out.db = String(err.message);
  }
  return out;
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/health") {
    const body = await health();
    res.writeHead(body.ok ? 200 : 503, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(body));
    return;
  }
  let rel = url.pathname === "/" ? "/index.html" : url.pathname;
  rel = path.normalize(rel).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(ROOT, rel);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  sendFile(res, filePath);
});

const wss = new WebSocketServer({ server, path: "/ws" });
const rooms = new Map();

wss.on("connection", (socket, req) => {
  const url = new URL(req.url, "http://localhost");
  const room = url.searchParams.get("room") || "sala";
  if (!rooms.has(room)) rooms.set(room, new Set());
  rooms.get(room).add(socket);
  socket.on("message", (raw) => {
    for (const peer of rooms.get(room)) {
      if (peer !== socket && peer.readyState === 1) peer.send(String(raw));
    }
  });
  socket.on("close", () => {
    rooms.get(room)?.delete(socket);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("Mestre Bitaites on :" + PORT + " (static " + ROOT + ")");
});

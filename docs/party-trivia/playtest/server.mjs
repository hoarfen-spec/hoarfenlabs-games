import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import { handleApi } from "./http-api.mjs";
import { sanitizeMsg, validPin, verifyToken } from "./rooms.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.STATIC_ROOT || path.resolve(__dirname, "public");
const PORT = Number(process.env.PORT || 8765);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

function toRequest(req) {
  const host = req.headers.host || "127.0.0.1";
  const url = `http://${host}${req.url}`;
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value == null) continue;
    headers.set(key, Array.isArray(value) ? value.join(", ") : String(value));
  }
  const method = req.method || "GET";
  if (method === "GET" || method === "HEAD") {
    return new Request(url, { method, headers });
  }
  return new Request(url, { method, headers, body: req, duplex: "half" });
}

async function sendWeb(res, response) {
  const headers = {};
  response.headers.forEach((value, key) => {
    headers[key] = value;
  });
  res.writeHead(response.status, headers);
  res.end(Buffer.from(await response.arrayBuffer()));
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
  if (url.pathname === "/health" || url.pathname.startsWith("/api/")) {
    try {
      await sendWeb(res, await handleApi(await toRequest(req)));
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "server" }));
    }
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
  const room = url.searchParams.get("room") || "";
  const token = url.searchParams.get("token") || "";
  if (!validPin(room) || !token) {
    socket.close(4401);
    return;
  }
  let joined = false;
  verifyToken(room, token)
    .then((ok) => {
      if (!ok || socket.readyState !== 1) {
        socket.close(4401);
        return;
      }
      if (!rooms.has(room)) rooms.set(room, new Set());
      rooms.get(room).add(socket);
      joined = true;
    })
    .catch(() => {
      socket.close(4401);
    });
  socket.on("message", (raw) => {
    if (!joined) return;
    let parsed;
    try {
      parsed = JSON.parse(String(raw));
    } catch {
      return;
    }
    const clean = sanitizeMsg(parsed, room);
    if (!clean) return;
    const payload = JSON.stringify(clean);
    for (const peer of rooms.get(room) || []) {
      if (peer !== socket && peer.readyState === 1) peer.send(payload);
    }
  });
  socket.on("close", () => {
    rooms.get(room)?.delete(socket);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("Mestre Bitaites on :" + PORT + " (static " + ROOT + ")");
});

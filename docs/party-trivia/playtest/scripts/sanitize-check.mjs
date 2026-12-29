import { csrfOk, sanitizeMsg } from "../rooms.mjs";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

function hdr(map) {
  return new Request("https://mestre-bitaites.apps.grok.bot/api/rooms", {
    method: "POST",
    headers: map,
  });
}

if (!csrfOk(new Request("https://x.test/api/rooms"))) throw new Error("GET csrf");
if (!csrfOk(hdr({ "sec-fetch-site": "same-origin" }))) throw new Error("same-origin csrf");
if (!csrfOk(hdr({ "sec-fetch-site": "none" }))) throw new Error("none csrf");
if (csrfOk(hdr({ "sec-fetch-site": "cross-site" }))) throw new Error("cross-site should fail");
if (csrfOk(hdr({ "sec-fetch-site": "same-site" }))) throw new Error("same-site should fail");
if (!csrfOk(hdr({ origin: "null" }))) throw new Error("TV Origin null should pass");
if (!csrfOk(hdr({}))) throw new Error("TV missing Origin/site should pass");
if (!csrfOk(hdr({ origin: "https://mestre-bitaites.apps.grok.bot" }))) throw new Error("real origin should pass");
if (csrfOk(hdr({ origin: "https://evil.test", "sec-fetch-site": "cross-site" }))) {
  throw new Error("evil cross-site should fail");
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (fs.existsSync(path.join(root, "app/page.js"))) {
  throw new Error("app/page.js 307 would break TVs; keep / rewrite instead");
}
const cfg = fs.readFileSync(path.join(root, "next.config.mjs"), "utf8");
if (!cfg.includes('source: "/"') || !cfg.includes('destination: "/index.html"')) {
  throw new Error("next.config must rewrite / to /index.html");
}
const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
if (!html.includes("qrcode.js")) throw new Error("index must load qrcode.js");
if (!html.includes('new URL("/index.html", location.origin)')) {
  throw new Error("join URL must use location.origin");
}
if (!html.includes('searchParams.set("j", "1")')) throw new Error("join URL needs j=1");
if (!html.includes('data-join-qr')) throw new Error("PIN screen needs QR");
if (!html.includes("|| 15000")) throw new Error("questions need +5s (ANSWER_MS 15000)");
if (!html.includes("if (host) endRound(true)")) throw new Error("only the TV clock may end the round");
if (!html.includes("if (!isHostDevice()) return")) throw new Error("phones must not kickIfIdle");
if (!html.includes("m.type === \"end\" && !isHostDevice()")) throw new Error("phones follow TV end");

const qrSrc = fs.readFileSync(path.join(root, "public/qrcode.js"), "utf8");
const ctx = { module: { exports: {} }, exports: {} };
vm.runInNewContext(qrSrc + "\nthis.qrcode = typeof qrcode === 'function' ? qrcode : module.exports;", ctx);
const join = "https://mestre-bitaites.apps.grok.bot/index.html?pin=123456&j=1#p";
const qr = ctx.qrcode(0, "M");
qr.addData(join);
qr.make();
const svg = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
if (!svg.includes("<svg") || !svg.includes("viewBox")) throw new Error("qr svg");
if (join.includes("location.host") || html.includes("X-Forwarded-Host")) {
  throw new Error("join must not use Host");
}

const pin = "123456";
const bad = sanitizeMsg({
  type: "play",
  pin,
  dealt: {
    mesa: [{
      id: "x",
      topic: "<img src=x onerror=alert(1)>",
      img: "javascript:alert(1)",
      stem: "<script>alert(1)</script>",
      options: ["<b>a</b>", "b", "c", "d"],
      explain: "<svg onload=alert(1)>",
      band: "family",
      correct: 0,
    }],
  },
}, pin);
if (!bad || !bad.dealt) throw new Error("expected sanitized dealt");
if (bad.dealt.mesa[0].img !== "img/topic-special.svg") throw new Error("img allowlist failed");
const noType = sanitizeMsg({ dealt: { mesa: [] } }, pin);
if (noType) throw new Error("unknown type should drop");
const score = sanitizeMsg({ type: "score", who: "p-abc", last: "ok", total: 180, lastScore: 180, round: 2 }, pin);
if (!score || score.who !== "p-abc" || score.total !== 180 || score.last !== "ok") throw new Error("score sanitize");
const scoreXss = sanitizeMsg({ type: "score", who: "<img>", last: "hack", total: -3 }, pin);
if (scoreXss.last) throw new Error("bad last should drop");
if (scoreXss.total !== 0) throw new Error("neg total should clamp");
const proto = sanitizeMsg({ type: "play", dealt: { mesa: [{ img: "https://evil.test/x.jpg", options: ["a","b","c","d"], correct: 0 }] } }, pin);
if (proto.dealt.mesa[0].img !== "img/topic-special.svg") throw new Error("remote img should drop");
const podium = sanitizeMsg({ type: "podium", round: 3 }, pin);
if (!podium || podium.type !== "podium" || podium.round !== 3) throw new Error("podium type");
const winner = sanitizeMsg({ type: "winner", round: 12 }, pin);
if (!winner || winner.type !== "winner") throw new Error("winner type");
console.log("sanitize-check ok");

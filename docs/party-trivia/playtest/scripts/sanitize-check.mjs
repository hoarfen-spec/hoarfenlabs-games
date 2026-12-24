import { sanitizeMsg } from "../rooms.mjs";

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

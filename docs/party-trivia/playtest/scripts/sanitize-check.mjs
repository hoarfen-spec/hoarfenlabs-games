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
const proto = sanitizeMsg({ type: "play", dealt: { mesa: [{ img: "https://evil.test/x.jpg", options: ["a","b","c","d"], correct: 0 }] } }, pin);
if (proto.dealt.mesa[0].img !== "img/topic-special.svg") throw new Error("remote img should drop");
console.log("sanitize-check ok");

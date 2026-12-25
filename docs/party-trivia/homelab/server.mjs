import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
if (!process.env.STATIC_ROOT) {
  process.env.STATIC_ROOT = path.resolve(__dirname, "../playtest/public");
}
await import("../playtest/server.mjs");

import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const outRoot = "C:/Users/nb24233/Documents/Codex/2026-07-15/qu/game-hosting/output/previews";
const baseUrl = "http://192.168.0.220";

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function resetSlug(slug) {
  await fs.rm(path.join(outRoot, slug), { recursive: true, force: true });
  await ensureDir(path.join(outRoot, slug));
}

async function shot(page, slug, index) {
  await ensureDir(path.join(outRoot, slug));
  await page.screenshot({
    path: path.join(outRoot, slug, `${String(index).padStart(2, "0")}.png`),
    fullPage: false
  });
}

async function captureDuelixOnline(browser) {
  await resetSlug("duelix");
  const host = await browser.newContext({ viewport: { width: 1440, height: 980 } });
  const guest = await browser.newContext({ viewport: { width: 1440, height: 980 } });
  const hostPage = await host.newPage();
  const guestPage = await guest.newPage();

  await hostPage.goto(`${baseUrl}/g/duelix/`, { waitUntil: "networkidle" });
  await shot(hostPage, "duelix", 1);

  await hostPage.locator("#playerName").fill("Bruno");
  await hostPage.locator("#world").selectOption("escritoras");
  await hostPage.locator("#createRoom").click();
  await hostPage.waitForFunction(
    () => document.querySelector("#roomLabel")?.textContent?.trim() !== "----"
  );
  await shot(hostPage, "duelix", 2);

  const roomCode = (await hostPage.locator("#roomLabel").textContent())?.trim() ?? "";
  await guestPage.goto(`${baseUrl}/g/duelix/`, { waitUntil: "networkidle" });
  await guestPage.locator("#playerName").fill("Lara");
  await guestPage.locator("#roomCode").fill(roomCode);
  await guestPage.locator("#joinRoom").click();
  await hostPage.waitForFunction(
    () => document.querySelector("#enemyName")?.textContent?.trim() !== "-"
  );
  await shot(guestPage, "duelix", 3);
  await shot(hostPage, "duelix", 4);

  await hostPage.locator("#bidValue").fill("5");
  await hostPage.locator("#bidAction").click();
  await hostPage.waitForTimeout(700);
  await shot(hostPage, "duelix", 5);

  await guest.close();
  await host.close();
}

async function captureDuelixSolo(browser) {
  await resetSlug("duelix-solo");
  const context = await browser.newContext({ viewport: { width: 1440, height: 980 } });
  const page = await context.newPage();

  await page.goto(`${baseUrl}/g/duelix-solo/`, { waitUntil: "networkidle" });
  await shot(page, "duelix-solo", 1);

  await page.locator("#opt-world").selectOption("escritoras");
  await page.waitForTimeout(300);
  await shot(page, "duelix-solo", 2);

  await page.locator("#opt-world").selectOption("herois");
  await page.locator("#name1").fill("Afonso");
  await page.locator("#name2").fill("Bruno");
  await page.getByRole("button", { name: /sortear 10 personagens/i }).click();
  await page.waitForTimeout(900);
  await shot(page, "duelix-solo", 3);

  await page.getByRole("button", { name: /estou a sentir-me com sorte/i }).click();
  await page.waitForTimeout(700);
  await shot(page, "duelix-solo", 4);

  await page.getByRole("button", { name: /roster/i }).click();
  await page.waitForTimeout(800);
  await shot(page, "duelix-solo", 5);

  await context.close();
}

async function captureAscendentes(browser) {
  await resetSlug("ascendentes");
  const context = await browser.newContext({ viewport: { width: 1440, height: 980 } });
  const page = await context.newPage();

  await page.goto(`${baseUrl}/g/ascendentes/`, { waitUntil: "networkidle" });
  for (let index = 1; index <= 5; index += 1) {
    await page.waitForTimeout(index === 1 ? 1200 : 1800);
    await shot(page, "ascendentes", index);
  }

  await context.close();
}

const browser = await chromium.launch({ headless: true });
try {
  await ensureDir(outRoot);
  await captureDuelixOnline(browser);
  await captureDuelixSolo(browser);
  await captureAscendentes(browser);
} finally {
  await browser.close();
}

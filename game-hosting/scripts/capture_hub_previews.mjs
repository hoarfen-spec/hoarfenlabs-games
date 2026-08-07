import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const playwright = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { chromium } = playwright;

const outputRoot = process.argv[2] || path.resolve("output", "previews");
const baseUrl = process.env.HUB_CAPTURE_BASE_URL || "http://192.168.0.220";
const familyCssDir =
  process.env.FAMILY_RPG_CSS_DIR ||
  "C:\\Users\\nb24233\\Documents\\Codex\\2026-07-15\\qu\\family-rpg\\.next\\static\\css";

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function freshDir(dir) {
  await fs.rm(dir, { recursive: true, force: true });
  await fs.mkdir(dir, { recursive: true });
}

async function loadFamilyCss() {
  const cssFiles = (await fs.readdir(familyCssDir))
    .filter((name) => name.endsWith(".css"))
    .sort();
  if (!cssFiles.length) {
    throw new Error(`No family RPG CSS bundle found in ${familyCssDir}`);
  }
  return fs.readFile(path.join(familyCssDir, cssFiles[0]), "utf8");
}

async function applyFamilyCss(page, css) {
  await page.addStyleTag({ content: css });
}

async function shot(page, slug, index) {
  const dir = path.join(outputRoot, slug);
  await ensureDir(dir);
  await page.screenshot({
    path: path.join(dir, `${String(index).padStart(2, "0")}.png`),
    fullPage: false
  });
}

async function familyRpgShots(browser) {
  const familyCss = await loadFamilyCss();
  const loginContext = await browser.newContext({
    viewport: { width: 1440, height: 980 },
    javaScriptEnabled: false
  });
  const loginPage = await loginContext.newPage();
  await loginPage.goto(`${baseUrl}/g/family-rpg/login`, { waitUntil: "domcontentloaded" });
  await applyFamilyCss(loginPage, familyCss);
  await shot(loginPage, "family-rpg", 1);
  await loginContext.close();

  const gmContext = await browser.newContext({
    viewport: { width: 1440, height: 980 },
    javaScriptEnabled: false
  });
  const gmAuth = await gmContext.request.post(`${baseUrl}/g/family-rpg/api/auth/pin`, {
    data: { name: "Bruno", pin: "4444" }
  });
  const gmData = await gmAuth.json();
  const gmPage = await gmContext.newPage();
  await gmPage.goto(`${baseUrl}${gmData.redirectTo}`, { waitUntil: "domcontentloaded" });
  await applyFamilyCss(gmPage, familyCss);
  await shot(gmPage, "family-rpg", 2);

  await gmPage.locator("textarea[name='body']").fill(
    "Uma névoa dourada rasteja pelas muralhas e deixa no ar um perfume a chuva antiga. Os ecos do vale pedem uma escolha cuidadosa."
  );
  await shot(gmPage, "family-rpg", 3);
  await gmContext.close();

  const playerContext = await browser.newContext({
    viewport: { width: 1440, height: 980 },
    javaScriptEnabled: false
  });
  const playerAuth = await playerContext.request.post(`${baseUrl}/g/family-rpg/api/auth/pin`, {
    data: { name: "Afonso", pin: "1111" }
  });
  const playerData = await playerAuth.json();
  const playerPage = await playerContext.newPage();
  await playerPage.goto(`${baseUrl}${playerData.redirectTo}`, { waitUntil: "domcontentloaded" });
  await applyFamilyCss(playerPage, familyCss);
  await shot(playerPage, "family-rpg", 4);

  await playerPage.mouse.wheel(0, 500);
  await playerPage.waitForTimeout(200);
  await shot(playerPage, "family-rpg", 5);
  await playerContext.close();
}

async function duelixShots(browser, slug) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 980 } });
  const page = await context.newPage();

  await page.goto(`${baseUrl}/g/${slug}/`, { waitUntil: "networkidle" });
  await shot(page, slug, 1);

  const worldSelect = page.locator("#opt-world");
  if (await worldSelect.count()) {
    await worldSelect.selectOption("escritoras");
    await page.waitForTimeout(400);
    await shot(page, slug, 2);
    await worldSelect.selectOption("herois");
    await page.waitForTimeout(400);
  }

  const name1 = page.locator("#name1");
  const name2 = page.locator("#name2");
  if (await name1.count()) {
    await name1.fill("Afonso");
    await name2.fill("Bruno");
  }

  await page.getByRole("button", { name: /sortear 10 personagens/i }).click();
  await page.waitForTimeout(900);
  await shot(page, slug, 3);

  const lucky = page.getByRole("button", { name: /estou a sentir-me com sorte/i });
  if (await lucky.count()) {
    await lucky.click();
    await page.waitForTimeout(700);
    await shot(page, slug, 4);
  }

  const rosterButton = page.getByRole("button", { name: /roster/i });
  if (await rosterButton.count()) {
    await rosterButton.click();
    await page.waitForTimeout(900);
    await shot(page, slug, 5);
  } else {
    await shot(page, slug, 5);
  }

  await context.close();
}

async function duelixOnlineShots(browser) {
  const host = await browser.newContext({ viewport: { width: 1440, height: 980 } });
  const guest = await browser.newContext({ viewport: { width: 1440, height: 980 } });
  const hostPage = await host.newPage();
  const guestPage = await guest.newPage();

  await hostPage.goto(`${baseUrl}/g/duelix/`, { waitUntil: "networkidle" });
  await shot(hostPage, "duelix", 1);

  await hostPage.locator("#playerName").fill("Bruno");
  await hostPage.locator("#world").selectOption("escritoras");
  await hostPage.locator("#createRoom").click();
  await hostPage.waitForFunction(() => {
    const room = document.querySelector("#roomLabel");
    return room && room.textContent && room.textContent.trim() !== "----";
  });
  await shot(hostPage, "duelix", 2);

  const roomCode = await hostPage.locator("#roomLabel").textContent();
  await guestPage.goto(`${baseUrl}/g/duelix/`, { waitUntil: "networkidle" });
  await guestPage.locator("#playerName").fill("Lara");
  await guestPage.locator("#roomCode").fill((roomCode || "").trim());
  await guestPage.locator("#joinRoom").click();
  await hostPage.waitForFunction(() => {
    const enemy = document.querySelector("#enemyName");
    return enemy && enemy.textContent && enemy.textContent.trim() !== "-";
  });
  await shot(guestPage, "duelix", 3);
  await shot(hostPage, "duelix", 4);

  await hostPage.locator("#bidValue").fill("5");
  await hostPage.locator("#bidAction").click();
  await hostPage.waitForTimeout(1000);
  await shot(hostPage, "duelix", 5);

  await guest.close();
  await host.close();
}

async function ascendentesShots(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 980 } });
  const page = await context.newPage();

  await page.goto(`${baseUrl}/g/ascendentes/`, { waitUntil: "networkidle" });

  const captureScene = async (index, mode, wave) => {
    await page.evaluate(
      async ({ selectedMode, selectedWave }) => {
        window.__ASC.beginGame(selectedMode);
        window.__ASC.setPaused(true);
        window.__ASC.G.wave = selectedWave;
        window.__ASC.G.spawned = 0;
        window.__ASC.G.quota = 8;
        window.__ASC.G.rush = false;
        window.__ASC.buildLayout();
        window.__ASC.resize();
        const toast = document.getElementById("toast");
        if (toast) {
          toast.classList.remove("on");
          toast.style.opacity = "0";
        }
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      },
      { selectedMode: mode, selectedWave: wave }
    );
    await page.waitForTimeout(300);
    await shot(page, "ascendentes", index);
  };

  await captureScene(1, "reis", 1);
  await captureScene(2, "reis", 21);
  await captureScene(3, "reis", 121);
  await captureScene(4, "paulinos", 1);
  await captureScene(5, "paulinos", 21);

  await context.close();
}

async function main() {
  await freshDir(outputRoot);
  const browser = await chromium.launch({ headless: true });

  try {
    await familyRpgShots(browser);
    await duelixOnlineShots(browser);
    await duelixShots(browser, "duelix-solo");
    await ascendentesShots(browser);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

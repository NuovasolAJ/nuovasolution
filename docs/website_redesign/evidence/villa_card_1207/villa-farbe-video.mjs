// Redesign 07.12. — the owner's preview of the colour + door + closing branch (villa_farbe_tuer): one ride video "Eingang bis Pool/Schluss"
// at 1366×768 with a visible label "Karte: Variante A+B" (Audit: so the owner does not mix the card question with colour/door), and stills:
// hero at rest, the door opening inside the hero, arrived at the hall, pool, and the closing block in both proposals (glass / none).
// usage: node villa-farbe-video.mjs <base> <outDir> <tag>
import { chromium } from "playwright";
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, outDir, tag] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const LABEL = "Farbe neu (Weg 1: +30 % Sättigung), Bauteile Stand 06.12. · Karte: Variante A+B · Tür früher, Schleier 0–8 % · Vorschlag, Zweig villa_farbe_tuer, nicht öffentlich";
const browser = await chromium.launch();
const url = `${base.replace(/\/$/, "")}/es/villa`;
const state = (page) => page.evaluate(() => { const v = document.querySelector(".villa"); return { stop: v?.getAttribute("data-villa-stop"), frame: Number(v?.getAttribute("data-villa-frame")), t: Number(v?.getAttribute("data-villa-t")), ride: Number(v?.getAttribute("data-villa-ride")), hfOpacity: getComputedStyle(document.querySelector(".hf-content")).opacity, veilOpacity: getComputedStyle(document.querySelector(".villa-veil")).opacity }; });
const addLabel = (page) => page.evaluate((text) => { const d = document.createElement("div"); d.id = "owner-label"; d.textContent = text; Object.assign(d.style, { position: "fixed", left: "0", right: "0", bottom: "0", zIndex: "9999", padding: "8px 16px", background: "rgba(14,14,15,.82)", color: "#fff", font: "15px 'Segoe UI', Arial", pointerEvents: "none" }); document.body.appendChild(d); }, LABEL);
const stopAt = async (page, key) => { for (let y = 0; y < 40000; y += 60) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); const s = await state(page); if (s.stop === key && s.t <= 0) { await page.waitForTimeout(1200); return y; } } throw new Error(`stop ${key} not reached`); };

// ---- stills ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1200);
  await addLabel(page);
  const shot = async (name) => page.screenshot({ path: join(outDir, `${tag}-${name}-1366.png`), fullPage: false });
  say(`rest y=0: ${JSON.stringify(await state(page))}`); await shot("1-eingang-ruhe");
  // the door inside the hero: first y with ride >= 0.35 and >= 0.7
  for (const [k, want] of [["2-tuer-geht-auf", 0.35], ["3-einfahrt", 0.7]]) {
    for (let y = 0; y < 3000; y += 10) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); const s = await state(page); if (s.ride >= want) { await page.waitForTimeout(900); say(`${k} y=${y}: ${JSON.stringify(await state(page))}`); await shot(k); break; } }
  }
  const yHall = await stopAt(page, "hall"); say(`hall y=${yHall}: ${JSON.stringify(await state(page))}`); await shot("4-halle");
  const yPool = await stopAt(page, "pool"); say(`pool y=${yPool}: ${JSON.stringify(await state(page))}`); await shot("5-pool");
  const yBird = await stopAt(page, "bird"); say(`bird y=${yBird}: ${JSON.stringify(await state(page))}`);
  // the closing block, scrolled fully into view, in both proposals
  await page.evaluate(() => document.querySelector(".closing")?.scrollIntoView({ block: "center" })); await page.waitForTimeout(900);
  const closingNames = { "glass-right": "helles-glas-rechts-EMPFEHLUNG", glass: "helles-glas-breit", none: "ohne-kasten", dark: "heute-dunkel" };
  for (const v of ["glass-right", "glass", "none", "dark"]) {
    await page.evaluate((v) => document.querySelector("[data-villa]")?.setAttribute("data-closing", v), v);
    await page.waitForTimeout(500);
    const m = await page.evaluate(() => { const p = document.querySelector(".closing-panel"); const cs = getComputedStyle(p); const b = p.getBoundingClientRect(); return { bg: cs.backgroundColor, color: cs.color, w: Math.round(b.width), h: Math.round(b.height), left: Math.round(b.left) }; });
    say(`closing ${v}: ${JSON.stringify(m)}`); await shot(`6-schluss-${closingNames[v]}`);
  }
  await ctx.close();
}
// ---- video ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, recordVideo: { dir: outDir, size: { width: 1366, height: 768 } } });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);
  await addLabel(page);
  const end = await page.evaluate(() => (document.querySelector(".closing")?.getBoundingClientRect().top ?? 0) + scrollY - 120);
  // a slow, even ride: ~24 s to the closing, pauses at the four card stops
  const step = Math.max(8, Math.round(end / (24 * 60)));
  let lastStop = "";
  for (let y = 0; y <= end; y += step) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(16);
    const s = await state(page);
    if (s.stop !== lastStop) { lastStop = s.stop; if (["hall", "room", "balcony", "pool", "bird"].includes(s.stop) && s.t <= 0) await page.waitForTimeout(1800); }
  }
  await page.waitForTimeout(2500);
  const video = page.video();
  await ctx.close();
  const p = await video.path();
  const final = join(outDir, `${tag}-eingang-bis-schluss-1366.webm`);
  renameSync(p, final);
  say(`video -> ${final}`);
}
await browser.close();
writeFileSync(join(outDir, `${tag}-messung.txt`), out.join("\n") + "\n", "utf8");

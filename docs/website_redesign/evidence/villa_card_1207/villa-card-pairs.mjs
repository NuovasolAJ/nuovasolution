// Redesign — the rail variants A / B / A+B (07.12.): before/after pictures for the owner at 1366×768 and a measurement.
// usage: node villa-card-pairs.mjs <base> <label> <outDir> [mode]   mode = a | b | ab | c forces data-rail-mode on the built page
// (all four variants' CSS ships in the build; the built default is VILLA_RAIL.mode). Pictures at the hall stop (held) and between
// hall and stairs (moving). Measures: rail width, visible or not, cards visible or not, and the share of the viewport the rail covers.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [base, label, outDir, mode] = process.argv.slice(2);
if (!base || !label || !outDir) { console.error("usage: node villa-card-pairs.mjs <base> <label> <outDir> [mode]"); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(`${base.replace(/\/$/, "")}/es/villa`, { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(800);
const force = async () => { if (mode) await page.evaluate((m) => document.querySelector("[data-villa-rail]")?.setAttribute("data-rail-mode", m), mode); };
const stopAt = async (key) => {
  for (let y = 0; y < 40000; y += 60) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(16);
    if ((await page.evaluate(() => document.querySelector(".villa")?.getAttribute("data-villa-stop"))) === key) { await page.waitForTimeout(900); return y; }
  }
  throw new Error(`stop ${key} not reached`);
};
const at = async (y) => { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(900); await force(); await page.waitForTimeout(400); };
const measure = async () => page.evaluate(() => {
  const r = document.querySelector("[data-villa-rail]"); if (!r) return { rail: "none" };
  const cs = getComputedStyle(r), b = r.getBoundingClientRect();
  const visible = cs.visibility !== "hidden" && Number(cs.opacity) > 0.01;
  const cards = r.querySelector(".vr-cards"); const cardsShown = cards ? getComputedStyle(cards).display !== "none" : false;
  const cover = visible ? Math.round((b.width * b.height) / (innerWidth * innerHeight) * 1000) / 10 : 0;
  return { mode: r.getAttribute("data-rail-mode"), held: r.getAttribute("data-rail-held"), stop: document.querySelector(".villa")?.getAttribute("data-villa-stop"), t: document.querySelector(".villa")?.getAttribute("data-villa-t"), visible, cardsShown, w: Math.round(b.width), h: Math.round(b.height), coverPct: cover };
});
const shot = async (name) => { await page.screenshot({ path: join(outDir, name), fullPage: false }); };

const yHall = await stopAt("hall");
// "between" = halfway through the move from the hall to the stairs (the stage's t ≈ 0.5), not the midpoint in pixels (the move happens in the zone at the end of the span)
let yBetween = yHall;
for (let y = yHall; y < yHall + 6000; y += 20) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(16);
  const s = await page.evaluate(() => ({ stop: document.querySelector(".villa")?.getAttribute("data-villa-stop"), t: Number(document.querySelector(".villa")?.getAttribute("data-villa-t")) }));
  if (s.stop !== "hall") break;
  if (s.t >= 0.45) { yBetween = y; break; }
}
const tag = mode ? `${label}-${mode}` : label;
await at(yHall); const m1 = await measure(); await shot(`rail-${tag}-hall-stop.png`); say(`${tag} hall stop: ${JSON.stringify(m1)}`);
await at(yBetween); const m2 = await measure(); await shot(`rail-${tag}-between.png`); say(`${tag} between: ${JSON.stringify(m2)}`);
// the way back: at the stop again the rail must be back
await at(yHall); const m3 = await measure(); say(`${tag} hall stop again: ${JSON.stringify(m3)}`);
await browser.close();
writeFileSync(join(outDir, `rail-${tag}.txt`), out.join("\n") + "\n", "utf8");

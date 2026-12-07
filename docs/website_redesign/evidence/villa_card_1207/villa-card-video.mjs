// Redesign — the owner wants to SEE A, B (and today's state) before deciding (07.12.): a short screen video of the scroll ride at
// 1366×768 from before the hall stop to the stairs stop (~15 s), plus three stills (before the stop, at the stop, between two stops).
// usage: node villa-card-video.mjs <base> <label> <outDir> [mode]   mode = a | b | ab | c forces data-rail-mode (kept by an observer)
import { chromium } from "playwright";
import { mkdirSync, renameSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [base, label, outDir, mode] = process.argv.slice(2);
if (!base || !label || !outDir) { console.error("usage: node villa-card-video.mjs <base> <label> <outDir> [mode]"); process.exit(2); }
const tag = mode ? `${label}-${mode}` : label;
const vidDir = join(outDir, `video-${tag}`);
mkdirSync(vidDir, { recursive: true });
const out = [];
const say = (s) => { out.push(s); console.log(s); };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, recordVideo: { dir: vidDir, size: { width: 1366, height: 768 } } });
const page = await ctx.newPage();
if (mode) {
  // keep the forced variant even when React re-renders the rail's attributes
  await page.addInitScript((m) => {
    const keep = () => { const r = document.querySelector("[data-villa-rail]"); if (r && r.getAttribute("data-rail-mode") !== m) r.setAttribute("data-rail-mode", m); };
    new MutationObserver(keep).observe(document.documentElement, { subtree: true, attributes: true, childList: true, attributeFilter: ["data-rail-mode"] });
    document.addEventListener("DOMContentLoaded", keep);
  }, mode);
}
await page.goto(`${base.replace(/\/$/, "")}/es/villa`, { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(600);
const stopY = async (key) => {
  for (let y = 0; y < 40000; y += 60) {
    await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(12);
    if ((await page.evaluate(() => document.querySelector(".villa")?.getAttribute("data-villa-stop"))) === key) return y;
  }
  throw new Error(`stop ${key} not reached`);
};
const yHall = await stopY("hall"), yStairs = await stopY("stairs");
let yBetween = yHall;
for (let y = yHall; y < yStairs; y += 20) {
  await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(12);
  const t = Number(await page.evaluate(() => document.querySelector(".villa")?.getAttribute("data-villa-t")));
  if (t >= 0.45) { yBetween = y; break; }
}
const yBefore = Math.max(0, yHall - 480);
const state = () => page.evaluate(() => { const r = document.querySelector("[data-villa-rail]"); const cs = r ? getComputedStyle(r) : null; return { stop: document.querySelector(".villa")?.getAttribute("data-villa-stop"), t: document.querySelector(".villa")?.getAttribute("data-villa-t"), mode: r?.getAttribute("data-rail-mode"), held: r?.getAttribute("data-rail-held"), rail: r?.getAttribute("data-rail"), visible: !!cs && cs.visibility !== "hidden" && Number(cs.opacity) > 0.01, w: r ? Math.round(r.getBoundingClientRect().width) : 0, h: r ? Math.round(r.getBoundingClientRect().height) : 0 }; });
// stills
for (const [name, y] of [["1-before-stop", yBefore], ["2-at-stop", yHall], ["3-between-stops", yBetween]]) {
  await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(1100);
  await page.screenshot({ path: join(outDir, `rail-${tag}-${name}.png`), fullPage: false });
  say(`${tag} ${name} y=${y}: ${JSON.stringify(await state())}`);
}
// the ride on video: rest 1.5 s before the stop, 2 s at the stop, then smoothly to the stairs stop and rest 2 s
const ride = async (from, to, ms) => { const steps = Math.round(ms / 16); for (let i = 1; i <= steps; i++) { const k = i / steps; const y = Math.round(from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); } };
await page.evaluate((y) => window.scrollTo(0, y), yBefore); await page.waitForTimeout(1500);
const t0 = Date.now();
await ride(yBefore, yHall, 2500); await page.waitForTimeout(2000);
await ride(yHall, yBetween, 3000); await page.waitForTimeout(1200);
await ride(yBetween, yStairs + 80, 3000); await page.waitForTimeout(2000);
say(`${tag} ride ${Math.round((Date.now() - t0) / 100) / 10} s: ${JSON.stringify(await state())}`);
await ctx.close();
await browser.close();
const files = readdirSync(vidDir).filter((f) => f.endsWith(".webm"));
if (files[0]) renameSync(join(vidDir, files[0]), join(outDir, `villa-ride-${tag}-1366.webm`));
writeFileSync(join(outDir, `rail-${tag}-video.txt`), out.join("\n") + "\n", "utf8");

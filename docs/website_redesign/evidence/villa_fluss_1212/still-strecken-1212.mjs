// the longest scroll stretches over which the drawn frame does not change, 390x844, 100 px steps. usage: node still-strecken-1212.mjs <base>
import { chromium } from "playwright";
const base = process.argv[2];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.goto(`${base}/es/villa`, { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
const build = await page.evaluate(() => { const s = [...document.scripts].map(s => s.src).find(s => /_next\/static\/(?!css\/|chunks\/|media\/)([^/]+)\//.test(s)); return s ? s.match(/_next\/static\/(?!css\/|chunks\/|media\/)([^/]+)\//)[1] : null; });
const maxY = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const rows = [];
for (let y = 0; y <= maxY; y += 100) {
  await page.evaluate((y) => scrollTo(0, y), y);
  await page.waitForTimeout(90);
  const r = await page.evaluate(() => { const el = document.querySelector("[data-villa-stage]"); return { drawn: +el.getAttribute("data-villa-drawn"), frame: +el.getAttribute("data-villa-frame"), stop: el.getAttribute("data-villa-stop"), held: el.getAttribute("data-villa-held") }; });
  rows.push({ y, ...r });
}
// runs of unchanged drawn frame
const runs = []; let start = rows[0];
for (let i = 1; i <= rows.length; i++) { const r = rows[i]; if (!r || r.drawn !== start.drawn) { const end = rows[i - 1]; runs.push({ px: end.y - start.y, from: start.y, to: end.y, drawn: start.drawn, stop: start.stop }); if (r) start = r; } }
runs.sort((a, b) => b.px - a.px);
// the section tops for the record
const tops = await page.evaluate(() => Object.fromEntries(["#pain", "#demo", ".flow", "#functions", "#strengths", "#report", "#model-3d", "#plans", "#start", "#faq", ".closing"].map((s) => [s, Math.round((document.querySelector(s)?.getBoundingClientRect().top ?? NaN) + scrollY)])));
console.log(JSON.stringify({ build, maxY, longest: runs.slice(0, 8), tops, distinctDrawn: new Set(rows.map((r) => r.drawn)).size }, null, 1));
await browser.close();

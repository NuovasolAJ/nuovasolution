// the end of the ride on the phone: what the eye sees from the last whole band to the page end. usage: node bird-ende-1211.mjs <base> <outDir> <tag>
import { chromium } from "playwright";
import fs from "node:fs";
const base = process.argv[2], outDir = process.argv[3], tag = process.argv[4] || "x";
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.goto(`${base}/es/villa`, { waitUntil: "networkidle" });
const build = await page.evaluate(() => { for (const s of document.querySelectorAll("script[src*='/_next/static/']")) { const m = s.getAttribute("src").match(/_next\/static\/(?!css\/|chunks\/|media\/)([^/]+)\//); if (m) return m[1]; } return null; });
// scroll down the whole page in 24 px steps so the ride runs as a visitor's would (frames decode on the way)
const maxY = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (let y = 0; y < maxY; y += 24) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(8); }
const rows = [];
const read = async () => page.evaluate(() => {
  const el = document.querySelector(".villa"); const c = document.querySelector(".closing"); const f = document.querySelector("footer");
  const r = c?.getBoundingClientRect(); const fr = f?.getBoundingClientRect();
  return { y: scrollY, maxY: document.documentElement.scrollHeight - innerHeight, frame: el?.getAttribute("data-villa-frame"), drawn: el?.getAttribute("data-villa-drawn"), stop: el?.getAttribute("data-villa-stop"), draw: el?.getAttribute("data-villa-draw"), band: el?.getAttribute("data-villa-band"), closingTop: r ? Math.round(r.top) : null, closingH: r ? Math.round(r.height) : null, footerTop: fr ? Math.round(fr.top) : null, headerH: getComputedStyle(document.documentElement).getPropertyValue("--header-h").trim() };
});
// the points: the last position where the band is whole (closing top = band bottom + 16), the band half covered, closing at the header, the page end
const probePoints = await page.evaluate(() => {
  const c = document.querySelector(".closing"); const top = c.getBoundingClientRect().top + scrollY; const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 60;
  const bandBottom = hh + Math.round(390 * 1.25); const maxY = document.documentElement.scrollHeight - innerHeight;
  return { whole: Math.round(top - bandBottom - 16), half: Math.round(top - hh - 16 - Math.round(390 * 1.25) / 2), header: Math.round(top - hh - 16), end: maxY };
});
for (const [name, y] of Object.entries(probePoints)) {
  await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(900);
  const r = await read(); rows.push({ point: name, ...r });
  await page.screenshot({ path: `${outDir}/${tag}-bird-ende-${name}-es-390.png` });
}
await browser.close();
fs.writeFileSync(`${outDir}/${tag}-bird-ende.json`, JSON.stringify({ build, probePoints, rows }, null, 2));
console.log(JSON.stringify({ build, probePoints, rows }, null, 1));

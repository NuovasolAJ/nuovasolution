// Stage 2 (the owner's §3): the calm moment at each stop on the phone — the camera has arrived (the stop's first held frame),
// the next section's top still under the 4:5 band. Usage: node villa-band-ruhe.mjs <base> <outDir> <prefix>
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const [base, outDir, prefix = "ruhe"] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const lines = []; const log = (s) => { console.log(s); lines.push(s); };
// stop key -> first held frame (lib/content/villa-ride.ts VILLA_STOPS)
const SCENES = [["03-halle", "hall", 62], ["04-treppe", "stairs", 82], ["05-zimmer", "room", 122], ["06-balkon", "balcony", 162], ["07-pool", "pool", 182], ["09-vogel", "bird", 220]];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "es-ES" });
const page = await ctx.newPage();
await page.goto(`${base}/es/villa`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
const st = () => page.evaluate(() => { const v = document.querySelector(".villa"); return { stop: v?.getAttribute("data-villa-stop"), frame: Number(v?.getAttribute("data-villa-frame")), t: Number(v?.getAttribute("data-villa-t")), held: v?.getAttribute("data-villa-held"), draw: v?.getAttribute("data-villa-draw"), band: v?.getAttribute("data-villa-band") }; });
let y = 0;
for (const [name, key, first] of SCENES) {
  let found = -1;
  for (; y < 60000; y += 40) {
    await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(16);
    const s = await st();
    if (s.frame === first && s.held === "yes") { found = y; break; }
  }
  if (found < 0) { log(`[${name}] frame ${first} not reached`); continue; }
  await page.waitForTimeout(1200);
  const s = await st();
  // what stands under the band: the next section's top in viewport px, and whether the band (60..548) is free of panels
  const geo = await page.evaluate(() => {
    const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 60;
    const bandBottom = hh + innerWidth * 1.25;
    const secs = [...document.querySelectorAll("main section, .closing-view, .closing")].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0 && r.bottom > hh && r.top < innerHeight);
    const over = secs.filter((r) => r.top < bandBottom).map((r) => Math.round(Math.min(bandBottom, r.bottom) - Math.max(hh, r.top)));
    const cta = document.querySelector("[data-mobile-cta]");
    return { bandBottom: Math.round(bandBottom), firstSectionTop: secs.length ? Math.round(Math.min(...secs.map((r) => r.top))) : null, pxOfBandCovered: over.reduce((a, b) => a + b, 0), mobileCta: cta?.getAttribute("data-mobile-cta") ?? "none" };
  });
  await page.screenshot({ path: path.join(outDir, `${prefix}-${name}-handy-390.png`) });
  log(`[handy-390] ${name}: ${JSON.stringify({ ...s, ...geo })} y=${found}`);
}
await browser.close();
fs.writeFileSync(path.join(outDir, `${prefix}-messung.txt`), lines.join("\n") + "\n");

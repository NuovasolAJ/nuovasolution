// Redesign — a ~60 s recording of the local villa ride for the owner (Mon 07.12., promised for ≤ 21:00): desktop 1366 × 768, ES,
// a slow ride down with a pause at every stop, then back up to the hall. Output: Playwright's webm in <outDir>.
// usage: node villa-record.mjs <base> <outDir>
import { chromium } from "playwright";
import { readdirSync, renameSync } from "node:fs";
import { join } from "node:path";

const [base, outDir] = process.argv.slice(2);
const root = base.replace(/\/$/, "");
const SECTIONS = [".hf", "#pain", ".flow", "#functions", "#strengths", "#report", "#model-3d", "#plans", "#faq", ".closing"];

const run = async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, locale: "es-ES", recordVideo: { dir: outDir, size: { width: 1366, height: 768 } } });
  const page = await ctx.newPage();
  await page.goto(`${root}/es/villa`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(2500); // the hero, the first frame, the rail hidden
  // ease between two scroll positions over `ms`
  const glide = async (from, to, ms) => {
    const steps = Math.max(1, Math.round(ms / 16));
    for (let i = 1; i <= steps; i++) { const t = i / steps, e = 1 - Math.pow(1 - t, 3); await page.evaluate((y) => window.scrollTo(0, y), Math.round(from + (to - from) * e)); await page.waitForTimeout(16); }
  };
  let y = 0;
  for (const sel of SECTIONS) {
    const target = await page.evaluate((sel) => { const e = document.querySelector(sel); return e ? Math.round(e.getBoundingClientRect().top + window.scrollY) + 4 : null; }, sel);
    if (target == null) continue;
    await glide(y, target, 2600); y = target;
    await page.waitForTimeout(sel === ".closing" ? 3000 : 1700); // the stop
  }
  // to the very bottom (the bird), hold, then back up to the hall
  const bottom = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  await glide(y, bottom, 1800); y = bottom;
  await page.waitForTimeout(3500);
  const hall = await page.evaluate(() => Math.round(document.querySelector(".flow").getBoundingClientRect().top + window.scrollY) + 4);
  await glide(y, hall, 6000);
  await page.waitForTimeout(2500);
  await ctx.close(); // flushes the video
  await browser.close();
  const webm = readdirSync(outDir).find((f) => f.endsWith(".webm"));
  if (webm) renameSync(join(outDir, webm), join(outDir, "villa-ride-1366-es-local.webm"));
  console.log("saved", join(outDir, "villa-ride-1366-es-local.webm"));
};
run().catch((e) => { console.error(e); process.exit(1); });

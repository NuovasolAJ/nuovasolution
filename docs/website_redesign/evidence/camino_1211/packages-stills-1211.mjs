// /packages question block: order of dt/dd pairs as rendered, ES/EN at 1366 and 390.
// usage: node packages-stills-1211.mjs <base> <outDir> <tag>
import { chromium } from "playwright";
import fs from "node:fs";
const base = process.argv[2], outDir = process.argv[3], tag = process.argv[4] || "x";
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const rows = [];
for (const locale of ["es", "en"]) for (const width of [1366, 390]) {
  const phone = width === 390;
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: phone ? 3 : 1, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  await page.goto(`${base}/${locale}/packages`, { waitUntil: "networkidle" });
  const sec = page.locator("section[aria-labelledby='pk-faq']");
  await sec.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const pairs = await sec.locator("dl > div").evaluateAll(els => els.map(e => ({ q: e.querySelector("dt")?.textContent.trim(), a: e.querySelector("dd")?.textContent.trim() })));
  await sec.screenshot({ path: `${outDir}/${tag}-packages-faq-${locale}-${width}.png` });
  await page.screenshot({ path: `${outDir}/${tag}-packages-view-${locale}-${width}.png` });
  // build id = the folder under _next/static that is not css/chunks/media (App Router has no __NEXT_DATA__)
  const build = await page.evaluate(() => { for (const s of document.querySelectorAll("script[src*='/_next/static/']")) { const m = s.getAttribute("src").match(/_next\/static\/(?!css\/|chunks\/|media\/)([^/]+)\//); if (m) return m[1]; } return null; });
  rows.push({ locale, width, build, count: pairs.length, pairs });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${outDir}/${tag}-packages-stills.json`, JSON.stringify(rows, null, 2));
console.log(JSON.stringify(rows.map(r => ({ locale: r.locale, width: r.width, build: r.build, count: r.count, qs: r.pairs.map(p => p.q) })), null, 1));

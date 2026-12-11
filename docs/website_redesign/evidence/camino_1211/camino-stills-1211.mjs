// Stills for Copy (11.12.): "Tu camino" steps 3 (turning clip) and 4 (empty/furnished slider) on /villa, the new 14-days question on
// /villa (FAQ) and on /packages, ES/EN at 1366 and 390. usage: node camino-stills-1211.mjs <base> <outDir> <tag>
import { chromium } from "playwright";
import fs from "node:fs";
const base = process.argv[2], outDir = process.argv[3], tag = process.argv[4] || "x";
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const rows = [];
for (const locale of ["es", "en"]) for (const width of [1366, 390]) {
  const phone = width < 1024;
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  await page.goto(`${base}/${locale}/villa`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  const run = page.locator("ol.tc-run");
  // scroll the window itself (the Rise reveal and the clip's in-view trigger need the viewport to move over the run, not an element scroll)
  await page.evaluate(() => { const el = document.querySelector("ol.tc-run"); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 160); });
  await page.waitForTimeout(2500); // clip in view → loads; slider sweeps 1.4 s
  const clipState = await page.getAttribute("[data-model3d-path-clip]", "data-model3d-path-clip");
  const turnReady = await page.getAttribute("[data-model3d-path-clip] [data-model3d-turn-ready]", "data-model3d-turn-ready").catch(() => null);
  const compare = await page.getAttribute("ol.tc-run [data-compare]", "data-compare");
  const step3 = page.locator('[data-model3d-path-step="3"]'), step4 = page.locator('[data-model3d-path-step="4"]');
  const t3 = (await step3.innerText()).replace(/\s+/g, " "), t4 = (await step4.innerText()).replace(/\s+/g, " ");
  if (phone) { await step3.scrollIntoViewIfNeeded(); await page.waitForTimeout(600); await page.screenshot({ path: `${outDir}/${tag}-camino-3-${locale}-${width}.png` }); await step4.scrollIntoViewIfNeeded(); await page.waitForTimeout(1800); await page.screenshot({ path: `${outDir}/${tag}-camino-4-${locale}-${width}.png` }); }
  else await page.screenshot({ path: `${outDir}/${tag}-camino-3-4-${locale}-${width}.png` });
  // the 14-days question on the FAQ page
  const q = locale === "es" ? "¿Qué pasa después de los 14 días?" : "What happens after the 14 days?";
  await page.goto(`${base}/${locale}/faq`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  const faqEl = page.getByText(q, { exact: true }).first();
  const faqFound = (await faqEl.count()) > 0;
  let faqText = "";
  if (faqFound) { await faqEl.scrollIntoViewIfNeeded(); await faqEl.click().catch(() => {}); await page.waitForTimeout(600); faqText = (await faqEl.locator("xpath=ancestor::*[self::li or self::details or self::div][1]").innerText()).replace(/\s+/g, " "); await page.screenshot({ path: `${outDir}/${tag}-faq-14dias-${locale}-${width}.png` }); }
  // the price page
  await page.goto(`${base}/${locale}/packages`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  const pEl = page.getByText(q, { exact: true }).first();
  const pFound = (await pEl.count()) > 0;
  let pText = "";
  if (pFound) { await pEl.scrollIntoViewIfNeeded(); await pEl.click().catch(() => {}); await page.waitForTimeout(600); pText = (await pEl.locator("xpath=ancestor::*[self::li or self::details or self::div][1]").innerText()).replace(/\s+/g, " "); await page.screenshot({ path: `${outDir}/${tag}-packages-14dias-${locale}-${width}.png` }); }
  rows.push({ locale, width, clipState, turnReady, compare, step3: t3, step4: t4, faqFound, faqText, packagesFound: pFound, packagesText: pText });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${outDir}/${tag}-camino-stills.json`, JSON.stringify(rows, null, 2));
console.log(JSON.stringify(rows, null, 1));

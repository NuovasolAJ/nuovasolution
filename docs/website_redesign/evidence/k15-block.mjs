// K-15 block shots for Copy's picture check and the owner: the whole block at 1366 and the phone's first card (plus the strip scrolled
// to each card) at 390, ES and EN; checks that every picture loaded and no card overflows. Fresh context per run (no stub session).
// Usage: node k15-block.mjs <base> <label> <outDir>
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [base, label, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const [w, h] of [[1366, 768], [390, 844]]) for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 }); const p = await ctx.newPage();
  await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove()));
  // the fixed site header would lie over the block in an element shot: hidden for the capture only
  await p.addStyleTag({ content: "body > header, header.site-header, [data-site-header] { visibility: hidden !important; }" });
  const day = p.locator("[data-task-day]");
  await day.scrollIntoViewIfNeeded(); await p.evaluate(() => { window.scrollBy(0, 400); window.scrollBy(0, -400); }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll("[data-task-day] img").forEach((i) => i.setAttribute("loading", "eager"))); await p.waitForTimeout(800);
  const info = await p.evaluate(() => { const imgs = [...document.querySelectorAll("[data-task-day] img")]; const doc = document.documentElement; return { cards: document.querySelectorAll("[data-day-moment]").length, loaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length, hScroll: doc.scrollWidth > doc.clientWidth }; });
  console.log(`${label} ${locale} ${w}: cards ${info.cards}, pictures loaded ${info.loaded}, page scrolls sideways ${info.hScroll}`);
  await day.screenshot({ path: `${out}/k15-${label}-${locale}-${w}.png` });
  if (w < 500) for (const i of [1, 2, 3, 4, 5]) {
    await p.evaluate((i) => { const s = document.querySelector("[data-task-day] .at-strip"); const c = s.children[i]; s.scrollTo({ left: c.offsetLeft - s.offsetLeft, behavior: "auto" }); }, i);
    await p.waitForTimeout(400); await day.screenshot({ path: `${out}/k15-${label}-${locale}-${w}-card${i + 1}.png` });
  }
  await ctx.close();
}
await b.close();

// K-16: the tops of the three black plan buttons in the plans table's foot (desktop) and in the cards (phone), ES and EN, 1366 and 390,
// plus one screenshot of the foot row per locale and width. Usage: node k16-probe.mjs <base> <label> <outDir>
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [base, label, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const [w, h] of [[1366, 768], [390, 844]]) for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 }); const p = await ctx.newPage();
  await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove()));
  const sel = w >= 1024 ? "[data-plan-cta='essential'],[data-plan-cta='growth'],[data-plan-cta='enterprise']" : "[data-plan-cta^='card-']";
  await p.evaluate((sel) => { const a = document.querySelector(sel); a.scrollIntoView({ block: "center" }); window.scrollBy(0, 300); window.scrollBy(0, -300); }, sel);
  await p.waitForTimeout(1500);
  const r = await p.evaluate((sel) => [...document.querySelectorAll(sel)].map((a) => { const r = a.getBoundingClientRect(); return `${a.getAttribute("data-plan-cta")} top ${Math.round(r.top + scrollY)} h ${Math.round(r.height)}`; }), sel);
  console.log(`${label} ${locale} ${w}: ${r.join(" | ")}`);
  if (w >= 1024) { const foot = p.locator(".plans-row-foot"); await foot.scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await foot.screenshot({ path: `${out}/k16-${label}-${locale}-${w}.png` }); }
  else { await p.screenshot({ path: `${out}/k16-${label}-${locale}-${w}.png` }); }
  await ctx.close();
}
await b.close();

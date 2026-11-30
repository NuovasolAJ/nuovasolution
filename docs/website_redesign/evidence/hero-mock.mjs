// Shows a candidate photo in the hero without touching the page's code: the requests for /media/photos/hero-c-*.webp are answered with
// the candidate's WebP (route interception), then the first screen is shot at 390×844 and 1366×768, ES and EN.
// Usage: node hero-mock.mjs <base> <candidateWebp> <label> <outDir>
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
const [base, webp, label, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const body = readFileSync(webp);
const b = await chromium.launch();
for (const [w, h, name] of [[1366, 768, "d1366"], [390, 844, "m390"]]) for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
  const p = await ctx.newPage();
  await p.route(/\/media\/photos\/hero-c-\d+\.webp/, (route) => route.fulfill({ status: 200, contentType: "image/webp", body }));
  await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove()));
  await p.screenshot({ path: `${out}/hero-${label}-${name}-${locale}.png` });
  await ctx.close();
}
await b.close();
console.log("done", label);

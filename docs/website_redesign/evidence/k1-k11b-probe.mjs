// The owner's line of 03.12.2026 (Hero = K1, K-11b = JA): checks on one base URL, fresh context per row (no stub session).
// (1) the hero photo is K1 (currentSrc hero-k1-*, loaded, credit in the caption's title), no sideways scroll, first screen shot at
//     1366x768, 390x844 and 360x640, ES and EN; (2) the closing panel's faint picture follows K1; (3) EN: the Grow area's matching row is
//     titled "Properties that fit" and "Listings that fit" is gone from the page; ES title unchanged ("Inmuebles que encajan").
// Usage: node k1-k11b-probe.mjs <base> <label> <outDir>
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [base, label, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const [w, h] of [[1366, 768], [390, 844], [360, 640]]) for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
  const p = await ctx.newPage();
  await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const img = document.querySelector("[data-hero-image]"); const mark = document.querySelector("[data-hero-mark]"); const doc = document.documentElement;
    const close = document.querySelector(".closing-panel"); const bg = close ? getComputedStyle(close, "::before").backgroundImage : null;
    const text = document.body.innerText + " " + document.body.textContent;
    return {
      src: img ? img.currentSrc.replace(location.origin, "") : null, loaded: !!img && img.complete && img.naturalWidth > 0, natural: img ? `${img.naturalWidth}x${img.naturalHeight}` : null,
      photo: img?.closest("[data-hf-photo]")?.getAttribute("data-hf-photo") ?? null, credit: mark?.getAttribute("title") ?? null,
      closingBg: bg ? (bg.match(/hero-[a-z0-9]+-\d+\.webp/) ?? [bg])[0] : null, hScroll: doc.scrollWidth > doc.clientWidth,
      propertiesThatFit: text.includes("Properties that fit"), listingsThatFit: text.includes("Listings that fit"), inmueblesQueEncajan: text.includes("Inmuebles que encajan"),
    };
  });
  console.log(`${label} ${locale} ${w}x${h}: ${JSON.stringify(r)}`);
  await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove()));
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/k1-${label}-${locale}-${w}x${h}.png` });
  await ctx.close();
}
await b.close();

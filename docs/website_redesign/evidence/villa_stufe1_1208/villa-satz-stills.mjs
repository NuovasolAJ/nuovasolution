// Stills of the 3D sentence (the owner's point 6) in 1366 and 390, ES and EN, plus the calm phone moment of the closing band
// (the FAQ gone, the band alone under the header). Usage: node villa-satz-stills.mjs <base> <outDir> <prefix>
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const [base, outDir, prefix = "satz"] = process.argv.slice(2);
if (!base || !outDir) { console.error("usage: node villa-satz-stills.mjs <base> <outDir> <prefix>"); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });
const lines = [];
const log = (s) => { console.log(s); lines.push(s); };

const sizes = [
  { name: "desktop-1366", w: 1366, h: 768, mobile: false },
  { name: "handy-390", w: 390, h: 844, mobile: true },
];

const browser = await chromium.launch();
for (const sz of sizes) {
  for (const locale of ["es", "en"]) {
    const ctx = await browser.newContext({ viewport: { width: sz.w, height: sz.h }, deviceScaleFactor: 1, isMobile: sz.mobile, hasTouch: sz.mobile, locale: locale === "es" ? "es-ES" : "en-GB" });
    const page = await ctx.newPage();
    await page.goto(`${base}/${locale}/villa`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    // the 3D sentence: scroll the button into the lower third, so the sentence, the button and the chat's last step share the picture
    const geo = await page.evaluate(() => {
      const made = document.querySelector("[data-model3d-made]");
      const cta = document.querySelector("[data-model3d-cta]");
      if (!made || !cta) return null;
      const r = made.getBoundingClientRect(); const c = cta.getBoundingClientRect();
      const cs = getComputedStyle(made);
      return { text: made.textContent, display: cs.display, fontSize: cs.fontSize, color: cs.color, madeTop: r.top + scrollY, madeH: r.height, ctaTop: c.top + scrollY, gap: c.top - r.bottom, lines: Math.round(r.height / parseFloat(cs.lineHeight)), oneAbove: c.top >= r.bottom, width: r.width };
    });
    if (!geo) { log(`[${sz.name}/${locale}] 3D sentence: NOT FOUND`); await ctx.close(); continue; }
    const y = Math.max(0, Math.round(geo.ctaTop - sz.h * 0.72));
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(outDir, `${prefix}-3d-satz-${sz.name}-${locale}.png`) });
    log(`[${sz.name}/${locale}] 3D sentence: ${JSON.stringify({ text: geo.text, display: geo.display, fontSize: geo.fontSize, color: geo.color, lines: geo.lines, gapToButtonPx: Math.round(geo.gap), directlyAbove: geo.oneAbove, widthPx: Math.round(geo.width) })} y=${y}`);

    // the calm closing moment on the phone (ES only): the closing-view's top at the header's bottom edge
    if (sz.mobile && locale === "es") {
      const calmPos = () => page.evaluate(() => {
        const v = document.querySelector("[data-closing-view]"); if (!v) return null;
        const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 60;
        return Math.round(v.getBoundingClientRect().top + scrollY - hh);
      });
      let calm = await calmPos();
      if (calm !== null) {
        // approach in steps so the stage follows (the ride needs scroll events) and the page heights settle (content-visibility),
        // then re-find the position right before the picture
        for (let round = 0; round < 3; round++) {
          for (let yy = calm - 1200; yy <= calm; yy += 200) { await page.evaluate((v) => window.scrollTo(0, v), yy); await page.waitForTimeout(80); }
          await page.waitForTimeout(400);
          const again = await calmPos(); if (again === calm) break; calm = again;
        }
        await page.evaluate((v) => window.scrollTo(0, v), calm);
        for (let i = 0; i < 40; i++) { await page.waitForTimeout(100); const held = await page.evaluate(() => document.querySelector(".villa")?.getAttribute("data-villa-held")); if (held === "yes") break; }
        await page.waitForTimeout(700);
        const st = await page.evaluate(() => {
          const s = document.querySelector(".villa"); const faq = document.querySelector("[data-faq]");
          const panel = document.querySelector(".closing-panel"); const cta = document.querySelector("[data-mobile-cta]");
          const pr = panel?.getBoundingClientRect(); const fr = faq?.getBoundingClientRect();
          return { held: s?.getAttribute("data-villa-held"), draw: s?.getAttribute("data-villa-draw"), band: s?.getAttribute("data-villa-band"), faqBottom: fr ? Math.round(fr.bottom) : null, panelTop: pr ? Math.round(pr.top) : null, mobileCta: cta ? cta.getAttribute("data-mobile-cta") : "none" };
        });
        await page.screenshot({ path: path.join(outDir, `${prefix}-09b-ruhe-logo-handy-390.png`) });
        log(`[${sz.name}/${locale}] 09b calm moment: ${JSON.stringify(st)} y=${calm}`);
      }
    }
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync(path.join(outDir, `${prefix}-messung.txt`), lines.join("\n") + "\n");

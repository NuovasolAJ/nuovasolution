// Redesign — the villa scaffold's own check (06.12.): does the stage map every section to its stop, both directions; does the rail
// appear at the hall and leave after the pool with the right card open; is nothing wider than the viewport; does the stills mode engage
// under reduced motion. Local only, placeholder frames — no verdict on the ride itself (no frames yet).
// usage: node villa-scaffold-probe.mjs <base> <outDir>
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [base, outDir] = process.argv.slice(2);
if (!base || !outDir) { console.error("usage: node villa-scaffold-probe.mjs <base> <outDir>"); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const root = base.replace(/\/$/, "");
const SECTIONS = [".hf", "#pain", "#demo", ".flow", "#functions", "#strengths", "#report", "#model-3d", "#plans", "#start", "#faq", ".closing"];
const out = [];
const log = (s) => { out.push(s); console.log(s); };

const run = async () => {
  const browser = await chromium.launch();
  for (const [label, vp, reduce] of [["d1366", { width: 1366, height: 768 }, false], ["m390", { width: 390, height: 844 }, false], ["d1366-reduced", { width: 1366, height: 768 }, true]]) {
    for (const locale of ["es", "en"]) {
      const ctx = await browser.newContext({ viewport: vp, locale: locale === "es" ? "es-ES" : "en-GB", reducedMotion: reduce ? "reduce" : "no-preference", isMobile: vp.width < 600, hasTouch: vp.width < 600 });
      const page = await ctx.newPage();
      await page.goto(`${root}/${locale}/villa`, { waitUntil: "networkidle", timeout: 60000 });
      await page.waitForTimeout(1200);
      const state = async () => page.evaluate(() => {
        const st = document.querySelector("[data-villa-stage]"), rail = document.querySelector("[data-villa-rail]");
        return { mode: st?.getAttribute("data-villa-mode"), stop: st?.getAttribute("data-villa-stop"), frame: st?.getAttribute("data-villa-frame"), t: st?.getAttribute("data-villa-t"), spans: st?.getAttribute("data-villa-spans"), failed: st?.getAttribute("data-villa-failed"), rail: rail?.getAttribute("data-rail"), open: rail?.getAttribute("data-rail-open"), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
      });
      const s0 = await state();
      log(`${label} ${locale}  mode=${s0.mode} spans=${s0.spans} first stop=${s0.stop} frame=${s0.frame} rail=${s0.rail} overflow=${s0.sw - s0.cw}px`);
      // down: the top of every section (plus 10 % of the window so the focal line is inside it)
      const down = [];
      for (const sel of SECTIONS) {
        const y = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; return e.getBoundingClientRect().top + window.scrollY; }, sel);
        if (y == null) { down.push(`${sel}: MISSING`); continue; }
        await page.evaluate((y) => window.scrollTo(0, y + 4), y);
        await page.waitForTimeout(260);
        const s = await state();
        down.push(`${sel} -> ${s.stop} f${s.frame} t${s.t} rail=${s.rail}/${s.open}`);
        if (["flow", "report", "model-3d", "plans", "closing", "hf"].some((k) => sel.includes(k)) && locale === "es" && !reduce) {
          await page.screenshot({ path: join(outDir, `villa-${label}-${locale}-${sel.replace(/[.#]/g, "")}.png`) });
        }
      }
      log("  down: " + down.join(" | "));
      // up: back to the top in steps, the stop must come back the same way
      const up = [];
      for (const sel of [...SECTIONS].reverse()) {
        const y = await page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect().top + window.scrollY : null; }, sel);
        if (y == null) continue;
        await page.evaluate((y) => window.scrollTo(0, y + 4), y);
        await page.waitForTimeout(260);
        const s = await state();
        up.push(`${sel} -> ${s.stop} f${s.frame}`);
      }
      log("  up:   " + up.join(" | "));
      // mid-move: half way through the flow section's crossfade zone the frame must lie between hall's last held and stairs' first held
      const mid = await page.evaluate(async () => {
        const a = document.querySelector(".flow"), b = document.querySelector("#functions");
        if (!a || !b) return null;
        const bTop = b.getBoundingClientRect().top + window.scrollY, h = window.innerHeight;
        const aRect = a.getBoundingClientRect(); const aTop = aRect.top + window.scrollY, aBottom = aRect.bottom + window.scrollY;
        const zone = Math.min(h * 0.7, (aBottom - aTop) * 0.5);
        window.scrollTo(0, bTop - zone / 2 - h * 0.34);
        await new Promise((r) => setTimeout(r, 300));
        const st = document.querySelector("[data-villa-stage]");
        return { frame: st.getAttribute("data-villa-frame"), t: st.getAttribute("data-villa-t"), stop: st.getAttribute("data-villa-stop") };
      });
      log(`  mid-move flow->functions: ${JSON.stringify(mid)} (expect stop hall, 68 <= f <= 82, 0 < t < 1; stills: t 0 or 1)`);
      const failed = await page.evaluate(() => document.querySelector("[data-villa-stage]")?.getAttribute("data-villa-failed"));
      log(`  failed loads: ${failed ?? 0}`);
      await ctx.close();
    }
  }
  await browser.close();
  writeFileSync(join(outDir, "villa-scaffold-probe.txt"), out.join("\n") + "\n", "utf8");
};
run().catch((e) => { console.error(e); process.exit(1); });

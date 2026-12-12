// Preview 5 (Audit 12.12. 14:0x, point 3): Σ "not decoded at draw" at a steady scroll of 400 and 1 000 px/s, before (preview 4) and
// after (preview 5), same flags, same device profile. The page scrolls itself in a rAF loop at the given speed from the hero to the
// closing; the HUD's Σ (running total since page load) and "ahead" are read at the end of each run. One fresh page per run.
// Usage: MSYS_NO_PATHCONV=1 node ./ride-miss-1212.mjs http://127.0.0.1:3189 <label> [flags]
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const base = process.argv[2] || "http://127.0.0.1:3189";
const label = process.argv[3] || "run";
const flags = process.argv[4] || "dpr15,probe";
const SPEEDS = [400, 1000];
const browser = await chromium.launch();
const out = { base, label, flags, build: null, runs: [] };
for (const v of SPEEDS) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "es-ES" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await page.goto(`${base}/es/villa?ride=${flags}`, { waitUntil: "networkidle" });
  if (!out.build) out.build = await page.evaluate(() => fetch("/api/build").then((r) => r.json()).catch(() => null));
  await page.waitForTimeout(1500);
  const r = await page.evaluate(async (speed) => {
    const hud = () => document.querySelector("[data-villa-probe]")?.textContent ?? "";
    const parse = (s) => ({ sigma: Number((s.match(/Σ (\d+)/) || [])[1] ?? -1), ahead: Number((s.match(/ahead (\d+)/) || [])[1] ?? -1), rate: Number((s.match(/rate (\d+)/) || [])[1] ?? -1) });
    const before = parse(hud());
    const end = document.querySelector(".closing").getBoundingClientRect().top + scrollY - innerHeight * 0.3;
    const t0 = performance.now(); let last = t0; let frames = 0; const aheadSamples = [];
    await new Promise((res) => {
      const step = () => {
        const now = performance.now(); const dt = (now - last) / 1000; last = now; frames++;
        scrollBy(0, speed * dt);
        if (frames % 30 === 0) { const a = parse(hud()).ahead; if (a >= 0) aheadSamples.push(a); }
        if (scrollY < end) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
    const secs = (performance.now() - t0) / 1000;
    await new Promise((r) => setTimeout(r, 700));
    const after = parse(hud());
    const el = document.querySelector("[data-villa-stage]");
    const minAhead = aheadSamples.length ? Math.min(...aheadSamples) : null, avgAhead = aheadSamples.length ? aheadSamples.reduce((a, b) => a + b, 0) / aheadSamples.length : null;
    return { speed, seconds: Math.round(secs * 10) / 10, px: Math.round(end), sigmaBefore: before.sigma, sigmaAfter: after.sigma, missesDuringRun: after.sigma - before.sigma, rate: after.rate, aheadMin: minAhead, aheadAvg: avgAhead === null ? null : Math.round(avgAhead * 10) / 10, aheadSamples: aheadSamples.length, drawn: el.getAttribute("data-villa-drawn"), frame: el.getAttribute("data-villa-frame"), renderer: el.getAttribute("data-villa-renderer"), hud: hud() };
  }, v);
  r.errors = errors;
  out.runs.push(r);
  console.log(`${label} ${flags} ${v} px/s: Σ ${r.sigmaBefore} -> ${r.sigmaAfter} (misses during run ${r.missesDuringRun}) in ${r.seconds} s, ahead min ${r.aheadMin} avg ${r.aheadAvg}, rate ${r.rate}, errors ${errors.length}`);
  await ctx.close();
}
await browser.close();
const file = `C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad/ride-miss-${label}-${flags.replace(/[^a-z0-9]+/g, "_")}.json`;
writeFileSync(file, JSON.stringify(out, null, 1));
console.log(file);

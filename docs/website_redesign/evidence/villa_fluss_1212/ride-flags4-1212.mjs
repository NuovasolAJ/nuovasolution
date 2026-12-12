// 12.12. preview 4: `vel` (ratio follows the scroll speed), `dpr15`, `gl` (WebGL renderer), `blend` (crossfade of neighbours), and the
// hero fade (words opaque until 0.35 of the ride, veil until 0.45). 390x844 DPR 2 and the hero at 1440. usage: node ride-flags4-1212.mjs <base>
import { chromium } from "playwright";
const base = process.argv[2];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const open = async (q) => { const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 160))); await p.goto(`${base}/es/villa${q}`, { waitUntil: "networkidle" }); await p.waitForTimeout(2000); p.errs = errs; return p; };
const canvasW = (p) => p.evaluate(() => { const c = document.querySelector("[data-villa-gl]") || document.querySelector(".villa-canvas"); return [c.width, c.height]; });
const stage = (p) => p.evaluate(() => { const el = document.querySelector("[data-villa-stage]"); const o = {}; for (const a of ["data-villa-drawn", "data-villa-frame", "data-villa-renderer", "data-villa-mode", "data-villa-ride"]) o[a.replace("data-villa-", "")] = el.getAttribute(a); return o; });
const hud = (p) => p.evaluate(() => document.querySelector("[data-villa-probe]")?.textContent ?? null);
const out = {};
// 1. vel: fast scrub → canvas 390, slow scrub → 780 while still moving, rest → 780
{
  const p = await open("?ride=vel,probe");
  for (let i = 1; i <= 12; i++) { await p.evaluate((y) => scrollTo(0, y), 1200 + i * 160); await p.waitForTimeout(40); } // ~4000 px/s
  const fast = await canvasW(p), hudFast = await hud(p);
  for (let i = 1; i <= 16; i++) { await p.evaluate((y) => scrollTo(0, y), 3200 + i * 12); await p.waitForTimeout(60); } // ~200 px/s
  const slow = await canvasW(p), hudSlow = await hud(p);
  await p.waitForTimeout(700);
  const rest = await canvasW(p);
  out.vel = { fast, slow, rest, hudFast, hudSlow, errs: p.errs }; await p.close();
}
// 2. dpr15
{
  const p = await open("?ride=dpr15");
  for (let i = 1; i <= 10; i++) { await p.evaluate((y) => scrollTo(0, y), 1200 + i * 150); await p.waitForTimeout(50); }
  const moving = await canvasW(p); await p.waitForTimeout(700); const rest = await canvasW(p);
  out.dpr15 = { moving, rest, errs: p.errs }; await p.close();
}
// 3. gl + blend + probe: renderer gl, frames drawn, no page errors, pixels not black after a scrub, hud shows tex upload
{
  const p = await open("?ride=gl,blend,probe");
  const s0 = await stage(p);
  for (let i = 1; i <= 30; i++) { await p.evaluate((y) => scrollTo(0, y), i * 120); await p.waitForTimeout(60); }
  const s1 = await stage(p), hudMoving = await hud(p);
  const px = await p.evaluate(() => { const c = document.querySelector("[data-villa-gl]"); const g = c.getContext("webgl"); const b = new Uint8Array(4); g.readPixels(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); return Array.from(b); });
  await p.waitForTimeout(700);
  const s2 = await stage(p), hudRest = await hud(p);
  await p.screenshot({ path: `${process.argv[3] ?? "."}/gl-blend-390.png` });
  out.gl = { s0, s1, s2, centrePixelMoving: px, hudMoving, hudRest, errs: p.errs }; await p.close();
}
// 4. hero fade at 390 and 1440: .hf-content opacity 1 while ride ≤ 0.35, veil opacity 1 while ride ≤ 0.45
const fade = async (vp, mobile) => {
  const c2 = await browser.newContext({ viewport: vp, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  const p = await c2.newPage(); await p.goto(`${base}/es/villa`, { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
  const rows = [];
  for (let y = 0; y <= 1400; y += 100) {
    await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(120);
    rows.push(await p.evaluate(() => { const el = document.querySelector("[data-villa-stage]"); return { ride: +el.getAttribute("data-villa-ride"), words: +getComputedStyle(document.querySelector(".hf .hf-content")).opacity, veil: +getComputedStyle(document.querySelector(".villa-veil")).opacity }; }));
  }
  await c2.close();
  const bad = rows.filter((r) => (r.ride <= 0.35 && r.words < 0.999) || (r.ride <= 0.45 && r.veil < 0.999));
  return { rows, bad };
};
out.hero390 = await fade({ width: 390, height: 844 }, true);
out.hero1440 = await fade({ width: 1440, height: 900 }, false);
console.log(JSON.stringify(out, null, 1));
await browser.close();

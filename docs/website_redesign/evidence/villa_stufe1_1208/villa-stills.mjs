// Redesign 08.12. — clean stills of the ten scenes the owner named (OWNER_REDESIGN_ENTSCHEIDUNG_0812_v1 §9), no label, no debug bar,
// desktop 1366×768 and phone 390×844, ES. Also the closing's geometry for the record: where the pool logo (3D: 36–65 % x, 45–55 % y of
// the frame) lands on the screen and whether the closing block or the header covers it (from the stage's draw attributes when the
// build writes them, else from the cover-fit arithmetic). usage: node villa-stills.mjs <base> <outDir> <prefix> [railMode]
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, outDir, prefix, railMode] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const url = `${base.replace(/\/$/, "")}/es/villa`;
const browser = await chromium.launch();
for (const vp of [{ w: 1366, h: 768, tag: "desktop-1366" }, { w: 390, h: 844, tag: "handy-390", mobile: true }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1200);
  if (railMode) { await page.evaluate((m) => { document.querySelector("[data-villa]")?.setAttribute("data-rail-mode", m); document.querySelector("[data-villa-rail]")?.setAttribute("data-rail-mode", m); }, railMode); await page.waitForTimeout(900); }
  const st = () => page.evaluate(() => { const v = document.querySelector(".villa"); return { stop: v?.getAttribute("data-villa-stop"), frame: Number(v?.getAttribute("data-villa-frame")), t: Number(v?.getAttribute("data-villa-t")), ride: Number(v?.getAttribute("data-villa-ride")), draw: v?.getAttribute("data-villa-draw") ?? null, band: v?.getAttribute("data-villa-band") ?? null }; });
  const go = async (y) => { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(1000); };
  const stopAt = async (key) => { for (let y = 0; y < 60000; y += 60) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); const s = await st(); if (s.stop === key && s.t <= 0) { await page.waitForTimeout(1000); return y; } } throw new Error(`stop ${key} not reached`); };
  const rideTo = async (want) => { for (let y = 0; y < 6000; y += 10) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); const s = await st(); if (s.ride >= want) { await page.waitForTimeout(900); return y; } } return 0; };
  const shot = async (name) => { const s = await st(); await page.screenshot({ path: join(outDir, `${prefix}-${name}-${vp.tag}.png`) }); say(`[${vp.tag}] ${name}: ${JSON.stringify(s)} y=${await page.evaluate(() => scrollY)}`); };
  await go(0); await shot("01-einstieg");
  await rideTo(0.45); await shot("02-eingang-tuer");
  await stopAt("hall"); await shot("03-halle");
  await stopAt("stairs"); await shot("04-treppe");
  await stopAt("room"); await shot("05-zimmer");
  await stopAt("balcony"); await shot("06-balkon-uebergang-aussen");
  await stopAt("pool"); await shot("07-pool");
  await page.evaluate(() => document.querySelector("#plans")?.scrollIntoView({ block: "start" })); await page.waitForTimeout(1000); await shot("08-paketvergleich");
  await stopAt("bird"); await shot("09-vogelperspektive-logo");
  // the final CTA: the closing block scrolled fully into view (bottom of the page)
  await page.evaluate(() => { const p = document.querySelector(".closing-panel"); p?.scrollIntoView({ block: "end" }); }); await page.waitForTimeout(1000);
  await shot("10-schluss-cta");
  // geometry of the logo vs the closing block at the final CTA (and at the bird stop)
  const geo = await page.evaluate(() => {
    const v = document.querySelector(".villa");
    const W = innerWidth, H = innerHeight, fw = 1920, fh = 1080;
    let s, dx, dy;
    const band = v?.getAttribute("data-villa-band"); // "x,y,w,h" of the drawn frame in CSS px, written by the stage when it draws a band
    if (band) { const [x, y, w] = band.split(",").map(Number); s = w / fw; dx = x; dy = y; }
    else { s = Math.max(W / fw, H / fh); dx = (W - fw * s) / 2; dy = (H - fh * s) / 2; }
    const logo = { left: dx + 0.36 * fw * s, right: dx + 0.65 * fw * s, top: dy + 0.45 * fh * s, bottom: dy + 0.55 * fh * s };
    const panel = document.querySelector(".closing-panel")?.getBoundingClientRect();
    const header = document.querySelector("header")?.getBoundingClientRect();
    const ov = (a, b) => b ? Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) : 0;
    const area = (logo.right - logo.left) * (logo.bottom - logo.top);
    const inside = logo.left >= 0 && logo.right <= W && logo.top >= 0 && logo.bottom <= H;
    return { draw: v?.getAttribute("data-villa-draw") ?? "cover", logo: Object.fromEntries(Object.entries(logo).map(([k, x]) => [k, Math.round(x)])), insideViewport: inside, cutLeftRight: Math.round(Math.max(0, -logo.left) + Math.max(0, logo.right - W)), coveredByPanelPct: Math.round((ov(logo, panel) / area) * 1000) / 10, coveredByHeaderPct: Math.round((ov(logo, header) / area) * 1000) / 10, panel: panel ? { left: Math.round(panel.left), top: Math.round(panel.top), w: Math.round(panel.width), h: Math.round(panel.height) } : null, mobileCta: document.querySelector("[data-mobile-cta]")?.getAttribute("data-mobile-cta") ?? null };
  });
  say(`[${vp.tag}] closing geometry: ${JSON.stringify(geo)}`);
  await ctx.close();
}
await browser.close();
writeFileSync(join(outDir, `${prefix}-messung.txt`), out.join("\n") + "\n", "utf8");

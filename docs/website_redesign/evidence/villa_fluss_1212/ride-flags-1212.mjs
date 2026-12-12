// 12.12. preview 3: the ?ride= switches at 390x844 DPR 2 — `probe` shows the readout (and nothing without it), `dpr1` halves the canvas
// backing store while the page moves and restores it at rest, `half` draws only odd frames between the stops. usage: node ride-flags-1212.mjs <base>
import { chromium } from "playwright";
const base = process.argv[2];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const open = async (q) => { const p = await ctx.newPage(); await p.goto(`${base}/es/villa${q}`, { waitUntil: "networkidle" }); await p.waitForTimeout(2000); return p; };
const canvasW = (p) => p.evaluate(() => { const c = document.querySelector(".villa-canvas"); return [c.width, c.height]; });
const stage = (p) => p.evaluate(() => { const el = document.querySelector("[data-villa-stage]"); return { drawn: +el.getAttribute("data-villa-drawn"), frame: +el.getAttribute("data-villa-frame"), stop: el.getAttribute("data-villa-stop"), mode: el.getAttribute("data-villa-mode") }; });
// 1. no flag: no readout
const p0 = await open("");
const noHud = await p0.evaluate(() => !document.querySelector("[data-villa-probe]"));
const w0 = await canvasW(p0);
await p0.close();
// 2. probe + dpr1 + half
const p1 = await open("?ride=probe,dpr1,half");
const hudAtRest = await p1.evaluate(() => document.querySelector("[data-villa-probe]")?.textContent ?? null);
const restW = await canvasW(p1);
const frames = [];
let movingW = null;
for (let i = 1; i <= 40; i++) { await p1.evaluate((y) => scrollTo(0, y), i * 120); await p1.waitForTimeout(60); const s = await stage(p1); frames.push(s); if (i === 20) movingW = await canvasW(p1); }
const hudMoving = await p1.evaluate(() => document.querySelector("[data-villa-probe]")?.textContent ?? null);
await p1.waitForTimeout(800);
const afterRestW = await canvasW(p1);
const hudAfter = await p1.evaluate(() => document.querySelector("[data-villa-probe]")?.textContent ?? null);
const evenDrawn = frames.filter((f) => f.drawn % 2 === 0).map((f) => f.drawn);
await p1.close();
// 3. stills still works with the list form
const p2 = await open("?ride=stills,probe");
const stillsMode = (await stage(p2)).mode;
await p2.close();
console.log(JSON.stringify({ noHud, canvasNoFlag: w0, hudAtRest, restW, movingW, afterRestW, hudMoving, hudAfter, drawnSample: frames.map((f) => f.drawn), evenDrawn, stillsMode }, null, 1));
await browser.close();

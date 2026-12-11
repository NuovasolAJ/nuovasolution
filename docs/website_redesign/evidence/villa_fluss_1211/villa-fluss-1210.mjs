// Villa ride smoothness probe (10.12., the owner's "total laggy" on the iPhone).
// Phone profile 390x844 @3 (iPhone), CPU throttled via CDP. Instruments fetch -> blob -> createImageBitmap -> drawImage so every
// draw is attributed to a frame number, and records rAF intervals while scrolling the whole ride.
// Measures: (1) first-frame time, (2) per scroll tick the requested frame vs the drawn frame (lag), fallback draws, long rAF gaps,
// (3) decode and draw durations, (4) network: how many frames are fetched while scrolling, (5) blank-on-resize: at a held stop the
// viewport height changes (iOS toolbar) and the canvas centre pixel is read before/after.
// usage: node villa-fluss-1210.mjs <base> <cpuRate> <outDir> <tag>
import { chromium } from "playwright";
import fs from "node:fs";

const base = process.argv[2] || "http://192.168.1.103:3189";
const cpu = Number(process.argv[3] || "1");
const outDir = process.argv[4] || ".";
const tag = process.argv[5] || "run";
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch(process.env.HEADED ? { headless: false, args: ["--ignore-gpu-blocklist"] } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
// NOPATCH=1: no in-page patches at all (the stage's own attributes carry the drawn frame since the 11.12. build) — to tell the
// probe's own cost from the page's
await page.addInitScript((nopatch) => {
  const V = (window.__villa = { draws: [], decodes: [], fetches: [], long: [], raf: [], msg: [], timer: [], t0: performance.now() });
  if (nopatch) return;
  const frameOf = (u) => { const m = /f-(\d{3})\.webp/.exec(u || ""); return m ? Number(m[1]) : -1; };
  const of = window.fetch;
  window.fetch = function (u, o) {
    const url = typeof u === "string" ? u : u.url;
    const t = performance.now();
    return of.call(this, u, o).then((r) => {
      if (/villa/.test(url)) { V.fetches.push({ f: frameOf(url), t: Math.round(t), ms: Math.round(performance.now() - t) }); r.__url = url; }
      return r;
    });
  };
  const ob = Response.prototype.blob;
  Response.prototype.blob = function () { const url = this.__url; return ob.call(this).then((b) => { if (url) b.__url = url; return b; }); };
  const oc = window.createImageBitmap;
  window.createImageBitmap = function (src, ...rest) {
    const t = performance.now();
    return oc.call(this, src, ...rest).then((bm) => { bm.__f = frameOf(src.__url); V.decodes.push({ f: bm.__f, ms: +(performance.now() - t).toFixed(1), w: bm.width, h: bm.height }); return bm; });
  };
  const od = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (bm, ...rest) {
    const t = performance.now();
    const r = od.call(this, bm, ...rest);
    V.draws.push({ f: bm.__f ?? -1, t: Math.round(t), ms: +(performance.now() - t).toFixed(2) });
    return r;
  };
  // 11.12.: where the page thread's time goes — rAF callbacks (the stage's paint), worker message handlers (bitmap arrivals), timers
  V.raf = []; V.msg = []; V.timer = [];
  const oraf = window.requestAnimationFrame;
  window.requestAnimationFrame = function (cb) { return oraf.call(this, (ts) => { const t = performance.now(); cb(ts); V.raf.push(+(performance.now() - t).toFixed(2)); }); };
  const desc = Object.getOwnPropertyDescriptor(Worker.prototype, "onmessage");
  if (desc && desc.set) Object.defineProperty(Worker.prototype, "onmessage", { configurable: true, get: desc.get, set(fn) { desc.set.call(this, (e) => { const t = performance.now(); const r = fn.call(this, e); V.msg.push(+(performance.now() - t).toFixed(2)); return r; }); } });
  const osi = window.setInterval;
  window.setInterval = function (cb, ms, ...a) { return osi.call(this, (...x) => { const t = performance.now(); cb(...x); V.timer.push(+(performance.now() - t).toFixed(2)); }, ms, ...a); };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) V.long.push({ t: Math.round(e.startTime), ms: Math.round(e.duration) }); }).observe({ type: "longtask", buffered: true }); } catch {}
}, !!process.env.NOPATCH);
// requests of the page AND its workers (11.12.: the loader moved into a worker, whose fetches the page's patched fetch never sees)
let frameRequests = 0;
page.on("request", (r) => { if (/\/media\/villa/.test(r.url())) frameRequests++; });
const cdp = await ctx.newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });

const t0 = Date.now();
await page.goto(`${base}/es/villa`, { waitUntil: "domcontentloaded" });
// first draw
await page.waitForFunction(() => window.__villa.draws.length > 0, null, { timeout: 30000 }).catch(() => {});
const first = await page.evaluate(() => ({ firstDrawMs: window.__villa.draws[0]?.t ?? null, firstFrame: window.__villa.draws[0]?.f ?? null, fetchesAtFirst: window.__villa.fetches.length }));
await page.waitForTimeout(1500);

// scroll the whole ride: step px per animation frame, record requested vs drawn frame each tick
const stepPx = Number(process.env.STEP || 24);
const ride = await page.evaluate(async (stepPx) => {
  const V = window.__villa, el = document.querySelector("[data-villa-stage]");
  const ticks = [];
  const total = () => document.documentElement.scrollHeight - innerHeight;
  let last = performance.now();
  // the drawn frame: the stage's own attribute (11.12. build) or, before it, the patched drawImage's attribution
  const drawnNow = () => { const a = el.getAttribute("data-villa-drawn"); if (a !== null) return Number(a); const d = V.draws[V.draws.length - 1]; return d ? d.f : -1; };
  while (scrollY < total()) {
    scrollBy(0, stepPx);
    await new Promise((r) => requestAnimationFrame(r));
    const now = performance.now();
    const req = Number(el.getAttribute("data-villa-frame"));
    ticks.push({ t: Math.round(now), y: Math.round(scrollY), dt: +(now - last).toFixed(1), req, drawn: drawnNow(), stop: el.getAttribute("data-villa-stop"), held: el.getAttribute("data-villa-held") });
    last = now;
    if (ticks.length > 20000) break;
  }
  return ticks;
}, stepPx);
const afterRide = await page.evaluate(() => ({ fetches: window.__villa.fetches.length, decodes: window.__villa.decodes.length, draws: window.__villa.draws.length, longTasks: window.__villa.long.length, loader: document.querySelector("[data-villa-stage]")?.getAttribute("data-villa-loader") ?? "page (old build)" }));

// blank-on-resize at a held stop: back to the second stop's section
await page.evaluate(() => { const s = document.querySelector("[data-villa-stage]"); window.scrollTo(0, 0); });
await page.waitForTimeout(300);
const ganaTop = await page.evaluate(() => { const s = document.querySelector("section.gana, #gana, [data-section='gana']") || document.querySelectorAll("main section")[1]; return s ? s.getBoundingClientRect().top + scrollY : 2000; });
await page.evaluate((y) => window.scrollTo(0, y - 120), ganaTop);
await page.waitForTimeout(1200);
const pixel = () => page.evaluate(() => {
  const c = document.querySelector("canvas.villa-canvas"); const g = c.getContext("2d");
  const p = g.getImageData(Math.floor(c.width / 2), Math.floor(c.height * 0.3), 1, 1).data;
  return { rgb: [p[0], p[1], p[2]], w: c.width, h: c.height, draws: window.__villa.draws.length, req: document.querySelector("[data-villa-stage]").getAttribute("data-villa-frame"), stop: document.querySelector("[data-villa-stage]").getAttribute("data-villa-stop"), held: document.querySelector("[data-villa-stage]").getAttribute("data-villa-held") };
});
const before = await pixel();
await page.screenshot({ path: `${outDir}/${tag}-resize-vorher.png` });
await page.setViewportSize({ width: 390, height: 760 }); // iOS: the toolbar expands, the window gets shorter
await page.waitForTimeout(700);
const after = await pixel();
await page.screenshot({ path: `${outDir}/${tag}-resize-nachher.png` });
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(700);
const back = await pixel();

const raw = await page.evaluate(() => window.__villa);
await browser.close();

// ---- evaluate ----
const lag = ride.map((k) => (k.drawn >= 0 && k.req >= 0 ? Math.abs(k.req - k.drawn) : null)).filter((x) => x !== null);
const sorted = [...lag].sort((a, b) => a - b);
const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
const dts = ride.map((k) => k.dt);
const dtS = [...dts].sort((a, b) => a - b);
const dpct = (p) => dtS[Math.min(dtS.length - 1, Math.floor(dtS.length * p))];
const dec = raw.decodes.map((d) => d.ms).sort((a, b) => a - b);
const drw = raw.draws.map((d) => d.ms).sort((a, b) => a - b);
const q = (arr, p) => (arr.length ? arr[Math.min(arr.length - 1, Math.floor(arr.length * p))] : null);
const moving = ride.filter((k) => k.held === "no");
const movingLag = moving.map((k) => Math.abs(k.req - k.drawn));
const blank = (p) => p.rgb[0] + p.rgb[1] + p.rgb[2] < 30;
const result = {
  tag, base, cpu, viewport: "390x844@3 isMobile", stepPx,
  first,
  ride: {
    ticks: ride.length, scrollPx: ride[ride.length - 1]?.y, seconds: +((ride[ride.length - 1]?.t - ride[0]?.t) / 1000).toFixed(1),
    rafDt: { median: dpct(0.5), p90: dpct(0.9), p99: dpct(0.99), max: Math.max(...dts), over50ms: dts.filter((d) => d > 50).length, over100ms: dts.filter((d) => d > 100).length },
    frameLag: { median: pct(0.5), p90: pct(0.9), max: Math.max(...lag), ticksLagOver2: lag.filter((l) => l > 2).length, ticksLagOver10: lag.filter((l) => l > 10).length },
    movingTicks: moving.length,
    movingLag: { median: q([...movingLag].sort((a, b) => a - b), 0.5), p90: q([...movingLag].sort((a, b) => a - b), 0.9), over2: movingLag.filter((l) => l > 2).length, over10: movingLag.filter((l) => l > 10).length },
    fallbackDraws: raw.draws.filter((d, i, a) => i > 0 && Math.abs(d.f - a[i - 1].f) > 10).length,
  },
  totals: { ...afterRide, frameRequestsIncludingWorker: frameRequests },
  decode: { n: dec.length, medianMs: q(dec, 0.5), p90Ms: q(dec, 0.9), maxMs: q(dec, 1), bitmap: raw.decodes[0] ? `${raw.decodes[0].w}x${raw.decodes[0].h}` : null },
  draw: { n: drw.length, medianMs: q(drw, 0.5), p90Ms: q(drw, 0.9), maxMs: q(drw, 1) },
  fetchMs: { median: q(raw.fetches.map((f) => f.ms).sort((a, b) => a - b), 0.5), p90: q(raw.fetches.map((f) => f.ms).sort((a, b) => a - b), 0.9) },
  longTasks: { n: raw.long.length, totalMs: raw.long.reduce((s, l) => s + l.ms, 0), maxMs: Math.max(0, ...raw.long.map((l) => l.ms)) },
  pageThread: (() => { const sum = (a) => +a.reduce((s, x) => s + x, 0).toFixed(0); const mx = (a) => (a.length ? Math.max(...a) : 0); const r = raw.raf || [], m = raw.msg || [], ti = raw.timer || []; return { rafCallbacks: { n: r.length, totalMs: sum(r), maxMs: mx(r), over16: r.filter((x) => x > 16).length }, workerMessages: { n: m.length, totalMs: sum(m), maxMs: mx(m) }, timers: { n: ti.length, totalMs: sum(ti), maxMs: mx(ti) } }; })(),
  resize: { before: { ...before, blank: blank(before) }, after: { ...after, blank: blank(after), drawsSince: after.draws - before.draws }, back: { ...back, blank: blank(back), drawsSince: back.draws - after.draws }, verdict: blank(after) ? "BLANK after a height change (canvas cleared, no redraw)" : "picture stays" },
};
fs.writeFileSync(`${outDir}/${tag}-ergebnis.json`, JSON.stringify(result, null, 2));
fs.writeFileSync(`${outDir}/${tag}-ticks.json`, JSON.stringify({ ticks: ride, draws: raw.draws, decodes: raw.decodes, fetches: raw.fetches, long: raw.long }));
console.log(JSON.stringify(result, null, 2));

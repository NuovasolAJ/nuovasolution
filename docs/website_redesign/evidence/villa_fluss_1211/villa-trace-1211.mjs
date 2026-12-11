// Where does the renderer's main thread spend its time during the hero ride? Chrome trace (devtools.timeline) over a scripted scroll
// of the first N px at 24 px per animation frame, CPU throttled; prints the top event names by total duration.
// usage: node villa-trace-1211.mjs <base> <cpuRate> <scrollPx> [exp]   exp = none | noveil | noride | noattr
import { chromium } from "playwright";
import fs from "node:fs";

const base = process.argv[2] || "http://192.168.1.101:3189";
const cpu = Number(process.argv[3] || "4");
const px = Number(process.argv[4] || "1000");
const exp = process.argv[5] || "none";
const browser = await chromium.launch(process.env.HEADED ? { headless: false, args: ["--ignore-gpu-blocklist"] } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
if (exp === "noride") await page.addInitScript(() => { const o = CSSStyleDeclaration.prototype.setProperty; CSSStyleDeclaration.prototype.setProperty = function (k, v, p) { if (k === "--villa-ride") return; return o.call(this, k, v, p); }; });
if (exp === "noattr") await page.addInitScript(() => { const o = Element.prototype.setAttribute; Element.prototype.setAttribute = function (k, v) { if (/^data-villa-(frame|t|ride|held|band|draw|drawn)$/.test(k)) return; return o.call(this, k, v); }; });
const cdp = await ctx.newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
await page.goto(`${base}/es/villa`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.querySelector("[data-villa-stage]")?.getAttribute("data-villa-drawn") !== null, null, { timeout: 30000 }).catch(() => {});
if (exp === "noveil") await page.addStyleTag({ content: ".villa-veil{display:none!important}" });
await page.waitForTimeout(1500);
const tracePath = `../trace-${exp}-cpu${cpu}.json`;
await browser.startTracing(page, { path: tracePath, categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "blink.user_timing", "disabled-by-default-devtools.timeline.frame"] });
const ticks = await page.evaluate(async (px) => {
  const out = []; let last = performance.now();
  while (scrollY < px) { scrollBy(0, 24); await new Promise((r) => requestAnimationFrame(r)); const n = performance.now(); out.push(+(n - last).toFixed(1)); last = n; }
  return out;
}, px);
await browser.stopTracing();
await browser.close();
const trace = JSON.parse(fs.readFileSync(tracePath, "utf8"));
const events = trace.traceEvents || trace;
// the renderer main thread: the thread with the most "FunctionCall"/"UpdateLayoutTree" events
const byThread = new Map();
for (const e of events) if (e.ph === "X" && e.dur) { const k = `${e.pid}:${e.tid}`; const m = byThread.get(k) || new Map(); m.set(e.name, (m.get(e.name) || 0) + e.dur); byThread.set(k, m); }
let mainKey = null, best = -1;
for (const [k, m] of byThread) { const s = (m.get("UpdateLayoutTree") || 0) + (m.get("FunctionCall") || 0); if (s > best) { best = s; mainKey = k; } }
const main = byThread.get(mainKey);
const counts = new Map();
for (const e of events) if (e.ph === "X" && e.dur && `${e.pid}:${e.tid}` === mainKey) counts.set(e.name, (counts.get(e.name) || 0) + 1);
const top = [...main.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18).map(([n, d]) => `${n}: ${(d / 1000).toFixed(0)} ms × ${counts.get(n)}`);
const s = [...ticks].sort((a, b) => a - b);
const q = (p) => s[Math.min(s.length - 1, Math.floor(s.length * p))];
console.log(JSON.stringify({ exp, cpu, px, ticks: ticks.length, dt: { median: q(0.5), p90: q(0.9), p99: q(0.99), max: s[s.length - 1], over50: ticks.filter((d) => d > 50).length }, mainThread: top }, null, 1));

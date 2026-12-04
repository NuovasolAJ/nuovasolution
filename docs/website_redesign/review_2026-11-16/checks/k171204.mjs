// RV6 — K-17 on the deployment: the hero's manual preload is gone, so a phone's first visit must fetch ONLY
// hero-k1-960.webp. My measuring rule was written down on 03.12. (report on fec809d, §2 and §7) BEFORE this build existed:
//   1. phone widths FIRST - a browser keeps a larger cached candidate, which is what made my first run on fec809d wrong;
//   2. cache cleared AND disabled before every navigation;
//   3. the verdict is read off the REQUESTED URLs in the network log, not off currentSrc.
// Expectation under test: 390 and 360 fetch hero-k1-960.webp and NO 1920 file; 1366 fetches 1920; the head carries no
// unconditional preload of the 1920 file any more, and the one responsive preload (imagesrcset + imagesizes) stays.
// Usage: node k17.mjs <base> <outdir>
const BASE = process.argv[2], OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import { writeFileSync } from "node:fs";
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const t = list.find((x) => x.type === "page");
if (!t) { console.log("ABORT: no page target"); process.exit(2); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map(); const reqs = new Map(); const done = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.method === "Network.requestWillBeSent") {
    const u = m.params?.request?.url || "";
    if (/hero-k1|hero-c-/.test(u)) { const init = m.params.initiator || {};
      reqs.set(m.params.requestId, { file: u.split("?")[0].split("/").pop(), initiatorType: init.type, initiatorUrl: (init.stack?.callFrames?.[0]?.url || init.url || "").split("/").pop() }); }
  }
  if (m.method === "Network.loadingFinished" && reqs.has(m.params.requestId)) done.push({ ...reqs.get(m.params.requestId), kB: Math.round(m.params.encodedDataLength / 1024) });
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
});
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
const build = async () => { try { const r = await fetch(`${BASE}/api/build`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return `${j.commit}|${j.deployment}`; } catch { return "UNREACHABLE"; } };
const PIN_START = await build();
if (PIN_START === "UNREACHABLE") { console.log("ABORT: build endpoint unreachable - NOT a pass"); process.exit(2); }
await send("Page.enable"); await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });

const HEAD = `(function(){
  var links = [].slice.call(document.querySelectorAll('link[rel="preload"]')).filter(function(l){
    return (l.getAttribute("as") === "image") || /hero/.test(l.getAttribute("href") || "") || /hero/.test(l.getAttribute("imagesrcset") || ""); })
    .map(function(l){ return { href: (l.getAttribute("href") || "").split("/").pop() || null,
      imagesrcset: (l.getAttribute("imagesrcset") || "").replace(/\\s+/g, " ").slice(0, 220) || null, imagesizes: l.getAttribute("imagesizes") || null,
      responsive: !!(l.getAttribute("imagesrcset") && l.getAttribute("imagesizes")) }; });
  var img = document.querySelector("[data-hero-image]");
  return { preloadLinks: links, bareImagePreloads: links.filter(function(l){ return l.href && !l.responsive; }).length,
    imgCurrent: img ? (img.currentSrc || "").split("/").pop() : null, imgSizes: img ? img.getAttribute("sizes") : null,
    imgFetchPriority: img ? img.getAttribute("fetchpriority") : null, imgDecoded: img ? (img.complete && img.naturalWidth > 0) : null };
})()`;

const rows = [];
for (const [w, h] of [[390, 844], [360, 640], [1366, 768]]) for (const loc of ["es", "en"]) {
  await send("Page.navigate", { url: "about:blank" }); await sleep(250);
  await send("Network.clearBrowserCache");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  reqs.clear(); done.length = 0;
  await send("Page.navigate", { url: `${BASE}/${loc}` });
  await sleep(7000);
  const head = await ev(HEAD);
  const files = done.map((d) => d.file);
  const expect = w >= 1024 ? "hero-k1-1920.webp" : "hero-k1-960.webp";
  const forbidden = w >= 1024 ? "hero-k1-960.webp" : "hero-k1-1920.webp";
  const verdict = files.includes(expect) && !files.includes(forbidden) && head.bareImagePreloads === 0 ? "JA" : "NEIN";
  rows.push({ viewport: `${w}x${h}`, locale: loc, expected: expect, fetched: done.slice(), head, verdict });
  console.error(`${loc} ${w}x${h}: fetched ${done.map((d) => d.file + " " + d.kB + "kB").join(", ") || "(none)"} | currentSrc ${head.imgCurrent} | bare image preloads ${head.bareImagePreloads} -> ${verdict}`);
}
const PIN_END = await build();
const out = { probe: "k17-1204", base: BASE, order: "phone widths first, cache cleared and disabled, verdict from the network log (RV6's rule of 03.12.)",
  criterion: "phone fetches only hero-k1-960.webp, desktop only hero-k1-1920.webp, and no unconditional (non-responsive) image preload in the head",
  pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(),
  verdict: PIN_START !== PIN_END ? "VOID (build moved)" : rows.every((r) => r.verdict === "JA") ? "JA" : "NEIN", rows };
writeFileSync(`${OUTDIR}/k17.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, verdict: out.verdict }, null, 1));
ws.close();

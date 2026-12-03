// RV6, 03.12.2026 — on a phone's first visit the page fetches hero-k1-960.webp AND hero-k1-1920.webp.
// The closing panel is not the cause (its ::before is the 960 file at every width). This finds what asks for
// the 1920 file at 390 px and what it costs on the wire: preload links in the head, every hero request with
// its initiator and its transferred bytes. Read-only, cache cleared, build pinned.
const BASE = process.argv[2], OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import { writeFileSync } from "node:fs";
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const t = list.find((x) => x.type === "page");
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
const reqs = new Map(); // requestId -> {file, initiator}
const done = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.method === "Network.requestWillBeSent") {
    const u = m.params?.request?.url || "";
    if (/hero-k1|hero-c-/.test(u)) {
      const init = m.params.initiator || {};
      const top = (init.stack?.callFrames?.[0]?.url || init.url || "").split("/").pop();
      reqs.set(m.params.requestId, { file: u.split("?")[0].split("/").pop(), initiatorType: init.type, initiatorUrl: top });
    }
  }
  if (m.method === "Network.loadingFinished" && reqs.has(m.params.requestId)) {
    const r = reqs.get(m.params.requestId);
    done.push({ ...r, bytes: m.params.encodedDataLength });
  }
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
});
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
const build = async () => { const r = await fetch(`${BASE}/api/build`); const j = await r.json(); return `${j.commit}|${j.deployment}`; };
const PIN_START = await build();
await send("Page.enable"); await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });

const HEAD = `(function(){
  var links = [].slice.call(document.querySelectorAll('link[rel="preload"],link[rel="preconnect"]'))
    .filter(function(l){ return (l.getAttribute("as") === "image") || /hero/.test(l.getAttribute("href")||"") || /hero/.test(l.getAttribute("imagesrcset")||""); })
    .map(function(l){ return { rel: l.rel, as: l.getAttribute("as"), href: (l.getAttribute("href")||"").split("/").pop(),
      imagesrcset: (l.getAttribute("imagesrcset")||"").replace(/\\s+/g," ").slice(0,300), imagesizes: l.getAttribute("imagesizes"),
      fetchpriority: l.getAttribute("fetchpriority") }; });
  var img = document.querySelector("[data-hero-image]");
  return { preloadLinks: links,
    imgFetchPriority: img ? img.getAttribute("fetchpriority") : null,
    imgLoading: img ? img.getAttribute("loading") : null,
    imgSizes: img ? img.getAttribute("sizes") : null,
    imgCurrent: img ? (img.currentSrc||"").split("/").pop() : null };
})()`;

const rows = [];
for (const [w, h] of [[390, 844], [1366, 768]]) {
  await send("Network.clearBrowserCache");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  reqs.clear(); done.length = 0;
  await send("Page.navigate", { url: `${BASE}/es` });
  await sleep(7000);
  const head = await ev(HEAD);
  rows.push({ viewport: `${w}x${h}`, locale: "es", head, fetched: done.slice() });
  console.error(`\n== ${w}x${h} ==`);
  console.error(`  currentSrc ${head.imgCurrent} | sizes ${head.imgSizes} | fetchpriority ${head.imgFetchPriority}`);
  console.error(`  preload links: ${JSON.stringify(head.preloadLinks)}`);
  for (const d of done) console.error(`  fetched ${d.file} ${Math.round(d.bytes/1024)} kB (initiator ${d.initiatorType} ${d.initiatorUrl || ""})`);
}
const PIN_END = await build();
const out = { probe: "k1extra-1203", base: BASE, pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(), rows };
writeFileSync(`${OUTDIR}/k1extra-fec809d.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned }, null, 1));
ws.close();

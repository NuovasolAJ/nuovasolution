// RV6, 03.12.2026 — which hero file does a PHONE really fetch? My first run read hero-k1-1920.webp at 390 and
// 360 as well, but it had visited 1366 first: a browser keeps a larger cached candidate instead of fetching a
// smaller one, so that reading proves nothing about a phone's first visit. This run answers it properly:
// cache disabled and the browser cache cleared before every navigation, the phone widths FIRST, and the
// actually requested URLs read from the network log, not only from currentSrc. Build pinned at both ends.
const BASE = process.argv[2], OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import { writeFileSync } from "node:fs";
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const t = list.find((x) => x.type === "page");
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map(); const requests = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.method === "Network.requestWillBeSent" && /hero-k1|hero-c-/.test(m.params?.request?.url || "")) requests.push(m.params.request.url.split("?")[0].split("/").pop());
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
});
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
const build = async () => { const r = await fetch(`${BASE}/api/build`); const j = await r.json(); return `${j.commit}|${j.deployment}`; };
const PIN_START = await build();
await send("Page.enable"); await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });

const READ = `(function(){
  var img = document.querySelector("[data-hero-image]");
  if (!img) return { imgFound: false };
  var r = img.getBoundingClientRect();
  return { imgFound: true, currentSrc: (img.currentSrc||"").split("?")[0].split("/").pop(),
    srcset: (img.getAttribute("srcset")||"").replace(/\\s+/g," ").slice(0,300),
    sizes: img.getAttribute("sizes"), loading: img.getAttribute("loading"),
    boxW: Math.round(r.width), boxH: Math.round(r.height), dpr: devicePixelRatio,
    naturalW: img.naturalWidth, naturalH: img.naturalHeight, decoded: img.complete && img.naturalWidth > 0 };
})()`;

const rows = [];
for (const [w, h] of [[360, 640], [390, 844], [1366, 768]]) for (const loc of ["es", "en"]) {
  await send("Network.clearBrowserCache");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  requests.length = 0;
  await send("Page.navigate", { url: `${BASE}/${loc}` });
  await sleep(6000);
  const r = await ev(READ);
  rows.push({ locale: loc, viewport: `${w}x${h}`, requested: requests.slice(), ...r });
  console.error(`${loc} ${w}x${h}: currentSrc ${r.currentSrc} | fetched ${requests.join(", ") || "(none)"} | box ${r.boxW}x${r.boxH} dpr ${r.dpr} | sizes ${r.sizes}`);
}
const PIN_END = await build();
const out = { probe: "k1src-1203", base: BASE, note: "cache disabled and cleared before each navigation; phone widths first", pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(), rows };
writeFileSync(`${OUTDIR}/k1src-fec809d.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned }, null, 1));
ws.close();

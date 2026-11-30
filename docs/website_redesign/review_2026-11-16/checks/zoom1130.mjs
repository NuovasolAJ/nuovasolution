// RV6 — read-only zoom into a region of a PNG, drawn in the probe browser.
// usage: node zoom.mjs <src.png> <x> <y> <w> <h> <scale> <out.png>
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const [SRC, X, Y, CW, CH, S, OUT] = process.argv.slice(2);
const x = +X, y = +Y, cw = +CW, ch = +CH, s = +S;
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = readFileSync(SRC); const W = b.readUInt32BE(16), NH = b.readUInt32BE(20);
const page = `${process.env.TMPCROP || "."}/_zoom_page.html`;
writeFileSync(page, `<html><body style="margin:0;background:#fff;overflow:hidden"><img id="i" src="${pathToFileURL(SRC).href}" style="position:absolute;left:${-x * s}px;top:${-y * s}px;width:${W * s}px;image-rendering:auto"></body></html>`);
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const t = list.find((q) => q.type === "page");
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (q) => (await send("Runtime.evaluate", { expression: q, returnByValue: true })).result?.result?.value;
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: Math.round(cw * s), height: Math.round(ch * s), deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: pathToFileURL(page).href });
await sleep(1400);
const ok = await ev(`(function(){var i=document.getElementById("i");return i?(i.naturalWidth+"x"+i.naturalHeight):"NO-IMG";})()`);
if (ok !== `${W}x${NH}`) { console.log(`ABORT: image not loaded (${ok})`); ws.close(); process.exit(2); }
const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
writeFileSync(OUT, Buffer.from(r.result.data, "base64"));
console.log(`zoom ${SRC} (${W}x${NH}) region ${x},${y} ${cw}x${ch} @${s}x -> ${OUT}`);
ws.close();

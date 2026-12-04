// RV6 — the painted backdrop of the closing panel on 9fcddb4, second and valid run.
// My first run captured pure white (luminance 1, sd 0) in all six rows: Page.captureScreenshot takes `clip` in DOCUMENT
// coordinates, while getBoundingClientRect gives VIEWPORT coordinates, so with the panel far down a long page the clip landed
// near the top of the document. Fixed here by adding scrollX/scrollY and capturing beyond the viewport. The point of measuring
// pixels at all: criterion K-21 c) as proposed computes contrast from the hex values in globals.css, which only re-reads the
// stylesheet; the faint photo is exactly the thing a computed style cannot see.
// Usage: node pix9fcddb4.mjs <base> <outfile> <shotdir>
import { writeFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
const BASE = process.argv[2], OUT = process.argv[3], SHOTS = process.argv[4];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const t = list.find((x) => x.type === "page");
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 300) };
  return r.result?.result?.value; };
const build = async () => { const j = await (await fetch(`${BASE}/api/build`)).json(); return `${j.commit}|${j.deployment}`; };
const PIN_START = await build();
await send("Page.enable"); await send("Network.enable");

function pngPixels(b64) {
  const buf = Buffer.from(b64, "base64");
  let off = 8, w = 0, h = 0, ct = 6, bd = 8; const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off), type = buf.toString("ascii", off + 4, off + 8), data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bd = data[8]; ct = data[9]; }
    else if (type === "IDAT") idat.push(data); else if (type === "IEND") break;
    off += 12 + len;
  }
  if (bd !== 8 || (ct !== 6 && ct !== 2)) throw new Error(`unsupported png ct=${ct} bd=${bd}`);
  const ch = ct === 6 ? 4 : 3, raw = inflateSync(Buffer.concat(idat)), stride = w * ch, out = Buffer.alloc(h * stride);
  let p = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[p++]; const line = raw.subarray(p, p + stride); p += stride;
    const cur = out.subarray(y * stride, (y + 1) * stride), prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? cur[x - ch] : 0, bb = prev ? prev[x] : 0, c = prev && x >= ch ? prev[x - ch] : 0; let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += bb; else if (f === 3) v += (a + bb) >> 1;
      else if (f === 4) { const pa = Math.abs(bb - c), pb = Math.abs(a - c), pc = Math.abs(a + bb - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? bb : c; }
      cur[x] = v & 255;
    }
  }
  return { w, h, ch, data: out };
}
const lin = (u) => { const s = u / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
const lumOf = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
function stats(img, box, exclude) {
  const L = []; const rgb = [];
  const x0 = Math.max(0, Math.round(box.x)), y0 = Math.max(0, Math.round(box.y));
  const x1 = Math.min(img.w, Math.round(box.x + box.w)), y1 = Math.min(img.h, Math.round(box.y + box.h));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (exclude && exclude.some((e) => x >= e.x - 2 && x < e.x + e.w + 2 && y >= e.y - 2 && y < e.y + e.h + 2)) continue;
    const i = (y * img.w + x) * img.ch;
    L.push(lumOf(img.data[i], img.data[i + 1], img.data[i + 2]));
    if (rgb.length < 400000) rgb.push([img.data[i], img.data[i + 1], img.data[i + 2]]);
  }
  if (L.length === 0) return null;
  L.sort((a, b) => a - b);
  const mean = L.reduce((s, v) => s + v, 0) / L.length;
  const sd = Math.sqrt(L.reduce((s, v) => s + (v - mean) * (v - mean), 0) / L.length);
  const q = (f) => L[Math.min(L.length - 1, Math.max(0, Math.round(f * (L.length - 1))))];
  // channel spread: how many distinct 8-bit values the backdrop uses (a flat colour uses 1 per channel)
  const uniq = [new Set(), new Set(), new Set()];
  for (const c of rgb) { uniq[0].add(c[0]); uniq[1].add(c[1]); uniq[2].add(c[2]); }
  return { n: L.length, min: +L[0].toFixed(6), p10: +q(0.1).toFixed(6), mean: +mean.toFixed(6), p95: +q(0.95).toFixed(6),
    max: +L[L.length - 1].toFixed(6), sd: +sd.toFixed(6), distinctR: uniq[0].size, distinctG: uniq[1].size, distinctB: uniq[2].size };
}

const GEO = `(function(){
  function norm(s){ return (s||"").replace(/\\s+/g," ").trim(); }
  var p = document.querySelector(".closing-panel");
  if (!p) return { __missing: true };
  p.scrollIntoView({ block: "center", behavior: "instant" });
  var pr = p.getBoundingClientRect();
  function one(sel){ var e = p.querySelector(sel); if (!e) return null; var r = e.getBoundingClientRect(), c = getComputedStyle(e);
    return { x: +r.left.toFixed(2), y: +r.top.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2), color: c.color, text: norm(e.textContent).slice(0,60) }; }
  return { scrollX: scrollX, scrollY: scrollY,
    panel: { x: +pr.left.toFixed(2), y: +pr.top.toFixed(2), w: +pr.width.toFixed(2), h: +pr.height.toFixed(2) },
    h2: one(".closing-h2"), line: one(".closing-line"), small: one(".closing-small"), ctaMain: one(".closing-cta-main"), ctaSecond: one(".closing-cta-second") };
})()`;

const rows = [];
for (const [w, h] of [[360, 640], [390, 844], [1366, 768]]) for (const loc of ["es", "en"]) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await send("Page.navigate", { url: `${BASE}/${loc}` });
  await sleep(5500);
  const g = await ev(GEO);
  await sleep(2200); // let the panel's deferred background image paint before the shot
  const g2 = await ev(GEO);
  const clip = { x: g2.panel.x + g2.scrollX, y: g2.panel.y + g2.scrollY, width: g2.panel.w, height: g2.panel.h, scale: 1 };
  const shot = await send("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: true });
  const b64 = shot.result?.data;
  if (!b64) { rows.push({ viewport: `${w}x${h}`, locale: loc, error: "no screenshot" }); continue; }
  writeFileSync(`${SHOTS}/pix-${loc}-${w}-closing.png`, Buffer.from(b64, "base64"));
  const img = pngPixels(b64);
  const rel = (o) => o ? { x: o.x - g2.panel.x, y: o.y - g2.panel.y, w: o.w, h: o.h } : null;
  const boxes = ["h2", "line", "small", "ctaMain", "ctaSecond"].map((k) => rel(g2[k])).filter(Boolean);
  const backdrop = stats(img, { x: 0, y: 0, w: img.w, h: img.h }, boxes);
  const texts = {};
  for (const k of ["h2", "line", "small"]) {
    const b = rel(g2[k]); if (!b) continue;
    const s = stats(img, b, null); if (!s) continue;
    texts[k] = { color: g2[k].color, glyph_p95: s.p95, backdrop_p10: s.p10,
      contrast_glyph_vs_own_backdrop: +ratio(s.p95, s.p10).toFixed(2),
      contrast_glyph_vs_lightest_backdrop: backdrop ? +ratio(s.p95, backdrop.max).toFixed(2) : null };
  }
  rows.push({ viewport: `${w}x${h}`, locale: loc, clip: { w: img.w, h: img.h }, panel: g2.panel, backdrop, texts });
  console.error(`${loc} ${w}x${h}: shot ${img.w}x${img.h} | backdrop mean=${backdrop?.mean} sd=${backdrop?.sd} min=${backdrop?.min} max=${backdrop?.max} distinct R/G/B=${backdrop?.distinctR}/${backdrop?.distinctG}/${backdrop?.distinctB}`);
  for (const k of Object.keys(texts)) console.error(`    ${k} ${texts[k].color}: glyph ${texts[k].glyph_p95} vs own backdrop ${texts[k].backdrop_p10} -> ${texts[k].contrast_glyph_vs_own_backdrop}:1 | vs lightest backdrop -> ${texts[k].contrast_glyph_vs_lightest_backdrop}:1`);
}
const PIN_END = await build();
const out = { probe: "pix9fcddb4", purpose: "painted backdrop of the closing panel on 9fcddb4 (baseline for K-21)", base: BASE,
  note: "first run void: clip was passed in viewport coordinates, captured white page head instead of the panel",
  pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(), rows };
writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, rows: rows.length }, null, 1));
ws.close();

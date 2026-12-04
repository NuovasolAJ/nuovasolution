// RV6 — corrective run, repairing three faults of MY OWN instrument, on both deployment ids so the comparison stays like-for-like.
//
// Fault 1 (K-21 c, row es/1366): pix9fcddb4.mjs passes `clip` in document coordinates. That is correct in principle, but in one
//   row the capture still landed on the white page. Repaired here by dropping clip arithmetic entirely: the panel is scrolled
//   fully into the viewport, the VIEWPORT is captured, and the crop is done in my own code from the measured rect. The row then
//   asserts that what was cropped is actually dark; a light crop is reported void instead of passing.
// Fault 2 (K-20 d, both 1366 rows): the probe never scrolled #plans into view, so the Rise reveal kept it hidden and
//   `innerText` was 0 characters -- in the baseline too. V-2 of the yardstick demands the read happen after the reveal.
// Fault 3 (K-20 e): `document.body.innerText` after the probe's tight synchronous scroll loop does not contain #plans at all
//   (identical string in both runs, zero hits for Gmail/Outlook/the new row name). "No text delta" measured on that string
//   compares a text that excludes the one place that changed. Repaired by an awaited scroll-through that lets every reveal run.
//
// Usage: node rev3446b18.mjs <outfile>
import { writeFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
const OUT = process.argv[2];
const TARGETS = {
  new: "https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app",
  ref: "https://nuovasolution-design-preview-ahq58rdyy-nuovasolajs-projects.vercel.app",
};
const SHOTDIR = {
  new: "C:/Users/Usuario/Desktop/Nuovasolution/docs/website_redesign/review_2026-11-16/shots/base_3446b18",
  ref: "C:/Users/Usuario/Desktop/Nuovasolution/docs/website_redesign/review_2026-11-16/shots/base_9fcddb4",
};
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const ws = new WebSocket(list.find((x) => x.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 300) };
  return r.result?.result?.value; };
const build = async (base) => { const j = await (await fetch(`${base}/api/build`)).json(); return `${j.commit}|${j.deployment}`; };
const PIN_START = { new: await build(TARGETS.new), ref: await build(TARGETS.ref) };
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
// statistics over a text-free band inside the panel, in panel-local coordinates
function band(img, ox, oy, x0, x1, y0, y1) {
  const L = []; const u = [new Set(), new Set(), new Set()]; let flat = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const px = ox + x, py = oy + y;
    if (px < 0 || py < 0 || px >= img.w || py >= img.h) continue;
    const i = (py * img.w + px) * img.ch, R = img.data[i], G = img.data[i + 1], B = img.data[i + 2];
    L.push(lumOf(R, G, B)); u[0].add(R); u[1].add(G); u[2].add(B);
    if (R === 14 && G === 14 && B === 15) flat++;
  }
  if (!L.length) return null;
  L.sort((a, b) => a - b);
  const mean = L.reduce((s, v) => s + v, 0) / L.length;
  return { n: L.length, distinct: [u[0].size, u[1].size, u[2].size], min: +L[0].toFixed(6), max: +L[L.length - 1].toFixed(6),
    mean: +mean.toFixed(6), sd: +Math.sqrt(L.reduce((s, v) => s + (v - mean) * (v - mean), 0) / L.length).toFixed(6),
    flatShare: +(flat / L.length).toFixed(4) };
}

// awaited scroll-through: every reveal gets its turn, unlike a tight synchronous loop
const REVEAL = `(async function(){
  const step = Math.round(innerHeight * 0.6); let y = 0, guard = 0;
  while (y < document.body.scrollHeight && guard++ < 120) { scrollTo(0, y); await new Promise(r => setTimeout(r, 260)); y += step; }
  scrollTo(0, document.body.scrollHeight); await new Promise(r => setTimeout(r, 600));
  scrollTo(0, 0); await new Promise(r => setTimeout(r, 300));
  return { height: document.body.scrollHeight, passes: guard };
})()`;

const PLANSTEXT = `(async function(){
  function norm(s){ return (s||"").replace(/\\s+/g," ").trim(); }
  const sec = document.querySelector("#plans");
  if (!sec) return { __missing: true };
  sec.scrollIntoView({ block: "center", behavior: "instant" });
  await new Promise(r => setTimeout(r, 1400));
  const btns = sec.querySelectorAll("[data-plan-fold-button]"); let clicked = 0;
  for (const b of btns) { const c = getComputedStyle(b);
    if (c.display !== "none" && b.getAttribute("aria-expanded") === "false") { b.scrollIntoView({block:"center",behavior:"instant"}); b.click(); clicked++; await new Promise(r => setTimeout(r, 200)); } }
  await new Promise(r => setTimeout(r, 700));
  sec.scrollIntoView({ block: "center", behavior: "instant" });
  await new Promise(r => setTimeout(r, 700));
  const t = norm(sec.innerText);
  const styles = getComputedStyle(sec);
  return { chars: t.length, text: t, opacity: styles.opacity, visibility: styles.visibility, foldsClicked: clicked, foldsTotal: btns.length,
    bodyChars: norm(document.body.innerText).length, bodyText: norm(document.body.innerText) };
})()`;

const PANEL = `(async function(){
  const p = document.querySelector(".closing-panel");
  if (!p) return { __missing: true };
  const vh = innerHeight;
  let r = p.getBoundingClientRect();
  // put the panel fully inside the viewport: scroll by the amount that centres it
  const want = scrollY + r.top - Math.max(0, (vh - r.height) / 2);
  scrollTo(0, Math.max(0, Math.round(want)));
  await new Promise(res => setTimeout(res, 2600));
  r = p.getBoundingClientRect();
  const h2 = p.querySelector(".closing-h2"), sm = p.querySelector(".closing-small"), ln = p.querySelector(".closing-line"), cta = p.querySelector(".closing-cta-main");
  const rel = (e) => { if (!e) return null; const q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 ? { x: +(q.left - r.left).toFixed(2), y: +(q.top - r.top).toFixed(2), w: +q.width.toFixed(2), h: +q.height.toFixed(2), color: getComputedStyle(e).color } : null; };
  return { rect: { x: +r.left.toFixed(2), y: +r.top.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) },
    fullyInView: r.top >= 0 && r.bottom <= vh, vh: vh, scrollY: scrollY,
    h2: rel(h2), line: rel(ln), small: rel(sm), cta: rel(cta) };
})()`;

const rows = [];
for (const [w, h] of [[360, 640], [390, 844], [1366, 768]]) for (const loc of ["es", "en"]) for (const which of ["new", "ref"]) {
  await send("Network.clearBrowserCache"); await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await send("Page.navigate", { url: `${TARGETS[which]}/${loc}` });
  await sleep(5500);
  const reveal = await ev(REVEAL);
  const pt = await ev(PLANSTEXT);
  const pan = await ev(PANEL);

  let pix = null, note = null;
  if (pan && pan.rect) {
    if (!pan.fullyInView) note = "panel not fully inside the viewport — crop would be partial";
    const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    const b64 = shot.result?.data;
    if (b64) {
      const img = pngPixels(b64);
      const ox = Math.round(pan.rect.x), oy = Math.round(pan.rect.y), pw = Math.round(pan.rect.w), ph = Math.round(pan.rect.h);
      const topEnd = pan.h2 ? Math.round(pan.h2.y) - 4 : 20;
      const botStart = pan.small ? Math.round(pan.small.y + pan.small.h) + 4 : ph - 20;
      const topBand = band(img, ox, oy, 32, pw - 32, 3, Math.max(4, topEnd));
      const botBand = band(img, ox, oy, 32, pw - 32, Math.min(ph - 4, botStart), ph - 3);
      // sanity: the crop must be dark. A light crop means the capture is not the panel, and the row is void, not a pass.
      const ok = topBand && topBand.mean < 0.5 && botBand && botBand.mean < 0.5;
      pix = { imgW: img.w, imgH: img.h, crop: { ox, oy, pw, ph }, topBand, botBand, cropIsPanel: !!ok };
      if (!ok) note = (note ? note + "; " : "") + "crop is light — VOID, not a pass";
    }
  }
  rows.push({ viewport: `${w}x${h}`, locale: loc, target: which, build: await build(TARGETS[which]),
    reveal, plansChars: pt?.chars ?? null, plansOpacity: pt?.opacity, plansVisibility: pt?.visibility,
    foldsClicked: pt?.foldsClicked, foldsTotal: pt?.foldsTotal, plansText: pt?.text, bodyChars: pt?.bodyChars, bodyText: pt?.bodyText,
    panel: pan, pix, note });
  console.error(`${which} ${loc} ${w}x${h}: #plans ${pt?.chars} chars (op ${pt?.plansOpacity ?? pt?.opacity}, folds ${pt?.foldsClicked}/${pt?.foldsTotal}), body ${pt?.bodyChars} chars | panel ${pan?.rect?.w}x${pan?.rect?.h} inView=${pan?.fullyInView} | top band distinct ${pix?.topBand?.distinct?.join("/")} sd=${pix?.topBand?.sd} flat=${pix?.topBand ? (pix.topBand.flatShare * 100).toFixed(2) + "%" : "-"} | crop ok ${pix?.cropIsPanel}${note ? " !! " + note : ""}`);
}
const PIN_END = { new: await build(TARGETS.new), ref: await build(TARGETS.ref) };
const out = { probe: "rev3446b18", purpose: "corrective run for three faults of RV6's own instrument (V-2 reveal, K-20 e text basis, panel crop)",
  targets: TARGETS, pin_start: PIN_START, pin_end: PIN_END,
  pinned: PIN_START.new === PIN_END.new && PIN_START.ref === PIN_END.ref, when: new Date().toISOString(), rows };
writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, rows: rows.length, pin: PIN_END }, null, 1));
ws.close();

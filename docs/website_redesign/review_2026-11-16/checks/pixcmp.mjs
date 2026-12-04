// RV6 — K-21 c, done properly and OFFLINE from the screenshots already on disk (no further page visit).
// Why a second analysis: the probe's own backdrop statistic does NOT exclude the panel's four rounded corners (radius 28 px),
// although V-3 of the yardstick requires it. Through the corners the white page shows inside the rectangular clip, which puts a
// pure-white "lightest backdrop pixel" (max = 1) and ~200 extra distinct values per channel into every row — baseline and new
// build alike. On that statistic the criterion cannot discriminate, so it is recomputed here with the corners cut out and with
// two text-free bands added, which is the cleanest "is the photo gone" evidence available.
import { readFileSync, existsSync } from "node:fs";
import { inflateSync } from "node:zlib";
const ROOT = "C:/Users/Usuario/Desktop/Nuovasolution/docs/website_redesign/review_2026-11-16";
const base = { old: JSON.parse(readFileSync(`${ROOT}/checks/base-9fcddb4.json`, "utf8")), new: JSON.parse(readFileSync(`${ROOT}/checks/base-3446b18.json`, "utf8")) };
const dir = { old: `${ROOT}/shots/base_9fcddb4`, new: `${ROOT}/shots/base_3446b18` };
const RADIUS = 28, PAD = 2;

function pngPixels(buf) {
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
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const parseRgb = (s) => (s.match(/\d+/g) || []).slice(0, 3).map(Number);

// a corner pixel is one that lies outside the rounded rectangle, i.e. outside the quarter circle of the corner box
function inCorner(x, y, w, h) {
  const r = RADIUS;
  const cx = x < r ? r : x >= w - r ? w - r - 1 : null;
  const cy = y < r ? r : y >= h - r ? h - r - 1 : null;
  if (cx === null || cy === null) return false;
  return true; // whole corner square: generous, and symmetric for both runs
}
function collect(img, boxes, region) {
  const L = []; const u = [new Set(), new Set(), new Set()]; let flat = 0;
  const x0 = Math.max(0, region.x0), x1 = Math.min(img.w, region.x1), y0 = Math.max(0, region.y0), y1 = Math.min(img.h, region.y1);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (region.cutCorners && inCorner(x, y, img.w, img.h)) continue;
    if (boxes && boxes.some((b) => x >= b.x - PAD && x < b.x + b.w + PAD && y >= b.y - PAD && y < b.y + b.h + PAD)) continue;
    const i = (y * img.w + x) * img.ch, R = img.data[i], G = img.data[i + 1], B = img.data[i + 2];
    L.push(lumOf(R, G, B)); u[0].add(R); u[1].add(G); u[2].add(B);
    if (R === 14 && G === 14 && B === 15) flat++;
  }
  if (!L.length) return null;
  L.sort((a, b) => a - b);
  const mean = L.reduce((s, v) => s + v, 0) / L.length;
  const sd = Math.sqrt(L.reduce((s, v) => s + (v - mean) * (v - mean), 0) / L.length);
  return { n: L.length, distinct: [u[0].size, u[1].size, u[2].size], min: +L[0].toFixed(6), max: +L[L.length - 1].toFixed(6),
    mean: +mean.toFixed(6), sd: +sd.toFixed(6), flatShare: +(flat / L.length).toFixed(4) };
}

for (const [w, hh] of [[360, 640], [390, 844], [1366, 768]]) for (const loc of ["es", "en"]) {
  console.log(`\n===== ${loc} ${w}x${hh}`);
  for (const which of ["old", "new"]) {
    const f = `${dir[which]}/pix-${loc}-${w}-closing.png`;
    if (!existsSync(f)) { console.log(`  ${which}: image missing (${f})`); continue; }
    const img = pngPixels(readFileSync(f));
    const row = base[which].rows.find((r) => r.locale === loc && r.viewport === `${w}x${hh}`);
    const cl = row.closing, p = cl.panel;
    const rel = (o) => o && o.w > 0 && o.h > 0 ? { x: Math.round(o.x - p.x), y: Math.round(o.y - p.y), w: Math.round(o.w), h: Math.round(o.h) } : null;
    const boxes = ["h2", "line", "small", "ctaMain"].map((k) => rel(cl[k])).filter(Boolean);
    const whole = collect(img, boxes, { x0: 0, x1: img.w, y0: 0, y1: img.h, cutCorners: true });
    const h2r = rel(cl.h2), smr = rel(cl.small);
    const topBand = h2r ? collect(img, null, { x0: 32, x1: img.w - 32, y0: 3, y1: Math.max(4, h2r.y - 4), cutCorners: true }) : null;
    const botBand = smr ? collect(img, null, { x0: 32, x1: img.w - 32, y0: smr.y + smr.h + 4, y1: img.h - 3, cutCorners: true }) : null;
    const sanity = whole && whole.mean < 0.5 ? "panel captured" : "!!! NOT THE PANEL (mean too light) — row void";
    console.log(`  ${which}  image ${img.w}x${img.h} vs panel ${p.w}x${p.h}  [${sanity}]`);
    const show = (nm, s) => console.log(`     ${nm.padEnd(10)} n=${String(s.n).padStart(7)} distinct R/G/B=${s.distinct.join("/")} sd=${s.sd} min=${s.min} max=${s.max} mean=${s.mean} share(14,14,15)=${(s.flatShare * 100).toFixed(2)}%`);
    if (whole) show("panel*", whole);
    if (topBand) show("top band", topBand);
    if (botBand) show("bottom bd", botBand);
    if (whole) for (const k of ["h2", "line", "small"]) {
      if (!cl[k] || !(cl[k].w > 0)) continue;
      const [r, g, bl] = parseRgb(cl[k].color);
      console.log(`     text ${k.padEnd(5)} computed ${cl[k].color} -> contrast vs lightest backdrop pixel (corners cut) = ${ratio(lumOf(r, g, bl), whole.max).toFixed(2)}:1   vs flat ink-950 = ${ratio(lumOf(r, g, bl), lumOf(14, 14, 15)).toFixed(2)}:1`);
    }
  }
}
console.log("\n* panel = whole clip minus the four 28 px corner squares minus the text/button boxes (±2 px).");

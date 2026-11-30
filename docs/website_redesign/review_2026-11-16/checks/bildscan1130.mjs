// RV6, 30.11.2026 — objective emptiness scan over Redesign's section pictures, second attempt.
// The first attempt measured nothing: a file:// image taints the canvas, getImageData throws, every row came
// back undefined. A probe that measured nothing is not a result, so this one decodes the PNG in node instead.
// Per picture: the share of pixels differing from the picture's own dominant (background) colour, in the upper
// band (10-45 % of the height, below the fixed header) and the lower band (55-100 %).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

function decode(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not png");
  let p = 8, w = 0, h = 0, depth = 0, ctype = 0, idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString("ascii", p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; ctype = data[9];
      if (depth !== 8 || (ctype !== 2 && ctype !== 6)) throw new Error(`unsupported depth ${depth} ctype ${ctype}`); }
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    p += 12 + len;
  }
  const bpp = ctype === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = Buffer.alloc(h * stride);
  let q = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[q++];
    const line = raw.subarray(q, q + stride); q += stride;
    const cur = out.subarray(y * stride, (y + 1) * stride);
    const prev = y ? out.subarray((y - 1) * stride, y * stride) : null;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev ? prev[i] : 0, c = (prev && i >= bpp) ? prev[i - bpp] : 0;
      let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
      cur[i] = v & 255;
    }
  }
  return { w, h, bpp, px: out };
}

const DIR = process.argv[2], OUT = process.argv[3];
const files = readdirSync(DIR).filter((f) => f.endsWith(".png") && !f.includes("sheet")).sort();
const rows = [];
for (const f of files) {
  const { w, h, bpp, px } = decode(readFileSync(`${DIR}/${f}`));
  const hist = new Map();
  for (let i = 0; i < px.length; i += bpp) {
    const k = ((px[i] >> 3) << 10) | ((px[i + 1] >> 3) << 5) | (px[i + 2] >> 3);
    hist.set(k, (hist.get(k) || 0) + 1);
  }
  let bg = 0, best = -1;
  for (const [k, n] of hist) if (n > best) { best = n; bg = k; }
  const br = ((bg >> 10) & 31) << 3, bgc = ((bg >> 5) & 31) << 3, bb = (bg & 31) << 3;
  const band = (y0, y1) => {
    let n = 0, ink = 0;
    for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * bpp; n++;
      if (Math.abs(px[i] - br) + Math.abs(px[i + 1] - bgc) + Math.abs(px[i + 2] - bb) > 24) ink++;
    }
    return +(ink / n * 100).toFixed(2);
  };
  rows.push({ file: f, w, h, bg: [br, bgc, bb], bgShare: +(best / (w * h) * 100).toFixed(1),
    top: band(Math.round(h * 0.10), Math.round(h * 0.45)), bottom: band(Math.round(h * 0.55), h) });
}
writeFileSync(OUT, JSON.stringify({ probe: "inkscan2-1130", dir: DIR, when: new Date().toISOString(), rows }, null, 1));
for (const r of rows) console.log(`${r.file.padEnd(32)} bg ${String(r.bgShare).padStart(5)} %  upper ${String(r.top).padStart(6)} %  lower ${String(r.bottom).padStart(6)} %`);
console.log(`\n${rows.length} pictures; lower band under 1 %: ${rows.filter((r) => r.bottom < 1).length}`);

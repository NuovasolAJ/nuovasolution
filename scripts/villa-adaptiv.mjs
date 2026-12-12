// The adaptive phone set (12.12., 3D's PLAN_ADAPTIV_1212 / format agreed 14:05–14:16): 3D renders in-between pictures where the camera
// moves most and where the scroll is sparse, into `deliverables/villa/renders/mobile_1080x1920_adaptiv/` with STABLE raster names
// (frame-<32·(f−1)+1>.png; f-097 = frame-3073, the picture at 97.5 = frame-3089) and a table `scroll_map.csv` (datei;pos240;t;quelle;etappe,
// sorted by pos240, only finished pictures). This script reads the table, checks every listed PNG against `SHA256SUMS_mobile_adaptiv.txt`,
// converts the pictures whose SHA changed (or whose WebP is missing) to the three phone widths under `public/media/villa-ma/<w>/f-NNNN.webp`
// — the same colour treatment as scripts/villa-frames.mjs (Weg 1: saturation 1.3, contrast 1.05 around 128) — and writes
// `public/media/villa-ma/map.json` = the positions the page reads (lib/content/villa-ride.ts VILLA_SOURCE.phone.map). Idempotent per file;
// a manifest keeps the SHA of what was written.
//
//   node scripts/villa-adaptiv.mjs            (table + SHA check + convert what changed + map.json)
//   node scripts/villa-adaptiv.mjs --check    (table + SHA check only, nothing written)
//   options: --src <dir> --out public/media/villa-ma --widths 540,810,1080 --quality 78 --jobs 3
import sharp from "sharp";
import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : def; };
const flag = (name) => args.includes(`--${name}`);
const SRC = opt("src", "C:/src/nuova-3d/deliverables/villa/renders/mobile_1080x1920_adaptiv");
const OUT = opt("out", "public/media/villa-ma");
const WIDTHS = opt("widths", "540,810,1080").split(",").map((s) => Number(s.trim())).filter((n) => n > 0);
const QUALITY = Number(opt("quality", "78"));
const CONCURRENCY = Number(opt("jobs", "3"));
const CHECK = flag("check");
const LUMA = [0.299, 0.587, 0.114];
const SATURATE = 1.3, CONTRAST = 1.05, CONTRAST_MEAN = 128;
const satMatrix = (s) => LUMA.map((_, r) => LUMA.map((w, c) => (r === c ? s : 0) + (1 - s) * w));

// ---- the table ----
const csv = readFileSync(join(SRC, "scroll_map.csv"), "utf8").replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
const head = csv[0].split(";");
const col = (n) => { const i = head.indexOf(n); if (i < 0) throw new Error(`scroll_map.csv: column ${n} missing (${head.join(";")})`); return i; };
const cFile = col("datei"), cPos = col("pos240"), cT = col("t"), cQ = col("quelle"), cE = col("etappe");
const rows = csv.slice(1).map((line, i) => { const p = line.split(";"); const r = { file: p[cFile], pos: Number(p[cPos]), t: Number(p[cT]), source: p[cQ] ?? "", leg: p[cE] ?? "" }; if (!/^frame-\d{4}\.png$/.test(r.file) || !Number.isFinite(r.pos) || r.pos < 1 || r.pos > 240) throw new Error(`row ${i + 2}: ${line}`); return r; });
for (let i = 1; i < rows.length; i++) if (!(rows[i].pos > rows[i - 1].pos)) throw new Error(`scroll_map.csv not strictly increasing at row ${i + 2} (${rows[i - 1].pos} -> ${rows[i].pos})`);
const originals = rows.filter((r) => /^Original/.test(r.source)).length;

// ---- the SHA list ----
const shaList = new Map(readFileSync(join(SRC, "SHA256SUMS_mobile_adaptiv.txt"), "utf8").split(/\r?\n/).filter(Boolean).map((l) => { const m = l.trim().match(/^([0-9a-f]{64})\s+\*?(.+)$/i); if (!m) throw new Error(`SHA line: ${l}`); return [basename(m[2].trim()), m[1].toLowerCase()]; }));
const sha256 = (file) => new Promise((res, rej) => { const h = createHash("sha256"); createReadStream(file).on("data", (d) => h.update(d)).on("end", () => res(h.digest("hex"))).on("error", rej); });

const manifestFile = join(OUT, "manifest.json");
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : { written: {} };
const name = (file) => file.replace(/^frame-(\d{4})\.png$/, "$1");

const t0 = Date.now();
const bad = [], todo = [], same = [];
let i = 0;
await Promise.all(Array.from({ length: Math.max(1, Math.min(6, rows.length)) }, async () => {
  while (i < rows.length) {
    const r = rows[i++];
    const src = join(SRC, r.file);
    if (!existsSync(src)) { bad.push({ file: r.file, why: "missing" }); continue; }
    const want = shaList.get(r.file);
    if (!want) { bad.push({ file: r.file, why: "not in SHA list" }); continue; }
    const have = await sha256(src);
    if (have !== want) { bad.push({ file: r.file, why: "SHA differs from the list" }); continue; }
    r.sha = have;
    const outsOk = WIDTHS.every((w) => existsSync(join(OUT, String(w), `f-${name(r.file)}.webp`)));
    if (manifest.written[r.file] === have && outsOk) same.push(r); else todo.push(r);
  }
}));
console.log(`table: ${rows.length} pictures (${originals} originals, ${rows.length - originals} renders), SHA checked in ${((Date.now() - t0) / 1000).toFixed(1)} s — ${bad.length} bad, ${todo.length} to convert, ${same.length} unchanged`);
for (const b of bad) console.error(`  BAD ${b.file}: ${b.why}`);
if (bad.length) { console.error("nothing written: the table and the SHA list disagree with the folder"); process.exit(1); }
if (CHECK) process.exit(0);

// ---- convert ----
for (const w of WIDTHS) mkdirSync(join(OUT, String(w)), { recursive: true });
const one = async (r) => {
  const t1 = Date.now();
  let buf = await sharp(join(SRC, r.file), { limitInputPixels: false }).flatten({ background: "#000" }).toColourspace("srgb").png({ compressionLevel: 0 }).toBuffer();
  buf = await sharp(buf).recomb(satMatrix(SATURATE)).linear(CONTRAST, (1 - CONTRAST) * CONTRAST_MEAN).png({ compressionLevel: 0 }).toBuffer();
  const sizes = {};
  for (const w of WIDTHS) { const out = join(OUT, String(w), `f-${name(r.file)}.webp`); await sharp(buf).resize({ width: w, kernel: "lanczos3" }).webp({ quality: QUALITY, effort: 4, smartSubsample: true }).toFile(out); sizes[w] = statSync(out).size; }
  manifest.written[r.file] = r.sha;
  console.log(`f-${name(r.file)}  pos ${r.pos.toFixed(3)}  ${WIDTHS.map((w) => `${w}:${(sizes[w] / 1024).toFixed(0)}k`).join("  ")}  ${Date.now() - t1} ms`);
};
let j = 0;
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, Math.max(1, todo.length)) }, async () => { while (j < todo.length) await one(todo[j++]); }));

// ---- map.json + manifest ----
const map = { src: "mobile_1080x1920_adaptiv", written: new Date().toISOString(), n: rows.length, originals, widths: WIDTHS, entries: rows.map((r) => [name(r.file), Number(r.pos.toFixed(5))]) };
writeFileSync(join(OUT, "map.json"), JSON.stringify(map));
manifest.updated = map.written; manifest.n = rows.length;
writeFileSync(manifestFile, JSON.stringify(manifest, null, 1));
const total = (w) => rows.reduce((n, r) => { const f = join(OUT, String(w), `f-${name(r.file)}.webp`); return n + (existsSync(f) ? statSync(f).size : 0); }, 0);
console.log(`map.json: ${rows.length} entries · set ${WIDTHS.map((w) => `${w}: ${(total(w) / 1048576).toFixed(1)} MB`).join(", ")} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);

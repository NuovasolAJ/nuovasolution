// The villa ride's asset pipeline (Redesign, 07.12.): 3D's desktop PNGs (1920 x 1080, RGBA 16 bit per channel) -> the web frames the
// stage draws, `public/media/villa/<width>/f-NNN.webp` (lib/content/villa-ride.ts VILLA_SOURCE.src). Per frame number, idempotent:
// a run writes exactly the frames it is given and touches nothing else, so 3D's re-renders (e.g. 1-41 and 142-240) replace only
// those files. Every frame: 16 -> 8 bit sRGB, the black-and-white treatment of the site (the owner's palette, the hero's picture),
// three widths, WebP. Sizes of what was written go to a JSON table for the evidence folder.
//
//   node scripts/villa-frames.mjs --all
//   node scripts/villa-frames.mjs --frames 1-41,142-240
//   node scripts/villa-frames.mjs --frames 1,2,3 --src <dir> --out public/media/villa --sizes <file.json> --quality 78 --colour
//
import sharp from "sharp";
import { mkdirSync, existsSync, statSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : def; };
const flag = (name) => args.includes(`--${name}`);

const SRC = opt("src", "C:/src/nuova-3d/deliverables/villa/renders/desktop_1920x1080");
const OUT = opt("out", "public/media/villa");
const SIZES = opt("sizes", "");
const QUALITY = Number(opt("quality", "78"));
const WIDTHS = [960, 1366, 1920];
const TOTAL = 240;
const COLOUR = flag("colour"); // default: black and white
const CONCURRENCY = Number(opt("jobs", "3"));

const parseFrames = (s) => {
  const out = new Set();
  for (const part of s.split(",")) {
    const m = part.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!m) throw new Error(`bad frame spec: ${part}`);
    const a = Number(m[1]), b = m[2] ? Number(m[2]) : a;
    for (let f = Math.min(a, b); f <= Math.max(a, b); f++) if (f >= 1 && f <= TOTAL) out.add(f);
  }
  return [...out].sort((a, b) => a - b);
};
const frames = flag("all") ? Array.from({ length: TOTAL }, (_, i) => i + 1) : parseFrames(opt("frames", ""));
if (!frames.length) { console.error("usage: --all | --frames 1-41,142-240"); process.exit(2); }

const pad = (f) => String(f).padStart(3, "0");
for (const w of WIDTHS) mkdirSync(join(OUT, String(w)), { recursive: true });

const one = async (f) => {
  const src = join(SRC, `frame-${pad(f)}.png`);
  if (!existsSync(src)) return { frame: f, error: "missing source" };
  const t0 = Date.now();
  // one decode, three encodes: 16 -> 8 bit happens in toColourspace("srgb") + the WebP encoder (8 bit); alpha dropped onto black
  // (the renders are opaque, the alpha is 100 % — flatten keeps that honest); grayscale unless --colour
  let base = sharp(src, { limitInputPixels: false }).flatten({ background: "#000" }).toColourspace("srgb");
  if (!COLOUR) base = base.grayscale();
  const buf = await base.png({ compressionLevel: 0 }).toBuffer(); // 8-bit intermediate, decoded once
  const row = { frame: f, ms: 0 };
  for (const w of WIDTHS) {
    const out = join(OUT, String(w), `f-${pad(f)}.webp`);
    await sharp(buf).resize({ width: w, height: Math.round((w * 1080) / 1920), fit: "fill", kernel: "lanczos3" }).webp({ quality: QUALITY, effort: 4, smartSubsample: true }).toFile(out);
    row[w] = statSync(out).size;
  }
  row.ms = Date.now() - t0;
  return row;
};

const run = async () => {
  const rows = [];
  let i = 0;
  const worker = async () => { while (i < frames.length) { const f = frames[i++]; const r = await one(f); rows.push(r); if (r.error) console.error(`frame ${pad(f)}: ${r.error}`); else console.log(`f-${pad(f)}  ${WIDTHS.map((w) => `${w}:${(r[w] / 1024).toFixed(0)}k`).join("  ")}  ${r.ms} ms`); } };
  const t0 = Date.now();
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, frames.length) }, worker));
  rows.sort((a, b) => a.frame - b.frame);
  const ok = rows.filter((r) => !r.error);
  const sum = (w) => ok.reduce((n, r) => n + r[w], 0);
  const report = {
    run: new Date().toISOString(), src: SRC, out: OUT, quality: QUALITY, colour: COLOUR, widths: WIDTHS, framesRequested: frames.length, framesWritten: ok.length,
    errors: rows.filter((r) => r.error), totalBytes: Object.fromEntries(WIDTHS.map((w) => [w, sum(w)])),
    meanBytes: Object.fromEntries(WIDTHS.map((w) => [w, Math.round(sum(w) / Math.max(1, ok.length))])),
    minMaxBytes: Object.fromEntries(WIDTHS.map((w) => [w, [Math.min(...ok.map((r) => r[w])), Math.max(...ok.map((r) => r[w]))]])),
    seconds: Math.round((Date.now() - t0) / 100) / 10, frames: rows,
  };
  console.log(`\n${ok.length}/${frames.length} frames in ${report.seconds} s — total ${WIDTHS.map((w) => `${w}: ${(sum(w) / 1048576).toFixed(1)} MB`).join(", ")}`);
  if (SIZES) {
    // merge into an existing table so partial re-runs keep the other frames' rows
    let prev = {};
    if (existsSync(SIZES)) { try { prev = JSON.parse(readFileSync(SIZES, "utf8")); } catch { prev = {}; } }
    const byFrame = new Map((prev.frames || []).map((r) => [r.frame, r]));
    for (const r of rows) byFrame.set(r.frame, r);
    const all = [...byFrame.values()].sort((a, b) => a.frame - b.frame);
    writeFileSync(SIZES, JSON.stringify({ ...report, frames: all, framesInTable: all.length, lastRun: { frames: frames.length, seconds: report.seconds } }, null, 1), "utf8");
    console.log(`sizes -> ${SIZES} (${all.length} frames in the table)`);
  }
};
run().catch((e) => { console.error(e); process.exit(1); });

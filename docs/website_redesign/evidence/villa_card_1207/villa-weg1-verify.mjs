// Redesign 08.12. — does the pipeline's Weg-1 port reproduce 3D's probe? Compares two 1920 web frames pixel by pixel (both WebP q78):
// A = raw frame through the pipeline WITH saturate 1.3 / contrast 1.05; B = 3D's probe PNG through the pipeline PLAIN.
// usage: node villa-weg1-verify.mjs <a.webp> <b.webp>
import sharp from "sharp";
const [a, b] = process.argv.slice(2);
const A = await sharp(a).raw().toBuffer({ resolveWithObject: true });
const B = await sharp(b).raw().toBuffer({ resolveWithObject: true });
if (A.info.width !== B.info.width || A.info.height !== B.info.height) throw new Error("size differs");
const n = A.info.width * A.info.height, ch = A.info.channels;
const sum = [0, 0, 0], signed = [0, 0, 0]; let over4 = 0, max = 0;
for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) {
  const d = A.data[i * ch + c] - B.data[i * ch + c];
  const ad = Math.abs(d); sum[c] += ad; signed[c] += d; if (ad > max) max = ad; if (ad > 4) over4++;
}
console.log(`pixels ${n}; mean |diff| R/G/B = ${sum.map((s) => (s / n).toFixed(2)).join("/")}; mean signed = ${signed.map((s) => (s / n).toFixed(2)).join("/")}; max ${max}; samples over 4 levels: ${(100 * over4 / (n * 3)).toFixed(2)} %`);

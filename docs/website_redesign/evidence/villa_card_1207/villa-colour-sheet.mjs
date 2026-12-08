// Redesign 07.12. — "Website in Farbe: Rohbild gegen +30 %": one sheet per frame, the web frames (pipeline --colour, 1366 width) stacked with
// labels and measured values (RGB mean, mean HSV saturation). usage: node villa-colour-sheet.mjs <frame> <out.png> <label=path.webp> [<label=path.webp> ...]
import sharp from "sharp";
const [frame, out, ...pairs] = process.argv.slice(2);
const W = 1366, H = 768, L = 34;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const label = (t) => Buffer.from(`<svg width="${W}" height="${L}"><rect width="${W}" height="${L}" fill="#0e0e0f" opacity="0.8"/><text x="12" y="23" font-family="Segoe UI, Arial" font-size="16" fill="#fff">${esc(t)}</text></svg>`);
const measure = async (src) => {
  const { data, info } = await sharp(src).resize(342).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let r = 0, g = 0, b = 0, sat = 0, n = info.width * info.height;
  for (let i = 0; i < data.length; i += 3) {
    const R = data[i], G = data[i + 1], B = data[i + 2];
    r += R; g += G; b += B;
    const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    sat += mx ? (mx - mn) / mx : 0;
  }
  return `RGB-Mittel ${Math.round(r / n)}/${Math.round(g / n)}/${Math.round(b / n)} · Sättigung ${(sat / n).toFixed(2)}`;
};
const panels = [];
for (const p of pairs) {
  const i = p.indexOf("=");
  const name = p.slice(0, i), src = p.slice(i + 1);
  const img = await sharp(src).resize(W, H, { fit: "cover" }).toBuffer();
  panels.push(await sharp(img).composite([{ input: label(`Bild ${frame} · ${name} · ${await measure(src)}`), top: 0, left: 0 }]).png().toBuffer());
}
await sharp({ create: { width: W, height: H * panels.length + 8 * (panels.length - 1), channels: 3, background: "#fff" } })
  .composite(panels.map((input, k) => ({ input, top: k * (H + 8), left: 0 })))
  .png().toFile(out);
console.log("wrote", out, panels.length, "panels");

// Redesign 07.12. — colour cause check for the owner: raw 3D render | today's web frame (pipeline, grayscale) | pipeline in colour | screenshot today.
// usage: node villa-colour-compare.mjs <frame> <colourDir> <out.png> [screenshot.png]   (run from a worktree with node_modules: sharp)
import sharp from "sharp";
import { existsSync } from "node:fs";
const [frame, colourDir, out, shot] = process.argv.slice(2);
const pad = String(frame).padStart(3, "0");
const RAW = `C:/src/nuova-3d/deliverables/villa/renders/desktop_1920x1080/frame-${pad}.png`;
const GREY = `public/media/villa/1366/f-${pad}.webp`;
const COL = `${colourDir}/1366/f-${pad}.webp`;
const W = 683, H = 384; // half of 1366×768, four panels in a 2×2 grid
const label = (t) => Buffer.from(`<svg width="${W}" height="30"><rect width="${W}" height="30" fill="#0e0e0f" opacity="0.78"/><text x="10" y="21" font-family="Segoe UI, Arial" font-size="15" fill="#fff">${t}</text></svg>`);
const panel = async (src, text) => {
  const img = sharp(src).resize(W, H, { fit: "cover" });
  const buf = await img.toBuffer();
  return sharp(buf).composite([{ input: label(text), top: 0, left: 0 }]).png().toBuffer();
};
const stats = async (src) => { const s = await sharp(src).stats(); const ch = s.channels.map((c) => Math.round(c.mean)); return `RGB-Mittel ${ch.slice(0, 3).join("/")}`; };
const panels = [
  await panel(RAW, `1 Rohbild 3D frame-${pad}.png (16 bit PNG) · ${await stats(RAW)}`),
  await panel(GREY, `2 heutiger Web-Frame (Pipeline: grayscale, WebP q78) · ${await stats(GREY)}`),
  await panel(COL, `3 Pipeline mit --colour (gleicher Frame) · ${await stats(COL)}`),
];
if (shot && existsSync(shot)) panels.push(await panel(shot, `4 Screenshot heute an dieser Stelle (Canvas + Schleier .villa-veil) · ${await stats(shot)}`));
else panels.push(await sharp({ create: { width: W, height: H, channels: 3, background: "#ddd" } }).png().toBuffer());
await sharp({ create: { width: W * 2, height: H * 2, channels: 3, background: "#fff" } })
  .composite([{ input: panels[0], top: 0, left: 0 }, { input: panels[1], top: 0, left: W }, { input: panels[2], top: H, left: 0 }, { input: panels[3], top: H, left: W }])
  .png().toFile(out);
console.log("wrote", out);

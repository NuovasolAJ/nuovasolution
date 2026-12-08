// Redesign 08.12. — put 2–3 stills side by side (native size, 12 px gap, white ground) for the owner. usage: node pair-sheet.mjs <out.png> <a.png> <b.png> [<c.png>]
import sharp from "sharp";
const [out, ...srcs] = process.argv.slice(2);
const metas = await Promise.all(srcs.map((s) => sharp(s).metadata()));
const gap = 12;
const W = metas.reduce((n, m) => n + m.width, 0) + gap * (metas.length - 1);
const H = Math.max(...metas.map((m) => m.height));
let left = 0;
const comps = [];
for (let i = 0; i < srcs.length; i++) { comps.push({ input: srcs[i], top: 0, left }); left += metas[i].width + gap; }
await sharp({ create: { width: W, height: H, channels: 3, background: "#fff" } }).composite(comps).png().toFile(out);
console.log("wrote", out, `${W}x${H}`);

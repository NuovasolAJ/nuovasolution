// Redesign 07.12. — short video "Website in Farbe: Rohbild gegen +30 %" for the owner: per frame, the raw colour web frame, then the +30 % one
// (and Weg 2 when present), each ~2.4 s with a label, 1366×768. usage: node villa-colour-video.mjs <outDir> <setsJson>
// setsJson = [{ frame: "001", stop: "Eingang", items: [{ label, path }, ...] }, ...] with absolute file paths to the 1366 webp frames.
import { chromium } from "playwright";
import { mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [outDir, setsJson] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const sets = JSON.parse(readFileSync(setsJson, "utf8"));
const toUrl = (p) => "file:///" + p.replace(/\\/g, "/");
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;background:#000;width:1366px;height:768px;overflow:hidden}
img{position:absolute;inset:0;width:1366px;height:768px;object-fit:cover;opacity:0;transition:opacity 420ms ease}
img.on{opacity:1}
.cap{position:absolute;left:0;right:0;top:0;padding:10px 16px;background:rgba(14,14,15,.8);color:#fff;font:17px 'Segoe UI',Arial}
</style></head><body><div id="s"></div><div class="cap" id="c"></div></body></html>`;
const tmp = join(outDir, "_colour-video.html");
writeFileSync(tmp, html, "utf8");
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, recordVideo: { dir: outDir, size: { width: 1366, height: 768 } } });
const page = await ctx.newPage();
await page.goto(toUrl(tmp));
// preload all images
await page.evaluate(async (sets) => {
  const s = document.getElementById("s");
  for (const set of sets) for (const it of set.items) { const img = document.createElement("img"); img.src = it.url; img.dataset.key = set.frame + "|" + it.label; s.appendChild(img); await img.decode().catch(() => {}); }
}, sets.map((s) => ({ ...s, items: s.items.map((i) => ({ ...i, url: toUrl(i.path) })) })));
await page.waitForTimeout(600);
for (const set of sets) {
  for (const it of set.items) {
    await page.evaluate(({ key, cap }) => { document.querySelectorAll("img").forEach((i) => i.classList.toggle("on", i.dataset.key === key)); document.getElementById("c").textContent = cap; }, { key: set.frame + "|" + it.label, cap: `Bild ${set.frame} · ${set.stop} · ${it.label}` });
    await page.waitForTimeout(2400);
  }
}
await page.waitForTimeout(400);
const video = page.video();
await ctx.close();
const p = await video.path();
const final = join(outDir, "website-in-farbe-rohbild-gegen-plus30-1366.webm");
renameSync(p, final);
await browser.close();
console.log("wrote", final);

// Renders the villa card mockups (variants A/B/C, stops, desktop + phone) to PNG and builds one contact sheet per variant.
// Usage: node villa-render.mjs <mockHtmlAbsPath> <stillsAbsDir> <outDir>
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const [html, stills, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const base = pathToFileURL(html).href, stillsUrl = pathToFileURL(stills).href;
const shots = [];
const shot = async (v, stop, dev, t) => {
  const [w, h] = dev === "phone" ? [390, 844] : [1366, 768];
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto(`${base}?v=${v}&stop=${stop}&dev=${dev}${t ? `&t=${t}` : ""}&stills=${encodeURIComponent(stillsUrl)}`);
  await p.waitForFunction(() => { const i = document.getElementById("frame"); return i.complete && i.naturalWidth > 0; });
  await p.waitForTimeout(150);
  const file = `${out}/villa-${v}-${dev}-halt${stop}${t ? "-" + t : ""}.png`;
  await p.screenshot({ path: file });
  await ctx.close();
  shots.push({ v, stop, dev, t, file });
  console.log("shot", file);
};
for (const v of ["A", "B", "C"]) {
  await shot(v, 0, "desktop");
  await shot(v, 1, "desktop", "enter");
  for (const s of [1, 2, 3, 4, 5]) await shot(v, s, "desktop");
  for (const s of [1, 4]) await shot(v, s, "phone");
}
// contact sheet per variant: 7 desktop frames in a 2-column grid, the two phone frames in a third column
const NAMES = ["Eingang (hero, unverändert)", "Halle · Karte 1 Posteingang", "Schlafzimmer · Karte 2 Aufgaben", "Balkon · Karte 3 Teamrollen", "Pool · Karte 4 Objektvorschlag", "Vogelperspektive · Schlussblock"];
const TITLE = { A: "Variante A · Stapel rechts: jede Karte kommt an ihrem Halt dazu, die vorigen bleiben als Stapel dahinter", B: "Variante B · Eine Karte, ruhige Zone unten links: an jedem Halt genau eine, verschwindet, wenn die Kamera weiterfährt", C: "Variante C · Kapitelleiste links: die vier Köpfe stehen von der Halle bis zum Pool, der aktuelle ist offen" };
for (const v of ["A", "B", "C"]) {
  const d = shots.filter((s) => s.v === v && s.dev === "desktop"), ph = shots.filter((s) => s.v === v && s.dev === "phone");
  const cell = (s) => `<figure><img src="${pathToFileURL(s.file).href}"><figcaption>${s.t === "enter" ? "Halle · Einblendung, Mitte der 7 Standframes" : NAMES[s.stop]}</figcaption></figure>`;
  const page = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:24px;background:#f4f4f6;font:13px Inter,system-ui,sans-serif;color:#0e0e0f;width:2200px}h1{font-size:20px;margin:0 0 16px;font-weight:600}.g{display:grid;grid-template-columns:683px 683px 390px;gap:16px;align-items:start}figure{margin:0}img{display:block;width:100%;border-radius:8px;box-shadow:0 0 0 1px #dedee2}figcaption{margin-top:6px;color:#45454a}.ph{display:grid;gap:16px}</style><h1>${TITLE[v]}</h1><div class="g"><div class="ph" style="display:grid;grid-template-columns:1fr 1fr;grid-column:1/3;gap:16px">${d.map(cell).join("")}</div><div class="ph">${ph.map((s) => `<figure><img src="${pathToFileURL(s.file).href}"><figcaption>Telefon 390 · ${NAMES[s.stop]}</figcaption></figure>`).join("")}</div></div>`;
  const f = `${out}/sheet-${v}.html`; writeFileSync(f, page);
  const ctx = await b.newContext({ viewport: { width: 2248, height: 1200 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); await p.goto(pathToFileURL(f).href); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/villa-${v}-kontaktbogen.png`, fullPage: true }); await ctx.close();
  console.log("sheet", v);
}
await b.close();

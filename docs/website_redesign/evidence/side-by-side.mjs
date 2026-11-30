// The owner's request of 30.11.: K1 and K2 side by side with the same headline and the same button. Takes the four hero shots per
// candidate (made by hero-mock.mjs on the same deployment) and lays out one sheet per locale: desktop pair on top, phone pair below,
// each labelled with the candidate's key, Pexels id and photographer. Usage: node side-by-side.mjs <dir> <deployment label>
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const [dir, dpl] = process.argv.slice(2);
const C = [["K1-34688219", "K1 · Pexels 34688219 · Moussa Idrissi"], ["K2-20200279", "K2 · Pexels 20200279 · Ahmet Çötür"]];
const b = await chromium.launch();
for (const locale of ["es", "en"]) {
  const img = (k, v) => "data:image/png;base64," + readFileSync(`${dir}/hero-${k}-${v}-${locale}.png`).toString("base64");
  const p = await b.newPage({ viewport: { width: 2780, height: 1800 } });
  await p.setContent(`<style>body{margin:0;background:#f4f4f6;font:600 22px system-ui;color:#0e0e0f}.wrap{padding:28px;display:grid;gap:20px}.row{display:grid;grid-template-columns:1fr 1fr;gap:20px}.ph{display:flex;justify-content:center;gap:20px}.cell{display:grid;gap:10px;justify-items:center}.cell img{display:block;box-shadow:0 2px 14px rgba(0,0,0,.18)}.d img{width:1366px}.m img{width:390px}small{font:400 16px system-ui;color:#45454a}</style>
  <div class="wrap"><div>Hero K1 / K2 — ${locale.toUpperCase()} — same headline, same button · ${dpl}<br><small>Montage: the photo is swapped in the probe browser only; the page's code is unchanged (photo C stays in use until the owner chooses).</small></div>
  <div class="row">${C.map(([k, t]) => `<div class="cell d"><div>${t} · 1366 × 768</div><img src="${img(k, "d1366")}"></div>`).join("")}</div>
  <div class="ph">${C.map(([k, t]) => `<div class="cell m"><div>${t.split(" · ")[0]} · 390 × 844</div><img src="${img(k, "m390")}"></div>`).join("")}</div></div>`);
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${dir}/K1-K2-side-by-side-${locale}.png`, fullPage: true });
  await p.close();
}
await b.close();
console.log("done");

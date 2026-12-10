// 10.12.: desktop stills of the re-rendered range 142-219 on the villa page at 1366x768 (ES): the passage room -> balcony (frames ~150,
// ~158), the balcony hold (162-168), the pool hold (182-188), the pan up (~210, ~219) and the bird hold; plus a check that the
// desktop still requests the desktop set only (no /media/villa-m/ at 1366). usage: node nachrender-stills-1210.mjs <base> <outDir> <tag>
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, outDir, tag] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
// the stage shows a stop's LAST held frame while a section is read and moves from it to the next stop's FIRST held frame, so the
// frames inside a hold (163-167, 183-187, 221-239) are never drawn — the stills are the passage (150, 157), the holds (168, 188,
// 240 = the last held frames) and the pan (210, 218)
const WANT = [150, 157, 168, 188, 210, 218, 240];
const lines = [];
const say = (s) => { lines.push(s); console.log(s); };
const b = await chromium.launch();
for (const locale of ["es"]) {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const urls = new Set();
  p.on("request", (r) => { const u = r.url(); if (u.includes("/media/villa")) urls.add(u.replace(base, "")); });
  await p.goto(`${base}/${locale}/villa`, { waitUntil: "networkidle", timeout: 90000 }); await p.waitForTimeout(1500);
  const st = () => p.evaluate(() => { const v = document.querySelector(".villa"); return { stop: v?.getAttribute("data-villa-stop"), frame: Number(v?.getAttribute("data-villa-frame")), draw: v?.getAttribute("data-villa-draw") }; });
  const maxYNow = () => p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const got = new Map();
  for (let y = 0; y <= (await maxYNow()) + 40 && got.size < WANT.length; y += 20) {
    await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(16);
    const s = await st();
    for (const f of WANT) if (!got.has(f) && Math.abs(s.frame - f) <= 1) { await p.waitForTimeout(600); const s2 = await st(); got.set(f, { y, ...s2 }); await p.screenshot({ path: join(outDir, `${tag}-f${String(s2.frame).padStart(3, "0")}-${s2.stop}-${locale}-1366.png`) }); }
  }
  for (const f of WANT) say(`[${locale} 1366] frame ${f}: ${got.has(f) ? JSON.stringify(got.get(f)) : "NOT REACHED"}`);
  const mobile = [...urls].filter((u) => u.includes("/media/villa-m/"));
  say(`[${locale} 1366] frames requested ${urls.size}, portrait requests: ${mobile.length} (expect 0)`);
  await ctx.close();
}
await b.close();
writeFileSync(join(outDir, `${tag}-messung.txt`), lines.join("\n") + "\n", "utf8");

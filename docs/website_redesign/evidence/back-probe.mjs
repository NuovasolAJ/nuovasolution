// RV6 (27.11.): after a detail button and the Back key — does the VIEW go back with the address? scroll position, the opened area, the demo's channel
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3180"; const runs = Number(process.argv[3] ?? 3);
const b = await chromium.launch(); const out = [];
for (const locale of ["en", "es"]) for (const key of ["captar", "reactivar"]) for (let i = 0; i < runs; i++) {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }); const p = await ctx.newPage();
  await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForTimeout(2000);
  await p.evaluate((key) => { const a = document.querySelector(`[data-task-action='${key}']`); a.scrollIntoView({ block: "center" }); a.focus(); }, key);
  await p.waitForTimeout(300);
  const y0 = await p.evaluate(() => Math.round(scrollY));
  await p.keyboard.press("Enter"); await p.waitForTimeout(1200);
  const st = () => p.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash, focus: document.activeElement.tagName + ":" + (document.activeElement.textContent || "").trim().slice(0, 12), focusInView: (() => { const r = document.activeElement.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })(), chapter: document.querySelector("#functions").getAttribute("data-chapter-open"), demo: document.querySelector("#demo").getAttribute("data-demo-channel") }));
  const after = await st();
  await p.goBack(); await p.waitForTimeout(900);
  const back = await st();
  out.push({ locale, key, y0, after, back, scrollRestored: Math.abs(back.y - y0) < 40 });
  await ctx.close();
}
await b.close();
for (const r of out) console.log(r.locale, r.key, "y0", r.y0, "| after", JSON.stringify(r.after), "| back", JSON.stringify(r.back), "restored", r.scrollRestored);

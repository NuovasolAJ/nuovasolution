// trace what happens around Back for one card: popstate, focus moves, scroll positions over time, page reload (navigation type)
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3180"; const locale = process.argv[3] ?? "es"; const key = process.argv[4] ?? "captar"; const runs = Number(process.argv[5] ?? 3); const cpu = Number(process.argv[6] ?? 1);
const b = await chromium.launch();
for (let i = 0; i < runs; i++) {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }); const p = await ctx.newPage();
  if (cpu > 1) { const s = await ctx.newCDPSession(p); await s.send("Emulation.setCPUThrottlingRate", { rate: cpu }); }
  p.on("load", () => console.log(`  run${i + 1}: LOAD event (a navigation reloaded the page)`));
  await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForTimeout(2000);
  await p.evaluate(() => { window.__log = []; const t0 = performance.now(); const L = (m) => window.__log.push(`${Math.round(performance.now() - t0)}ms ${m}`); window.addEventListener("popstate", () => L(`popstate y=${Math.round(scrollY)} hash=${location.hash}`)); window.addEventListener("focusin", (e) => L(`focusin ${e.target.tagName}:${(e.target.textContent || "").trim().slice(0, 12)}`)); window.addEventListener("focusout", (e) => L(`focusout ${e.target.tagName}:${(e.target.textContent || "").trim().slice(0, 12)} → ${e.relatedTarget ? e.relatedTarget.tagName : "null"}`)); let last = -1; window.addEventListener("scroll", () => { const y = Math.round(scrollY); if (y !== last) { last = y; L(`scroll y=${y}`); } }, { passive: true }); });
  await p.evaluate((key) => { const a = document.querySelector(`[data-task-action='${key}']`); a.scrollIntoView({ block: "center" }); a.focus(); }, key);
  await p.waitForTimeout(300); await p.keyboard.press("Enter"); await p.waitForTimeout(cpu > 1 ? 2000 : 1200);
  await p.evaluate(() => window.__log.push("--- goBack ---"));
  await p.goBack(); await p.waitForTimeout(cpu > 1 ? 2500 : 1500);
  const log = await p.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); return { log: window.__log.slice(-40), final: `${a.tagName}:${(a.textContent || "").trim().slice(0, 14)} inView=${r.top >= 0 && r.bottom <= innerHeight} y=${Math.round(scrollY)} demo=${document.querySelector("#demo").getAttribute("data-demo-channel")}` }; }).catch((e) => ({ log: ["(page context lost: " + e.message.slice(0, 60) + ")"], final: "?" }));
  console.log(`run${i + 1} ${locale} ${key} cpu${cpu} → ${log.final}`); for (const l of log.log) console.log("   " + l);
  await ctx.close();
}
await b.close();

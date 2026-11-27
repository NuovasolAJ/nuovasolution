// RV6 (27.11.): Back after a detail button — focus on the originating link and in view; repeated, optionally under CPU throttling (CDP),
// plus the sequence card 2 → card 3 → Back (the latest activation must win) and a second Back (plain restoration, no focus move)
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3180"; const runs = Number(process.argv[3] ?? 3); const cpu = Number(process.argv[4] ?? 1);
const b = await chromium.launch(); const out = []; let fails = 0;
const state = (p) => p.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); return { y: Math.round(scrollY), hash: location.hash, focus: a.tagName + ":" + (a.textContent || "").trim().slice(0, 14), inView: r.top >= 0 && r.bottom <= innerHeight && r.height > 0, chapter: document.querySelector("#functions").getAttribute("data-chapter-open"), demo: document.querySelector("#demo").getAttribute("data-demo-channel") }; });
const press = async (p, key) => { await p.evaluate((key) => { const a = document.querySelector(`[data-task-action='${key}']`); a.scrollIntoView({ block: "center" }); a.focus(); }, key); await p.waitForTimeout(250); await p.keyboard.press("Enter"); await p.waitForTimeout(cpu > 1 ? 2000 : 1200); };
for (const locale of ["en", "es"]) {
  for (const key of ["captar", "reactivar"]) for (let i = 0; i < runs; i++) {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }); const p = await ctx.newPage();
    if (cpu > 1) { const s = await ctx.newCDPSession(p); await s.send("Emulation.setCPUThrottlingRate", { rate: cpu }); }
    await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForFunction(() => document.readyState === "complete" && !!window.__next_f); await p.waitForTimeout(cpu > 1 ? 4000 : 2000);
    await press(p, key);
    await p.goBack(); await p.waitForTimeout(cpu > 1 ? 2500 : 1200);
    const back = await state(p); const ok = back.focus.startsWith("A:") && back.inView; if (!ok) fails++;
    out.push(`${locale} ${key} run${i + 1} cpu${cpu}: back focus ${back.focus} inView ${back.inView} y ${back.y} hash "${back.hash}" chapter ${back.chapter} demo ${back.demo} ${ok ? "OK" : "FAIL"}`);
    await ctx.close();
  }
  // the sequence: card 2, then card 3, then Back → focus on card 3's link; second Back → no focus move, hash empty
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }); const p = await ctx.newPage();
  if (cpu > 1) { const s = await ctx.newCDPSession(p); await s.send("Emulation.setCPUThrottlingRate", { rate: cpu }); }
  await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForFunction(() => document.readyState === "complete" && !!window.__next_f); await p.waitForTimeout(cpu > 1 ? 4000 : 2000);
  await press(p, "captar"); await press(p, "reactivar");
  await p.goBack(); await p.waitForTimeout(cpu > 1 ? 2500 : 1200); const b1 = await state(p);
  await p.goBack(); await p.waitForTimeout(cpu > 1 ? 2500 : 1200); const b2 = await state(p);
  const ok = b1.focus.startsWith("A:See how it s") || b1.focus.startsWith("A:Ver cómo pro"); if (!ok) fails++;
  out.push(`${locale} sequence cpu${cpu}: first Back focus ${b1.focus} inView ${b1.inView} hash "${b1.hash}" ${ok ? "OK" : "FAIL"} | second Back focus ${b2.focus} hash "${b2.hash}" chapter ${b2.chapter} demo ${b2.demo}`);
  await ctx.close();
}
await b.close(); for (const l of out) console.log(l); console.log("fails", fails);

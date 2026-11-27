// RV6 (27.11.), the owner's line: Back after a detail button — the focus on the ORIGINATING link (identity, not any anchor) and in view;
// desktop and phone windows; repeated; optional CPU throttling (CDP); the sequence card 2 → card 3 → Back (latest wins); and Back-then-scroll:
// the visitor flicks right after Back, and the page must NOT be pulled back to the card by the settle correction
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3179"; const runs = Number(process.argv[3] ?? 3); const cpu = Number(process.argv[4] ?? 1);
const WINDOWS = [[1366, 768, false], [390, 844, true]];
const b = await chromium.launch(); const out = []; let fails = 0, checks = 0;
const label = (key, locale) => ({ captar: { en: "See how a new client comes in", es: "Ver cómo llega un cliente nuevo" }, reactivar: { en: "See how it suggests properties", es: "Ver cómo propone inmuebles" } })[key][locale];
const state = (p) => p.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); return { y: Math.round(scrollY), hash: location.hash, focusText: (a.textContent || "").trim(), tag: a.tagName, inView: r.top >= 0 && r.bottom <= innerHeight && r.height > 0, chapter: document.querySelector("#functions").getAttribute("data-chapter-open"), demo: document.querySelector("#demo").getAttribute("data-demo-channel") }; });
const open = async (ctx, p, locale) => { if (cpu > 1) { const s = await ctx.newCDPSession(p); await s.send("Emulation.setCPUThrottlingRate", { rate: cpu }); } await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForFunction(() => document.readyState === "complete" && !!window.__next_f); await p.waitForTimeout(cpu > 1 ? 4000 : 2000); await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove())); };
const press = async (p, key) => { await p.evaluate((key) => { const a = document.querySelector(`[data-task-action='${key}']`); a.scrollIntoView({ block: "center" }); a.focus(); }, key); await p.waitForTimeout(250); await p.keyboard.press("Enter"); await p.waitForTimeout(cpu > 1 ? 2000 : 1200); };
const settle = cpu > 1 ? 2500 : 1500;
for (const [w, h, mobile] of WINDOWS) for (const locale of ["en", "es"]) {
  const vp = `${w}x${h}`;
  for (const key of ["captar", "reactivar"]) for (let i = 0; i < runs; i++) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile }); const p = await ctx.newPage(); await open(ctx, p, locale);
    await press(p, key); await p.goBack(); await p.waitForTimeout(settle);
    const s = await state(p); const ok = s.tag === "A" && s.focusText === label(key, locale) && s.inView; checks++; if (!ok) fails++;
    out.push(`${vp} ${locale} ${key} run${i + 1} cpu${cpu}: focus ${s.tag}:"${s.focusText.slice(0, 22)}" inView ${s.inView} y ${s.y} hash "${s.hash}" ${ok ? "OK" : "FAIL"}`);
    await ctx.close();
  }
  // Back, then the visitor scrolls at once: the page must stay where the visitor put it (no pull-back within the correction's 1.5 s)
  for (const key of ["captar", "reactivar"]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile }); const p = await ctx.newPage(); await open(ctx, p, locale);
    await press(p, key); await p.goBack(); await p.waitForTimeout(120);
    if (mobile) { await p.touchscreen.tap(w / 2, h * 0.7); await p.mouse.wheel(0, 700); } else { await p.mouse.move(w / 2, h / 2); await p.mouse.wheel(0, 700); }
    await p.waitForTimeout(250); const yAfterFlick = await p.evaluate(() => Math.round(scrollY));
    await p.waitForTimeout(1800); const yLater = await p.evaluate(() => Math.round(scrollY)); const s = await state(p);
    const ok = Math.abs(yLater - yAfterFlick) <= 4; checks++; if (!ok) fails++;
    out.push(`${vp} ${locale} ${key} back-then-scroll cpu${cpu}: y after flick ${yAfterFlick}, 1.8 s later ${yLater} (${ok ? "stayed" : "PULLED BACK"}) focus ${s.tag}:"${s.focusText.slice(0, 22)}" ${ok ? "OK" : "FAIL"}`);
    await ctx.close();
  }
  // the sequence: card 2, then card 3, then Back → card 3's link; second Back → plain restoration
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile }); const p = await ctx.newPage(); await open(ctx, p, locale);
  await press(p, "captar"); await press(p, "reactivar"); await p.goBack(); await p.waitForTimeout(settle); const b1 = await state(p);
  await p.goBack(); await p.waitForTimeout(settle); const b2 = await state(p);
  const ok = b1.tag === "A" && b1.focusText === label("reactivar", locale) && b1.inView; checks++; if (!ok) fails++;
  out.push(`${vp} ${locale} sequence cpu${cpu}: first Back focus ${b1.tag}:"${b1.focusText.slice(0, 22)}" inView ${b1.inView} hash "${b1.hash}" ${ok ? "OK" : "FAIL"} | second Back focus ${b2.tag}:"${b2.focusText.slice(0, 22)}" hash "${b2.hash}" chapter ${b2.chapter} demo ${b2.demo}`);
  await ctx.close();
}
await b.close(); for (const l of out) console.log(l); console.log(`checks ${checks} fails ${fails}`);

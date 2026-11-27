// The owner's closing rule (27.11.) and RV6's yardstick REVIEWER_MASSSTAB_ZURUECKFOKUS_v1.md (ca0e66c, B-2 amended to 1 px slack per side), built
// against B-1 … B-5 before the one run, with RV6's four tightenings (identity by element, |travel| ≤ 8 px, a real touch swipe on the phone windows,
// five runs per cell):
//  B-1 after Back the focused element IS the originating link (document.activeElement === the link), B-2 its whole rectangle inside the viewport
//  (≤ 1 px slack per side), read after rest (no scroll event for 300 ms, give up 3 s); B-3 Back then the visitor's own scroll at ~100 ms and at
//  600 ms (a touch swipe on the phone windows, a wheel on the desktop): no unforced travel |Δy| > 8 px over the next 2 s; B-4 Back then Tab at once:
//  the focus stays where the visitor put it and is not the originating link; B-5 the view's state stays (demo on webform / area grow).
//  Windows 360×640, 390×844 (isMobile, touch), 1366×768; es/en; both cards; CPU normal or throttled (CDP); page errors count as fails.
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3179"; const runs = Number(process.argv[3] ?? 5); const cpu = Number(process.argv[4] ?? 1);
const WINDOWS = [[360, 640, true], [390, 844, true], [1366, 768, false]];
const b = await chromium.launch(); const out = []; let fails = 0, checks = 0;
const rest = async (p) => { await p.evaluate(() => new Promise((res) => { let t = setTimeout(res, 300); const on = () => { clearTimeout(t); t = setTimeout(res, 300); }; addEventListener("scroll", on, { passive: true }); setTimeout(res, 3000); })); };
const state = (p, key) => p.evaluate((key) => { const a = document.activeElement; const link = document.querySelector(`[data-task-action='${key}']`); const r = a.getBoundingClientRect(); return { y: Math.round(scrollY), hash: location.hash, focusText: (a.textContent || "").trim(), tag: a.tagName, isLink: a === link, whole: r.height > 0 && r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1, chapter: document.querySelector("#functions").getAttribute("data-chapter-open"), demo: document.querySelector("#demo").getAttribute("data-demo-channel") }; }, key);
const open = async (ctx, p, locale) => { if (cpu > 1) { const s = await ctx.newCDPSession(p); await s.send("Emulation.setCPUThrottlingRate", { rate: cpu }); } p.on("pageerror", (e) => { out.push(`CONSOLE ERROR ${e.message.slice(0, 80)}`); fails++; }); await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForFunction(() => document.readyState === "complete" && !!window.__next_f); await p.waitForTimeout(cpu > 1 ? 4000 : 2000); await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove())); };
const press = async (p, key) => { await p.evaluate((key) => { const a = document.querySelector(`[data-task-action='${key}']`); a.scrollIntoView({ block: "center" }); a.focus(); }, key); await p.waitForTimeout(250); await p.keyboard.press("Enter"); await p.waitForTimeout(cpu > 1 ? 2000 : 1200); };
const ctxOf = (w, h, mobile) => b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
const row = (ok, line) => { checks++; if (!ok) fails++; out.push(`${line} ${ok ? "OK" : "FAIL"}`); };
// the visitor's own scroll: a real touch swipe upward (finger moves up, the page scrolls down) on the phone windows, a wheel on the desktop
const visitorScroll = async (p, w, h, mobile) => {
  if (!mobile) { await p.mouse.move(w / 2, h / 2); await p.mouse.wheel(0, 700); return; }
  const s = await p.context().newCDPSession(p); const x = w / 2; let y = h * 0.8;
  await s.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 0; i < 12; i++) { y -= 40; await s.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] }); await p.waitForTimeout(16); }
  await s.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await s.detach();
};
for (const [w, h, mobile] of WINDOWS) for (const locale of ["en", "es"]) {
  const vp = `${w}x${h}`;
  // B-1, B-2, B-5 per run
  for (const key of ["captar", "reactivar"]) for (let i = 0; i < runs; i++) {
    const ctx = await ctxOf(w, h, mobile); const p = await ctx.newPage(); await open(ctx, p, locale);
    await press(p, key); const before = await state(p, key); await p.goBack(); await rest(p); const s = await state(p, key);
    const b1 = s.isLink; const b2 = b1 && s.whole; const b5 = key === "captar" ? s.demo === "webform" && before.demo === "webform" : s.chapter === "grow" && before.chapter === "grow";
    row(b1 && b2 && b5, `${vp} ${locale} ${key} run${i + 1} cpu${cpu}: B-1 ${b1} B-2 ${b2} B-5 ${b5} (focus ${s.tag}:"${s.focusText.slice(0, 22)}" y ${s.y} hash "${s.hash}")`);
    await ctx.close();
  }
  // B-3 Back, then the visitor's own scroll at ~100 ms and at 600 ms: no unforced travel > 8 px afterwards, either way
  for (const key of ["captar", "reactivar"]) for (const delay of [100, 600]) {
    const ctx = await ctxOf(w, h, mobile); const p = await ctx.newPage(); await open(ctx, p, locale);
    await press(p, key); await p.goBack(); await p.waitForTimeout(delay);
    await visitorScroll(p, w, h, mobile); await p.waitForTimeout(400);
    const y1 = await p.evaluate(() => Math.round(scrollY)); await p.waitForTimeout(2000); const y2 = await p.evaluate(() => Math.round(scrollY));
    row(Math.abs(y1 - y2) <= 8, `${vp} ${locale} ${key} back-then-${mobile ? "swipe" : "wheel"}@${delay}ms cpu${cpu}: B-3 y after the visitor's scroll ${y1}, 2 s later ${y2}, unforced travel ${y2 - y1} px`);
    await ctx.close();
  }
  // B-4 Back, then Tab at once: the focus stays where the visitor put it, and that is not the originating link
  for (const key of ["captar", "reactivar"]) {
    const ctx = await ctxOf(w, h, mobile); const p = await ctx.newPage(); await open(ctx, p, locale);
    await press(p, key); await p.goBack(); await p.waitForTimeout(60); await p.keyboard.press("Tab"); await p.waitForTimeout(150);
    const f1 = await state(p, key); await p.waitForTimeout(2000); const f2 = await state(p, key);
    row(f1.tag === f2.tag && f1.focusText === f2.focusText && !f2.isLink, `${vp} ${locale} ${key} back-then-Tab cpu${cpu}: B-4 focus after Tab ${f1.tag}:"${f1.focusText.slice(0, 18)}", 2 s later ${f2.tag}:"${f2.focusText.slice(0, 18)}", originating link ${f2.isLink}`);
    await ctx.close();
  }
  // the sequence: card 2, then card 3, then Back → card 3's link; second Back → plain restoration
  const ctx = await ctxOf(w, h, mobile); const p = await ctx.newPage(); await open(ctx, p, locale);
  await press(p, "captar"); await press(p, "reactivar"); await p.goBack(); await rest(p); const s1 = await state(p, "reactivar");
  await p.goBack(); await rest(p); const s2 = await state(p, "reactivar");
  row(s1.isLink && s1.whole, `${vp} ${locale} sequence cpu${cpu}: first Back focus ${s1.tag}:"${s1.focusText.slice(0, 22)}" isLink ${s1.isLink} whole ${s1.whole} hash "${s1.hash}" | second Back focus ${s2.tag}:"${s2.focusText.slice(0, 22)}" hash "${s2.hash}" chapter ${s2.chapter} demo ${s2.demo}`);
  await ctx.close();
}
await b.close(); for (const l of out) console.log(l); console.log(`checks ${checks} fails ${fails}`);

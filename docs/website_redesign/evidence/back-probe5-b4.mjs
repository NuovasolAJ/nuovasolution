// RV6 (27.11.), B-4 on the input paths that can fail: Back, then within the correction window the visitor activates the OTHER detail button —
// a real tap (CDP touchStart/touchEnd, no move) on 360×640 and 390×844, a mouse click on 1366×768. Where is the focus at +150 ms and at +2 s,
// is it the element the new activation placed it on (the new channel's tab for card 2, the area's heading for card 3), and never the old card's
// link? Both orders (card 2 then card 3, card 3 then card 2), es/en, CPU normal or throttled, runs per cell as given.
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3179"; const runs = Number(process.argv[3] ?? 5); const cpu = Number(process.argv[4] ?? 1);
const WINDOWS = [[360, 640, true], [390, 844, true], [1366, 768, false]];
const b = await chromium.launch(); const out = []; let fails = 0, checks = 0;
const focusNow = (p, oldKey, newKey) => p.evaluate(([oldKey, newKey]) => { const a = document.activeElement; const oldLink = document.querySelector(`[data-task-action='${oldKey}']`); const expected = newKey === "captar" ? document.querySelector("[data-demo-tab='webform']") : document.querySelector("#ch-grow"); return { tag: a.tagName, text: (a.textContent || "").trim().slice(0, 18), isOldLink: a === oldLink, isExpected: a === expected, y: Math.round(scrollY), demo: document.querySelector("#demo").getAttribute("data-demo-channel"), chapter: document.querySelector("#functions").getAttribute("data-chapter-open") }; }, [oldKey, newKey]);
const open = async (ctx, p, locale) => { if (cpu > 1) { const s = await ctx.newCDPSession(p); await s.send("Emulation.setCPUThrottlingRate", { rate: cpu }); } p.on("pageerror", (e) => { out.push(`CONSOLE ERROR ${e.message.slice(0, 80)}`); fails++; }); await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForFunction(() => document.readyState === "complete" && !!window.__next_f); await p.waitForTimeout(cpu > 1 ? 4000 : 2000); await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove())); };
const press = async (p, key) => { await p.evaluate((key) => { const a = document.querySelector(`[data-task-action='${key}']`); a.scrollIntoView({ block: "center" }); a.focus(); }, key); await p.waitForTimeout(250); await p.keyboard.press("Enter"); await p.waitForTimeout(cpu > 1 ? 2000 : 1200); };
// the other button must be inside the window to be tapped: it is, once the page is back at the card the visitor came from (the two cards are
// neighbours in the stack); we read its centre and tap or click there
// the tap point must really hit the link (the stacked cards can slide over a neighbour's button): the element under the point is checked first;
// if the link cannot be hit after three tries the row is NOT MEASURED, never a pass
const activateOther = async (p, mobile, newKey, tries = 0) => {
  const c = await p.evaluate((k) => { const a = document.querySelector(`[data-task-action='${k}']`); const r = a.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return { x, y, inWindow: r.top >= 0 && r.bottom <= innerHeight, hits: !!hit && (hit === a || a.contains(hit)), under: hit ? hit.tagName + ":" + (hit.textContent || "").trim().slice(0, 16) : "null" }; }, newKey);
  if (!c.inWindow || !c.hits) { if (tries >= 3) return { measured: false, under: c.under }; await p.evaluate(([k, t]) => document.querySelector(`[data-task-action='${k}']`).scrollIntoView({ block: t === 0 ? "center" : t === 1 ? "end" : "start" }), [newKey, tries]); await p.waitForTimeout(80); return activateOther(p, mobile, newKey, tries + 1); }
  if (mobile) { const s = await p.context().newCDPSession(p); await s.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: c.x, y: c.y }] }); await s.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await s.detach(); }
  else { await p.mouse.click(c.x, c.y); }
  return { measured: true, under: c.under };
};
for (const [w, h, mobile] of WINDOWS) for (const locale of ["en", "es"]) for (const [oldKey, newKey] of [["captar", "reactivar"], ["reactivar", "captar"]]) for (let i = 0; i < runs; i++) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile }); const p = await ctx.newPage(); await open(ctx, p, locale);
  await press(p, oldKey); await p.goBack(); await p.waitForTimeout(120);
  const act = await activateOther(p, mobile, newKey);
  if (!act.measured) { out.push(`${w}x${h} ${locale} ${oldKey}→${mobile ? "tap" : "click"} ${newKey} run${i + 1} cpu${cpu}: NOT MEASURED (the link could not be hit, under the point: ${act.under})`); await ctx.close(); continue; }
  await p.waitForTimeout(150);
  const nav = await p.evaluate(() => (document.querySelector("#demo") ? null : location.href));
  if (nav) { checks++; fails++; out.push(`${w}x${h} ${locale} ${oldKey}→${mobile ? "tap" : "click"} ${newKey} run${i + 1} cpu${cpu}: the ${mobile ? "tap" : "click"} left the page (${nav}; under the point before it: ${act.under}) FAIL`); await ctx.close(); continue; }
  const f1 = await focusNow(p, oldKey, newKey);
  await p.waitForTimeout(2000); const f2 = await focusNow(p, oldKey, newKey);
  const stateOk = newKey === "captar" ? f2.demo === "webform" : f2.chapter === "grow";
  const ok = !f1.isOldLink && !f2.isOldLink && f2.isExpected && stateOk; checks++; if (!ok) fails++;
  out.push(`${w}x${h} ${locale} ${oldKey}→${mobile ? "tap" : "click"} ${newKey} run${i + 1} cpu${cpu}: +150 ms ${f1.tag}:"${f1.text}" | +2 s ${f2.tag}:"${f2.text}" expected ${f2.isExpected} oldLink ${f2.isOldLink} y ${f1.y}→${f2.y} state ${stateOk} ${ok ? "OK" : "FAIL"}`);
  await ctx.close();
}
await b.close(); for (const l of out) console.log(l); console.log(`checks ${checks} fails ${fails}`);

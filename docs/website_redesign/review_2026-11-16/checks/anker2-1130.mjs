// RV6, 30.11.2026 — the 390 anchor probe, now naming the blocks the phone actually renders.
// On 6129177 my first attempt read [data-plan] inside #plans and found nothing at 390: the phone hides the
// table columns and renders [data-plan-card] instead. A probe that measured nothing is not a result, so this
// one reads the right nodes per width:
//   1366 -> [data-plan] (the table's columns) and [data-plans-table]
//    390 -> [data-plan-card] (the stacked cards)
// Question: after a DIRECT anchor jump to #plans, with no scroll, swipe or key, do those blocks stand visible,
// or does the rise-in keep them at opacity 0? Read at 1.0 s, 2.5 s and 6.0 s. Build pinned at both ends.
const BASE = process.argv[2], OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import { writeFileSync } from "node:fs";
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const t = list.find((x) => x.type === "page");
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 200) };
  return r.result?.result?.value; };
const build = async () => { try { const r = await fetch(`${BASE}/api/build`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return `${j.commit}|${j.deployment}`; } catch { return "UNREACHABLE"; } };
const PIN_START = await build();
if (PIN_START === "UNREACHABLE") { console.log("ABORT: build endpoint unreachable - NOT a pass"); process.exit(2); }
await send("Page.enable");
await send("Network.enable");
await send("Network.clearBrowserCookies");

const READ = (H, sel) => `(function(){
  var H = ${H};
  var s = document.getElementById("plans");
  if (!s) return { sectionMissing: true };
  var sr = s.getBoundingClientRect();
  var nodes = [].slice.call(document.querySelectorAll(${JSON.stringify(sel)}));
  function chain(e){ var o = 1, p = e; while (p && p !== document.documentElement){ var v = parseFloat(getComputedStyle(p).opacity); if (!isNaN(v)) o = Math.min(o, v); p = p.parentElement; } return o; }
  var read = nodes.map(function(e){ var r = e.getBoundingClientRect(); var c = getComputedStyle(e);
    return { key: e.getAttribute("data-plan") || e.getAttribute("data-plan-card") || e.tagName,
      top: Math.round(r.top), h: Math.round(r.height), opacity: chain(e), display: c.display,
      inWindow: r.top < H && r.bottom > 0,
      drawn: r.height > 0 && c.display !== "none" && c.visibility !== "hidden" && chain(e) > 0.05 }; });
  var hidden = [].slice.call(document.querySelectorAll("*")).filter(function(e){
    var r = e.getBoundingClientRect(); if (r.height < 40 || r.width < 40) return false;
    if (!(r.top < H && r.bottom > 0)) return false; return parseFloat(getComputedStyle(e).opacity) === 0; }).length;
  return { scrollY: Math.round(scrollY), sectionTop: Math.round(sr.top),
    sectionVisiblePx: Math.round(Math.max(0, Math.min(H, sr.bottom) - Math.max(0, sr.top))),
    nodeCount: nodes.length, nodes: read, hiddenBlocksInWindow: hidden };
})()`;

const rows = [];
for (const vp of [{ w: 390, h: 844, mobile: true, sel: "[data-plan-card]" }, { w: 1366, h: 768, mobile: false, sel: "[data-plan],[data-plans-table]" }]) {
  for (const loc of ["es", "en"]) {
    await send("Emulation.setDeviceMetricsOverride", { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.mobile });
    await send("Page.navigate", { url: `${BASE}/${loc}#plans` });
    const marks = {};
    await sleep(1000); marks.t1000 = await ev(READ(vp.h, vp.sel));
    await sleep(1500); marks.t2500 = await ev(READ(vp.h, vp.sel));
    await sleep(3500); marks.t6000 = await ev(READ(vp.h, vp.sel));
    const sc = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    const name = `ANKER2-9bc3ed7-${loc}-${vp.w}x${vp.h}.png`;
    if (sc.result?.data) writeFileSync(`${OUTDIR}/${name}`, Buffer.from(sc.result.data, "base64"));
    const measured = (marks.t1000.nodeCount || 0) > 0;
    rows.push({ locale: loc, viewport: `${vp.w}x${vp.h}`, selector: vp.sel, measuredSomething: measured, marks, image: name });
    const f = (m) => m.nodes && m.nodes.length ? m.nodes.map((n) => `${n.key}:${n.opacity}${n.drawn ? "" : "/NOTDRAWN"}`).join(" ") : "NOTHING MEASURED";
    console.error(`${loc} ${vp.w}x${vp.h}: sectionVisible ${marks.t1000.sectionVisiblePx} px, nodes ${marks.t1000.nodeCount} | 1.0s ${f(marks.t1000)} | 6.0s ${f(marks.t6000)} | hidden blocks ${marks.t1000.hiddenBlocksInWindow}->${marks.t6000.hiddenBlocksInWindow}`);
  }
}
const PIN_END = await build();
const out = { probe: "anker2-1130", base: BASE, question: "after a direct anchor jump to #plans, are the plan blocks drawn without any scroll?",
  pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(), rows };
writeFileSync(`${OUTDIR}/anker2-9bc3ed7-1130.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, measuredAll: rows.every((r) => r.measuredSomething) }, null, 1));
ws.close();

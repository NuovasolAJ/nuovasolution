// RV6, 30.11.2026 — Redesign's open observation (e00c412): a visitor who jumps straight to #plans by anchor
// might see the plans table still invisible, because it rises in on whileInView. Measured, not assumed:
// navigate to /{loc}#plans, then read the opacity of the three plan blocks at 1.0 s, 2.5 s and 6.0 s without
// scrolling, moving or touching anything. Read-only, build pinned at both ends; the page stays frozen.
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
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, returnByValue: true })).result?.result?.value;
const build = async () => { try { const r = await fetch(`${BASE}/api/build`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return `${j.commit}|${j.deployment}`; } catch { return "UNREACHABLE"; } };
const PIN_START = await build(); if (PIN_START === "UNREACHABLE") { console.log("ABORT: build endpoint unreachable - NOT a pass"); process.exit(2); }
await send("Page.enable");

const READ = (H) => `(function(){
  var s=document.getElementById("plans"); if(!s) return {found:false};
  var sr=s.getBoundingClientRect();
  var cs=[].slice.call(s.querySelectorAll('[data-plan]')).filter(function(e){return e.getBoundingClientRect().height>0;});
  var tbl=s.querySelector("table") || s.querySelector("[data-plans-table], .plans-table");
  function st(e){ if(!e) return null; var r=e.getBoundingClientRect(); var c=getComputedStyle(e);
    return { top:Math.round(r.top), h:Math.round(r.height), opacity:+c.opacity,
      inView: r.top < ${H} && r.bottom > 0,
      visiblePx: Math.max(0, Math.min(${H}, r.bottom) - Math.max(0, r.top)) }; }
  return { found:true, scrollY:Math.round(scrollY), sectionTop:Math.round(sr.top), sectionH:Math.round(sr.height),
    sectionVisiblePx: Math.max(0, Math.min(${H}, sr.bottom) - Math.max(0, sr.top)),
    cards: cs.slice(0,3).map(st), table: st(tbl),
    hiddenInWindow: [].slice.call(document.querySelectorAll("*")).filter(function(e){
      var r=e.getBoundingClientRect(); if(r.height<40||r.width<40) return false;
      if(!(r.top < ${H} && r.bottom > 0)) return false;
      return +getComputedStyle(e).opacity === 0; }).length };
})()`;

const rows = [];
for (const vp of [{ w: 1366, h: 768, mobile: false }, { w: 390, h: 844, mobile: true }]) {
  for (const loc of ["es", "en"]) {
    await send("Emulation.setDeviceMetricsOverride", { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.mobile });
    await send("Page.navigate", { url: `${BASE}/${loc}#plans` });
    const marks = {};
    await sleep(1000); marks.t1000 = await ev(READ(vp.h));
    await sleep(1500); marks.t2500 = await ev(READ(vp.h));
    await sleep(3500); marks.t6000 = await ev(READ(vp.h));
    const sc = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    const name = `ANKER-6129177-${loc}-${vp.w}x${vp.h}.png`;
    writeFileSync(`${OUTDIR}/${name}`, Buffer.from(sc.result.data, "base64"));
    rows.push({ locale: loc, viewport: `${vp.w}x${vp.h}`, marks, image: name });
    const f = (m) => m && m.cards ? m.cards.map((c) => c && c.opacity).join("/") : "-";
    console.error(`${loc} ${vp.w}x${vp.h}: sectionVisible ${marks.t1000.sectionVisiblePx} px | card opacity 1.0s ${f(marks.t1000)}  2.5s ${f(marks.t2500)}  6.0s ${f(marks.t6000)} | table ${JSON.stringify(marks.t1000.table)} | hidden blocks in window ${marks.t1000.hiddenInWindow}->${marks.t6000.hiddenInWindow}`);
  }
}
const PIN_END = await build();
writeFileSync(`${OUTDIR}/ankersprung-6129177-1130.json`, JSON.stringify({ probe: "ankersprung1130", base: BASE, question: "does the plans table stay invisible after a direct anchor jump to #plans, with no scroll?", pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(), rows }, null, 1));
console.log(JSON.stringify({ pinned: PIN_START === PIN_END }));
ws.close();

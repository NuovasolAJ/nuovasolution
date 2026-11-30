// RV6 — control picture: open the plans section by its anchor (the page intercepts programmatic scrolling)
// and record where the three plan cards sit in a 1366x768 frame. Read-only, build pinned.
const BASE = process.argv[2], OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const W = 1366, H = 768;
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
const PIN_START = await build(); if (PIN_START === "UNREACHABLE") { console.log("ABORT"); process.exit(2); }
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
const rows = [];
for (const loc of ["es", "en"]) {
  await send("Page.navigate", { url: `${BASE}/${loc}#plans` });
  await sleep(6000);
  const st = await ev(`(function(){
    var s=document.getElementById("plans"); var sr=s.getBoundingClientRect();
    var cs=[].slice.call(s.querySelectorAll('[data-plan]')).filter(function(e){return e.getBoundingClientRect().height>0;});
    var h=s.querySelector("h2"); var hr=h?h.getBoundingClientRect():null;
    return { scrollY: Math.round(scrollY), sectionTop: Math.round(sr.top), headingTop: hr?Math.round(hr.top):null,
      headingText: h?h.textContent.trim():null,
      cards: cs.slice(0,3).map(function(e){var r=e.getBoundingClientRect(); var o=getComputedStyle(e).opacity;
        return { key:e.getAttribute("data-plan"), top:Math.round(r.top), bottom:Math.round(r.bottom), opacity:o }; }) };
  })()`);
  const sc = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  const name = `PLANSANCHOR-6129177-${loc}-1366x768.png`;
  writeFileSync(`${OUTDIR}/${name}`, Buffer.from(sc.result.data, "base64"));
  rows.push({ locale: loc, ...st, image: name });
  console.error(`${loc}: scrollY ${st.scrollY} sectionTop ${st.sectionTop} headingTop ${st.headingTop} cards ${JSON.stringify(st.cards)}`);
}
const PIN_END = await build();
writeFileSync(`${OUTDIR}/plansanchor-6129177-1130.json`, JSON.stringify({ probe:"plansanchor1130", base:BASE, pin_start:PIN_START, pin_end:PIN_END, pinned:PIN_START===PIN_END, when:new Date().toISOString(), rows }, null, 1));
console.log(JSON.stringify({ pinned: PIN_START === PIN_END }));
ws.close();

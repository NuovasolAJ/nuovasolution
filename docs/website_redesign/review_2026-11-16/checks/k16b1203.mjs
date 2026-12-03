// RV6 — K-16b, the one re-measurement after Redesign's CSS correction. Criterion fixed BEFORE the build
// (RV6 to Audit, 03.12., accepted): at 1366x768 in BOTH languages the three buttons
// [data-plan-cta="essential"|"growth"|"enterprise"] must have a height spread of <= 1 px (one pixel for
// sub-pixel rounding, as amendment A-1) AND their tops must still start with a spread of 0.
// At 390x844 the heights are read and reported but NOT graded (Audit's decision of 03.12.: the cards are
// 832-871 px apart and never seen together).
// Also recorded, because the correction depends on it: whether this browser supports `grid-template-rows:
// subgrid` at all, and whether the foot row's cells really resolve to one shared row. Without subgrid the
// state falls back to fec809d's picture (equal tops, heights by line count) - that is Redesign's own account
// and is NOT measurable here, so the verdict holds for Chromium at these widths and says so.
// Usage: node k16b.mjs <base> <outdir>
const BASE = process.argv[2], OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import { writeFileSync } from "node:fs";
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const t = list.find((x) => x.type === "page");
if (!t) { console.log("ABORT: no page target"); process.exit(2); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 300) };
  return r.result?.result?.value; };
const build = async () => { try { const r = await fetch(`${BASE}/api/build`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return `${j.commit}|${j.deployment}|${j.env}|${j.mode}`; } catch { return "UNREACHABLE"; } };

const PIN_START = await build();
if (PIN_START === "UNREACHABLE") { console.log("ABORT: build endpoint unreachable - NOT a pass"); process.exit(2); }
await send("Page.enable"); await send("Network.enable"); await send("Network.clearBrowserCookies");

const READ = (sel, grade) => `(function(){
  var a = [].slice.call(document.querySelectorAll(${JSON.stringify(sel)}));
  if (!a.length) return { found: 0 };
  function box(e){ var r = e.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), topRaw: +(r.top + scrollY).toFixed(2),
    h: Math.round(r.height), hRaw: +r.height.toFixed(2), bottom: Math.round(r.bottom + scrollY) }; }
  var rows = a.map(function(e){ var b = box(e); var cs = getComputedStyle(e);
    return { key: e.getAttribute("data-plan-cta"), text: (e.textContent||"").replace(/\\s+/g," ").trim().slice(0,46),
      lines: Math.round(b.hRaw / parseFloat(cs.lineHeight || "0") ) || null,
      alignSelf: cs.alignSelf, top: b.top, topRaw: b.topRaw, h: b.h, hRaw: b.hRaw, bottom: b.bottom }; });
  var hs = rows.map(function(r){ return r.hRaw; }), tops = rows.map(function(r){ return r.topRaw; });
  var foot = document.querySelector(".plans-row-foot");
  var cells = foot ? [].slice.call(foot.children).map(function(c){ var cs = getComputedStyle(c);
    return { gridRow: cs.gridRow, rows: cs.gridTemplateRows, display: cs.display }; }) : null;
  return { found: rows.length, rows: rows, grade: ${grade},
    heightSpread: +(Math.max.apply(null,hs) - Math.min.apply(null,hs)).toFixed(2),
    topSpread: +(Math.max.apply(null,tops) - Math.min.apply(null,tops)).toFixed(2),
    subgridSupported: (window.CSS && CSS.supports && CSS.supports("grid-template-rows", "subgrid")) || false,
    footRow: foot ? { rows: getComputedStyle(foot).gridTemplateRows, display: getComputedStyle(foot).display } : null,
    footCells: cells };
})()`;

const rows = [];
for (const [w, h, grade] of [[1366, 768, true], [390, 844, false]]) for (const loc of ["es", "en"]) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await send("Page.navigate", { url: `${BASE}/${loc}` });
  await sleep(5000);
  const sel = w >= 1024 ? '[data-plan-cta="essential"],[data-plan-cta="growth"],[data-plan-cta="enterprise"]' : '[data-plan-cta^="card-"]';
  await ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)}); if(e){e.scrollIntoView({block:"center"}); window.scrollBy(0,300); window.scrollBy(0,-300);} })()`);
  await sleep(1800);
  const r = await ev(READ(sel, grade));
  const sc = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  const name = `K16b-${loc}-${w}x${h}.png`;
  if (sc.result?.data) writeFileSync(`${OUTDIR}/${name}`, Buffer.from(sc.result.data, "base64"));
  const verdict = !grade ? "not graded (Audit 03.12.)" : (r.found === 3 && r.heightSpread <= 1 && r.topSpread === 0 ? "JA" : "NEIN");
  rows.push({ locale: loc, viewport: `${w}x${h}`, selector: sel, graded: grade, verdict, image: name, ...r });
  console.error(`${loc} ${w}x${h}: buttons ${r.found} | heights ${(r.rows||[]).map(x=>x.hRaw).join("/")} | height spread ${r.heightSpread} | top spread ${r.topSpread} | subgrid ${r.subgridSupported} -> ${verdict}`);
}
const PIN_END = await build();
const graded = rows.filter((r) => r.graded);
const out = { probe: "k16b-1203", base: BASE,
  criterion: "1366x768 ES+EN: height spread <= 1 px AND top spread == 0; 390x844 read but not graded (Audit 03.12.)",
  pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(),
  verdict: PIN_START === PIN_END ? (graded.length === 2 && graded.every((r) => r.verdict === "JA") ? "JA" : "NEIN") : "VOID",
  rows };
writeFileSync(`${OUTDIR}/k16b.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, verdict: out.verdict, pin: out.pin_start }, null, 1));
ws.close();

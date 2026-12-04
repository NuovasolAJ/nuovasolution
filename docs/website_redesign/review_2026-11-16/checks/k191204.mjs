// RV6 — K-19 on the deployment: the "Sin / Con NuovaSolution" pair as two visibly separate bordered buttons.
// Criterion registered with Audit (04.12.) AFTER the build existed but BEFORE any measurement:
//   two separate elements, each with its own border; the real gap between them 12 px at >= 1024 and 10 px on the phone
//   (+/- 1 px rounding); both at least 44 px tall and on ONE row (equal tops); exactly one with aria-pressed="true", that
//   one black with white text; the choice swaps on click in BOTH directions; the labels unchanged.
// The gap is measured as GEOMETRY (right edge of the first to left edge of the second), not only as the computed `gap`
// property - a declared gap that collapses would otherwise pass.
// The sliding ground must be gone: .cmp-control may hold the two buttons and nothing else.
// Checked on both places the control stands: the home page's report sheet and /<locale>/example-report.
// Usage: node k19.mjs <base> <outdir>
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
const build = async () => { try { const r = await fetch(`${BASE}/api/build`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return `${j.commit}|${j.deployment}`; } catch { return "UNREACHABLE"; } };
const PIN_START = await build();
if (PIN_START === "UNREACHABLE") { console.log("ABORT: build endpoint unreachable - NOT a pass"); process.exit(2); }
await send("Page.enable"); await send("Network.enable"); await send("Network.clearBrowserCookies");

const READ = `(function(){
  var ctl = document.querySelector(".cmp-control");
  if (!ctl) return { found: false };
  function opOf(el){ var op = parseFloat(getComputedStyle(el).opacity); if (isNaN(op)) op = 1;
    var p = el.parentElement; while (p && p !== document.documentElement) { var o = parseFloat(getComputedStyle(p).opacity); if (!isNaN(o)) op = Math.min(op, o); p = p.parentElement; } return op; }
  var btns = [].slice.call(ctl.querySelectorAll("[data-compare-option]"));
  var rows = btns.map(function(b){ var r = b.getBoundingClientRect(), cs = getComputedStyle(b);
    return { key: b.getAttribute("data-compare-option"), tag: b.tagName, type: b.getAttribute("type"),
      text: (b.textContent || "").replace(/\\s+/g, " ").trim(), pressed: b.getAttribute("aria-pressed"), isOn: b.classList.contains("is-on"),
      left: +r.left.toFixed(2), right: +r.right.toFixed(2), top: +r.top.toFixed(2), w: Math.round(r.width), h: Math.round(r.height),
      borderWidth: cs.borderTopWidth, borderStyle: cs.borderTopStyle, borderColor: cs.borderTopColor, bg: cs.backgroundColor, color: cs.color,
      opacity: +opOf(b).toFixed(3) }; });
  rows.sort(function(a, b){ return a.left - b.left; });
  var root = ctl.closest(".cmp") || ctl;
  var cs = getComputedStyle(ctl);
  var extra = [].slice.call(ctl.children).filter(function(c){ return !c.hasAttribute("data-compare-option"); })
    .map(function(c){ return c.tagName + "." + (c.className || ""); });
  return { found: true, count: rows.length, rows: rows,
    gapDeclared: cs.columnGap, display: cs.display,
    gapGeometric: rows.length === 2 ? +(rows[1].left - rows[0].right).toFixed(2) : null,
    topSpread: rows.length === 2 ? +Math.abs(rows[1].top - rows[0].top).toFixed(2) : null,
    mode: root.getAttribute("data-compare"), role: ctl.getAttribute("role"), labelledBy: ctl.getAttribute("aria-labelledby"),
    extraChildren: extra, pressedCount: rows.filter(function(r){ return r.pressed === "true"; }).length };
})()`;

const CLICK = (key) => `(function(){ var b = document.querySelector('.cmp-control [data-compare-option="${key}"]'); if (!b) return "missing"; b.click(); return true; })()`;

const rows = [];
for (const [w, h] of [[390, 844], [1366, 768]]) for (const loc of ["es", "en"]) for (const page of ["", "/example-report"]) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await send("Page.navigate", { url: `${BASE}/${loc}${page}` });
  await sleep(4500);
  // the control is revealed on scroll: bring it into the window and let the reveal finish (the empty plans pictures of 30.11.
  // were exactly this - an element present in the markup but still at opacity 0)
  await ev(`(function(){ var c = document.querySelector(".cmp-control"); if (c) { c.scrollIntoView({ block: "center", behavior: "instant" }); } return !!c; })()`);
  await sleep(1600);
  const a = await ev(READ);
  const name = `K19-${loc}-${w}x${h}${page ? "-report" : "-home"}`;
  const sc1 = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  if (sc1.result?.data) writeFileSync(`${OUTDIR}/${name}-a.png`, Buffer.from(sc1.result.data, "base64"));
  // swap to the other option, then back
  const other = a?.rows?.find((r) => r.pressed !== "true")?.key;
  let b = null, back = null;
  if (other) {
    await ev(CLICK(other)); await sleep(900);
    b = await ev(READ);
    const sc2 = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    if (sc2.result?.data) writeFileSync(`${OUTDIR}/${name}-b.png`, Buffer.from(sc2.result.data, "base64"));
    const first = a.rows.find((r) => r.pressed === "true")?.key;
    if (first) { await ev(CLICK(first)); await sleep(900); back = await ev(READ); }
  }
  const expectGap = w >= 1024 ? 12 : 10;
  const ok = (x) => x && x.found && x.count === 2 && x.pressedCount === 1 && x.extraChildren.length === 0
    && x.rows.every((r) => r.tag === "BUTTON" && r.type === "button" && parseFloat(r.borderWidth) > 0 && r.borderStyle !== "none" && r.h >= 44 && r.opacity > 0.95)
    && Math.abs(x.gapGeometric - expectGap) <= 1 && x.topSpread <= 1
    && x.rows.find((r) => r.pressed === "true").bg === "rgb(14, 14, 15)"
    && x.rows.find((r) => r.pressed === "true").color === "rgb(255, 255, 255)";
  const swapped = !!(a && b && other && b.rows.find((r) => r.key === other)?.pressed === "true" && b.pressedCount === 1);
  const swappedBack = !!(back && a && back.mode === a.mode && back.pressedCount === 1
    && back.rows.find((r) => r.pressed === "true")?.key === a.rows.find((r) => r.pressed === "true")?.key);
  const verdict = ok(a) && ok(b) && swapped && swappedBack ? "JA" : "NEIN";
  rows.push({ viewport: `${w}x${h}`, locale: loc, page: page || "/", expectedGap: expectGap, image: `${name}-a.png`, verdict, swapped, swappedBack, a, b, back });
  console.error(`${loc} ${w}x${h} ${page || "/"}: n=${a?.count} gap geo ${a?.gapGeometric} (declared ${a?.gapDeclared}, want ${expectGap}) | h ${a?.rows?.map((r) => r.h).join("/")} | topSpread ${a?.topSpread} | pressed ${a?.pressedCount} | extra ${JSON.stringify(a?.extraChildren)} | swap ${swapped}/${swappedBack} -> ${verdict}`);
}
const PIN_END = await build();
const out = { probe: "k19-1204", base: BASE,
  criterion: "two separate bordered <button>s, geometric gap 12 px >=1024 / 10 px phone (+/-1), both >=44 px tall and on one row, exactly one aria-pressed=true and that one black (#0e0e0f) with white text, swap proven in both directions, no third child in .cmp-control",
  registered: "after the build existed, before any measurement (Audit, 04.12.)",
  pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(),
  verdict: PIN_START !== PIN_END ? "VOID (build moved)" : rows.every((r) => r.verdict === "JA") ? "JA" : "NEIN", rows };
writeFileSync(`${OUTDIR}/k19.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, verdict: out.verdict }, null, 1));
ws.close();

// RV6 — K-19b on the deployment. The criterion was fixed BEFORE this build existed (RV6 <-> Redesign, 04.12., and
// Audit's order of 04.12.), and it is not touched now that the numbers are in:
//   graded: |button centre - column cell centre| <= 1 px AND |left/right edge difference| <= 1 px, for BOTH columns,
//           at 360x640 / 390x844 / 1366x768 in ES and EN; count of .cmpb-h == 0; exactly ONE visible element whose
//           WHOLE text equals the label (innermost element, sr-only excluded) per label; two <button>, each >= 44 px;
//           exactly one aria-pressed="true", that one rgb(14,14,15); the swap works in BOTH directions and the start
//           state returns exactly; no horizontal page scroll.
//   reported, NOT graded: the gap between the buttons, and the substring count of the labels (Copy's sentences in the
//           explanation column contain the phrase, which is not what K-19b is about - Redesign's precision, accepted).
// Scope per the owner's line K-19B-PUSH and Audit: only the comparison block. /<locale>/example-report is read as an
// extra and reported WITHOUT a grade, because the same component stands there and nobody else looks at it.
// Usage: node k19b.mjs <base> <outdir>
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

const LABELS = { es: { without: "Sin NuovaSolution", with: "Con NuovaSolution" }, en: { without: "Without NuovaSolution", with: "With NuovaSolution" } };

const READ = (labels) => `(function(){
  function norm(s){ return (s || "").replace(/\\s+/g, " ").trim(); }
  function opOf(el){ var op = parseFloat(getComputedStyle(el).opacity); if (isNaN(op)) op = 1;
    var p = el.parentElement; while (p && p !== document.documentElement) { var o = parseFloat(getComputedStyle(p).opacity); if (!isNaN(o)) op = Math.min(op, o); p = p.parentElement; } return op; }
  function shown(el){ var r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && cs.display !== "none" && cs.visibility !== "hidden" && opOf(el) > 0.05; }
  function srOnly(el){ var p = el; while (p && p !== document.body) { var c = getComputedStyle(p);
    if (/sr-only|visually-hidden/.test(String(p.className))) return true;
    if (c.clipPath && c.clipPath !== "none" && /inset\\(50%|rect\\(0/.test(c.clipPath)) return true;
    if (c.position === "absolute" && parseFloat(c.width) <= 1 && parseFloat(c.height) <= 1) return true;
    p = p.parentElement; } return false; }
  var ctl = document.querySelector(".cmpb-row-head .cmp-control") || document.querySelector(".cmp-control");
  if (!ctl) return { found: false };
  var btns = {};
  ["without", "with"].forEach(function(k){ var b = ctl.querySelector('[data-compare-option="' + k + '"]'); if (!b) return;
    var r = b.getBoundingClientRect(), cs = getComputedStyle(b);
    btns[k] = { tag: b.tagName, pressed: b.getAttribute("aria-pressed"), isOn: b.classList.contains("is-on"),
      text: norm(b.textContent), left: +r.left.toFixed(2), right: +r.right.toFixed(2), top: +r.top.toFixed(2),
      centre: +((r.left + r.right) / 2).toFixed(2), w: Math.round(r.width), h: Math.round(r.height),
      bg: cs.backgroundColor, color: cs.color, borderWidth: cs.borderTopWidth, borderStyle: cs.borderTopStyle }; });
  // the cells of row 1 (graded) and, as context, every row's cells per column
  var cells = {}, perRow = { without: [], with: [] };
  ["without", "with"].forEach(function(k){
    var c1 = document.querySelector('[data-compare-row="1"] .cmpb-v-' + k);
    if (c1) { var r = c1.getBoundingClientRect(); cells[k] = { left: +r.left.toFixed(2), right: +r.right.toFixed(2),
      centre: +((r.left + r.right) / 2).toFixed(2), w: Math.round(r.width) }; }
    var all = [].slice.call(document.querySelectorAll(".cmpb-v-" + k));
    perRow[k] = all.map(function(c){ var r = c.getBoundingClientRect(); return +((r.left + r.right) / 2).toFixed(2); });
  });
  var off = {}, edge = {};
  ["without", "with"].forEach(function(k){ if (btns[k] && cells[k]) {
    off[k] = +Math.abs(btns[k].centre - cells[k].centre).toFixed(2);
    edge[k] = { left: +Math.abs(btns[k].left - cells[k].left).toFixed(2), right: +Math.abs(btns[k].right - cells[k].right).toFixed(2) }; } });
  // the labels: exactly one VISIBLE element whose WHOLE text equals the label (innermost, sr-only excluded)
  var L = ${JSON.stringify(labels)}; var exact = {}, substr = {};
  ["without", "with"].forEach(function(k){
    var want = L[k].toLowerCase(); var all = document.querySelectorAll("body *"); var ex = 0, sub = 0;
    for (var i = 0; i < all.length; i++) { var e = all[i]; var tx = norm(e.textContent); var low = tx.toLowerCase();
      if (low.indexOf(want) === -1) continue;
      var deeper = false; for (var j = 0; j < e.children.length; j++) if (norm(e.children[j].textContent).toLowerCase().indexOf(want) !== -1) { deeper = true; break; }
      if (deeper) continue;
      if (!shown(e) || srOnly(e)) continue;
      sub++; if (low === want) ex++; }
    exact[k] = ex; substr[k] = sub; });
  var rowCount = document.querySelectorAll(".cmpb-row").length;
  return { found: true, buttons: btns, cells: cells, centreOffset: off, edgeDiff: edge,
    columnCentreSpread: { without: perRow.without.length ? +(Math.max.apply(null, perRow.without) - Math.min.apply(null, perRow.without)).toFixed(2) : null,
      with: perRow.with.length ? +(Math.max.apply(null, perRow.with) - Math.min.apply(null, perRow.with)).toFixed(2) : null },
    cmpbH: document.querySelectorAll(".cmpb-h").length, rows: rowCount,
    labelExact: exact, labelSubstring: substr,
    gap: (btns.without && btns.with) ? +(Math.max(btns.with.left, btns.without.left) - Math.min(btns.with.right, btns.without.right)).toFixed(2) : null,
    pressedCount: ["without", "with"].filter(function(k){ return btns[k] && btns[k].pressed === "true"; }).length,
    mode: ctl.getAttribute("data-compare"), role: ctl.getAttribute("role"), labelledBy: ctl.getAttribute("aria-labelledby"),
    overflow: document.scrollingElement.scrollWidth > window.innerWidth,
    scrollWidth: document.scrollingElement.scrollWidth, innerWidth: window.innerWidth };
})()`;

const CLICK = (k) => `(function(){ var b = document.querySelector('.cmp-control [data-compare-option="${k}"]'); if (!b) return "missing"; b.click(); return true; })()`;

const same = (a, b) => a && b && a.mode === b.mode && a.pressedCount === b.pressedCount
  && ["without", "with"].every((k) => a.buttons[k] && b.buttons[k]
    && a.buttons[k].pressed === b.buttons[k].pressed && a.buttons[k].bg === b.buttons[k].bg
    && a.buttons[k].color === b.buttons[k].color && a.buttons[k].borderWidth === b.buttons[k].borderWidth
    && Math.abs(a.buttons[k].centre - b.buttons[k].centre) <= 1);

const rows = [];
for (const [w, h] of [[360, 640], [390, 844], [1366, 768]]) for (const loc of ["es", "en"]) for (const page of ["", "/example-report"]) {
  const graded = page === "";
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await send("Page.navigate", { url: `${BASE}/${loc}${page}` });
  await sleep(4500);
  await ev(`(function(){ var c = document.querySelector(".cmpb-row-head .cmp-control") || document.querySelector(".cmp-control"); if (c) c.scrollIntoView({ block: "center", behavior: "instant" }); return !!c; })()`);
  await sleep(1600);
  const a = await ev(READ(LABELS[loc]));
  const name = `K19b-${loc}-${w}x${h}${graded ? "-home" : "-report"}`;
  const s1 = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  if (s1.result?.data) writeFileSync(`${OUTDIR}/${name}-a.png`, Buffer.from(s1.result.data, "base64"));
  const first = a?.found ? ["without", "with"].find((k) => a.buttons[k]?.pressed === "true") : null;
  const other = a?.found ? ["without", "with"].find((k) => a.buttons[k]?.pressed !== "true") : null;
  let b = null, back = null;
  if (other) {
    await ev(CLICK(other)); await sleep(900); b = await ev(READ(LABELS[loc]));
    const s2 = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    if (s2.result?.data) writeFileSync(`${OUTDIR}/${name}-b.png`, Buffer.from(s2.result.data, "base64"));
    if (first) { await ev(CLICK(first)); await sleep(900); back = await ev(READ(LABELS[loc])); }
  }
  const ok = (x) => !!x && x.found && x.cmpbH === 0 && x.pressedCount === 1 && !x.overflow
    && ["without", "with"].every((k) => x.buttons[k] && x.buttons[k].tag === "BUTTON" && x.buttons[k].h >= 44
      && parseFloat(x.buttons[k].borderWidth) > 0 && x.buttons[k].borderStyle !== "none"
      && x.centreOffset[k] <= 1 && x.edgeDiff[k].left <= 1 && x.edgeDiff[k].right <= 1
      && x.labelExact[k] === 1)
    && ["without", "with"].some((k) => x.buttons[k].pressed === "true" && x.buttons[k].bg === "rgb(14, 14, 15)" && x.buttons[k].color === "rgb(255, 255, 255)");
  const swapped = !!(b && other && b.buttons[other]?.pressed === "true" && b.pressedCount === 1);
  const returned = same(a, back);
  const verdict = !graded ? "not graded (outside the owner's scope, reported)" : (ok(a) && ok(b) && swapped && returned ? "JA" : "NEIN");
  rows.push({ viewport: `${w}x${h}`, locale: loc, page: page || "/", graded, verdict, swapped, returned, image: `${name}-a.png`, a, b, back });
  console.error(`${loc} ${w}x${h} ${page || "/"}: offset ${a?.centreOffset?.without}/${a?.centreOffset?.with} px | edges ${JSON.stringify(a?.edgeDiff)} | .cmpb-h ${a?.cmpbH} | labels exact ${JSON.stringify(a?.labelExact)} substr ${JSON.stringify(a?.labelSubstring)} | h ${a?.buttons?.without?.h}/${a?.buttons?.with?.h} w ${a?.buttons?.without?.w}/${a?.buttons?.with?.w} | gap ${a?.gap} | overflow ${a?.overflow} | swap ${swapped}/${returned} -> ${verdict}`);
}
const PIN_END = await build();
const graded = rows.filter((r) => r.graded);
const out = { probe: "k19b-1204", base: BASE,
  criterion: "|button centre - column cell centre| <= 1 px and edges <= 1 px for both columns; .cmpb-h == 0; exactly one visible element whose whole text equals each label (sr-only excluded); two <button> >= 44 px with a border; exactly one aria-pressed=true, that one rgb(14,14,15) on white; swap in both directions with the start state returning; no horizontal page scroll",
  registered: "BEFORE the build existed (RV6 <-> Redesign, 04.12.; Audit's order of 04.12.)",
  not_graded: "the gap between the buttons and the substring count of the labels; /<locale>/example-report (outside the owner's scope, read and reported)",
  pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(),
  verdict: PIN_START !== PIN_END ? "VOID (build moved)" : (graded.length === 6 && graded.every((r) => r.verdict === "JA") ? "JA" : "NEIN"), rows };
writeFileSync(`${OUTDIR}/k19b.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, verdict: out.verdict, gradedRows: graded.length }, null, 1));
ws.close();

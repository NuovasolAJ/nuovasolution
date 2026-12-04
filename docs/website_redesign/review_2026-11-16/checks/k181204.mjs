// RV6 — K-18, the WhatsApp demonstration's pace on the deployment. Criterion registered with Audit AFTER the build
// existed but BEFORE any measurement (Audit, 04.12.): first reply 1.3 s +/- 250 ms, Marta's task 5.9 s +/- 250 ms,
// measured from the clock start, three runs per language and window, the MEDIAN graded; every message stays visible.
// Clock start, first run: the moment [data-demo-phase] first reaches >= 30 % intersection (the page's own trigger is an
// IntersectionObserver with threshold 0.3, hero-demo.tsx:101-112). Replay: the click on [data-demo-replay].
// The clock is read off the VISIBLE elements, not off the phase attribute: the reply bubble
// [data-hero-reply][data-at="2"] and the task block [data-demo-task-title] (data-at=12). Both numbers are recorded, so a
// phase that advances without the item appearing would show up instead of passing silently.
// The reveal is `opacity: var(--vis)` with a 420 ms transition (globals.css:872) - therefore ONSET (opacity > 0.05) and
// FULL (opacity >= 0.9) are both recorded; the graded number is the onset, which is what Redesign's 1302-1328 ms are.
// Guard: hero-demo.tsx:109 jumps straight to the end state when the root's top is more than 80 px above the window, so
// every row asserts data-demo-entered="run". A row that entered "end" measured nothing and is VOID, never a pass.
// Usage: node k18.mjs <base> <outdir>
const BASE = process.argv[2], OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import { writeFileSync } from "node:fs";

const RUNS = 3;
const TARGET = { reply: 1300, task: 5900, tol: 250 };
const SEL = {
  root: "[data-demo-phase]",
  reply: '[data-hero-reply][data-at="2"]',
  task: "[data-demo-task-title]",
  replay: "[data-demo-replay]",
  item: ".demo .d-at",
};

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

// The watcher is installed at document start, so the clock cannot begin late when the surface is already in view at load.
const WATCH = `(function(){
  if (window.__rv6) return; var S = { t0: null, t0top: null, t0ratio: null, epoch: null, epochName: "start", marks: {}, log: [], last: {} };
  window.__rv6 = S;
  window.__rv6_epoch = function(n){ S.epoch = performance.now(); S.epochName = n; S.marks = {}; S.log.push({ e: "epoch", name: n }); };
  function opOf(el){ var op = parseFloat(getComputedStyle(el).opacity); if (isNaN(op)) op = 1;
    var p = el.parentElement; while (p && p !== document.documentElement) { var o = parseFloat(getComputedStyle(p).opacity); if (!isNaN(o)) op = Math.min(op, o); p = p.parentElement; } return op; }
  function look(el){ if (!el) return null; var r = el.getBoundingClientRect(), cs = getComputedStyle(el), op = opOf(el);
    return { op: +op.toFixed(3), onset: r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" && op > 0.05, full: op >= 0.9,
      text: (el.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 70) }; }
  function ratio(el){ var r = el.getBoundingClientRect(); var ih = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
    var iw = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)); var a = r.width * r.height; return a > 0 ? (ih * iw) / a : 0; }
  function mark(k, v){ if (S.marks[k] === undefined) { var base = S.epoch !== null ? S.epoch : S.t0; S.marks[k] = base === null ? null : +(performance.now() - base).toFixed(1); S.log.push({ e: k, ms: S.marks[k], v: v }); } }
  function tick(){
    var root = document.querySelector(${JSON.stringify(SEL.root)});
    if (root) {
      if (S.t0 === null) { var rt = ratio(root); if (rt >= 0.3) { S.t0 = performance.now(); S.t0top = Math.round(root.getBoundingClientRect().top); S.t0ratio = +rt.toFixed(3); S.log.push({ e: "t0", top: S.t0top, ratio: S.t0ratio }); } }
      var ph = root.getAttribute("data-demo-phase"), en = root.getAttribute("data-demo-entered"), dn = root.getAttribute("data-demo-done");
      S.last = { phase: ph, entered: en, done: dn, channel: root.getAttribute("data-demo-channel") };
      if (S.t0 !== null || S.epoch !== null) {
        if (+ph >= 2) mark("phase2", ph); if (+ph >= 12) mark("phase12", ph);
        var rep = look(root.querySelector(${JSON.stringify(SEL.reply)})), tsk = look(root.querySelector(${JSON.stringify(SEL.task)}));
        if (rep) { if (!rep.onset) { S.marks.replyHidden = true; } else { if (S.epoch === null || S.marks.replyHidden) mark("replyOnset", rep.text); } if (rep.full && (S.epoch === null || S.marks.replyHidden)) mark("replyFull", rep.op); }
        if (tsk) { if (!tsk.onset) { S.marks.taskHidden = true; } else { if (S.epoch === null || S.marks.taskHidden) mark("taskOnset", tsk.text); } if (tsk.full && (S.epoch === null || S.marks.taskHidden)) mark("taskFull", tsk.op); }
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})()`;

const FINAL = `(function(){
  var root = document.querySelector(${JSON.stringify(SEL.root)}); var S = window.__rv6;
  function opOf(el){ var op = parseFloat(getComputedStyle(el).opacity); if (isNaN(op)) op = 1;
    var p = el.parentElement; while (p && p !== document.documentElement) { var o = parseFloat(getComputedStyle(p).opacity); if (!isNaN(o)) op = Math.min(op, o); p = p.parentElement; } return op; }
  var items = [].slice.call(root.querySelectorAll(${JSON.stringify(SEL.item)}));
  var shown = items.filter(function(e){ var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && opOf(e) > 0.05; });
  var typing = shown.filter(function(e){ return e.classList.contains("d-typing"); });
  var rr = root.getBoundingClientRect();
  return { marks: S.marks, t0top: S.t0top, t0ratio: S.t0ratio, t0set: S.t0 !== null, epoch: S.epochName, last: S.last,
    rootH: Math.round(rr.height), viewportH: innerHeight, maxRatio: +Math.min(1, innerHeight / rr.height).toFixed(3),
    items: items.length, itemsShown: shown.length, itemsShownNoTyping: shown.length - typing.length,
    reply: (root.querySelector(${JSON.stringify(SEL.reply)}) || {}).textContent ? (root.querySelector(${JSON.stringify(SEL.reply)}).textContent || "").replace(/\\s+/g, " ").trim().slice(0, 80) : null,
    task: (root.querySelector(${JSON.stringify(SEL.task)}) || {}).textContent ? (root.querySelector(${JSON.stringify(SEL.task)}).textContent || "").replace(/\\s+/g, " ").trim().slice(0, 80) : null,
    log: S.log };
})()`;

await send("Page.enable"); await send("Network.enable"); await send("Network.clearBrowserCookies");
await send("Page.addScriptToEvaluateOnNewDocument", { source: WATCH });

const rows = [];
for (const [w, h] of [[390, 844], [1366, 768]]) for (const loc of ["es", "en"]) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  for (let run = 1; run <= RUNS; run++) {
    await send("Page.navigate", { url: "about:blank" }); await sleep(300);
    await send("Network.clearBrowserCache");
    await send("Page.navigate", { url: `${BASE}/${loc}` });
    await sleep(2500);
    // Place the root's top ~90 px BELOW the window top: >= 30 % in view and NOT more than 80 px above it
    // (hero-demo.tsx:109 would otherwise jump to the end state and the run would never play).
    await ev(`(function(){ var r = document.querySelector(${JSON.stringify(SEL.root)}); if (!r) return "no root";
      var y = r.getBoundingClientRect().top + scrollY - 90; window.scrollTo({ top: y, behavior: "instant" }); return Math.round(y); })()`);
    await sleep(9000);
    const start = await ev(FINAL);
    // Replay: the click on "Repetir demo" is the clock's start; the items must hide and come back.
    await ev(`(function(){ window.__rv6_epoch("replay"); document.querySelector(${JSON.stringify(SEL.replay)}).click(); return true; })()`);
    await sleep(9000);
    const replay = await ev(FINAL);
    const row = { viewport: `${w}x${h}`, locale: loc, run, start, replay };
    rows.push(row);
    const f = (x, k) => (x?.marks?.[k] ?? null);
    console.error(`${loc} ${w}x${h} run ${run}: start entered=${start?.last?.entered} phase=${start?.last?.phase} reply=${f(start, "replyOnset")} task=${f(start, "taskOnset")} shown=${start?.itemsShown}/${start?.items} | replay reply=${f(replay, "replyOnset")} task=${f(replay, "taskOnset")} hid=${!!replay?.marks?.replyHidden}`);
  }
}

const PIN_END = await build();
const med = (a) => { const s = a.filter((x) => typeof x === "number").sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const inBand = (v, target) => typeof v === "number" && Math.abs(v - target) <= TARGET.tol;
const groups = {};
for (const r of rows) {
  const k = `${r.locale} ${r.viewport}`;
  groups[k] = groups[k] || { startReply: [], startTask: [], replayReply: [], replayTask: [], entered: [], shown: [], replayHid: [] };
  groups[k].startReply.push(r.start?.marks?.replyOnset ?? null);
  groups[k].startTask.push(r.start?.marks?.taskOnset ?? null);
  groups[k].replayReply.push(r.replay?.marks?.replyOnset ?? null);
  groups[k].replayTask.push(r.replay?.marks?.taskOnset ?? null);
  groups[k].entered.push(r.start?.last?.entered ?? null);
  groups[k].shown.push(`${r.start?.itemsShown}/${r.start?.items}`);
  groups[k].replayHid.push(!!r.replay?.marks?.replyHidden);
}
const summary = {};
for (const [k, g] of Object.entries(groups)) {
  const m = { startReply: med(g.startReply), startTask: med(g.startTask), replayReply: med(g.replayReply), replayTask: med(g.replayTask) };
  const ranAsRun = g.entered.every((e) => e === "run");
  const restarted = g.replayHid.every(Boolean);
  summary[k] = { ...m, entered: g.entered, itemsShown: g.shown, replayRestarted: restarted,
    verdict: !ranAsRun ? "VOID (entered end state, nothing measured)"
      : (inBand(m.startReply, TARGET.reply) && inBand(m.startTask, TARGET.task) && inBand(m.replayReply, TARGET.reply) && inBand(m.replayTask, TARGET.task) && restarted) ? "JA" : "NEIN" };
}
const all = Object.values(summary).map((s) => s.verdict);
const out = { probe: "k18-1204", base: BASE,
  criterion: `first reply ${TARGET.reply} ms +/- ${TARGET.tol}, Marta's task ${TARGET.task} ms +/- ${TARGET.tol}, median of ${RUNS} runs, on start AND on replay; clock from >=30% intersection (start) resp. the replay click; measured on the VISIBLE element's onset`,
  registered: "after the build existed, before any measurement (Audit, 04.12.)",
  pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(),
  verdict: PIN_START !== PIN_END ? "VOID (build moved)" : all.every((v) => v === "JA") ? "JA" : all.some((v) => v.startsWith("VOID")) ? "VOID" : "NEIN",
  summary, rows };
writeFileSync(`${OUTDIR}/k18.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, verdict: out.verdict, summary: Object.fromEntries(Object.entries(summary).map(([k, v]) => [k, { r: v.startReply, t: v.startTask, rr: v.replayReply, rt: v.replayTask, v: v.verdict }])) }, null, 1));
ws.close();

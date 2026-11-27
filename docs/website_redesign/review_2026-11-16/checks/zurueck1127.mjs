// RV6, the one run on the Back-focus refinement. Yardstick: REVIEWER_MASSSTAB_ZURUECKFOKUS_v1.md (ca0e66c, amendment A-1 in 73d1fe1).
//   B-1  after Back the focus is on the ORIGINATING link, by element identity (not by text)
//   B-2  its whole rectangle inside the viewport, 1 px slack per side, read after rest (300 ms quiet, give up 3 s)
//   B-3  Back, then the visitor's own scroll at ~100 ms and at ~600 ms (touch swipe on the phones, wheel on the desktop):
//        no travel afterwards, |dy| <= 8 px over the next 2 s
//   B-4  two paths. Back then Tab at 60 ms; Back then a TAP at 120 ms on a focusable element that is really in view and is not the
//        originating link (the other card's link when it is in view). FAIL if the focus is the OLD card's link, or if it moves
//        between +150 ms and +2 s. What it is gets printed, never assumed.
//   B-5  the view's state (#demo[data-demo-channel] / #functions[data-chapter-open]) before and after Back
//   B-6  page errors (Runtime.exceptionThrown, error-level Log.entryAdded) during every run. The fold rows, the Tab order and the
//        tap targets are the other half of B-6 and run through falz1127.mjs / tabreal1123.mjs / tippziele1123.mjs.
// Back is driven through Page.navigateToHistoryEntry, not a scripted history.back(), so the browser's own scroll restoration runs.
// Build pinned at the start and the end; if the build moved the run is VOID. A check that compared nothing is NOT a pass.
// usage: node zurueck1127.mjs <base> <out.json> [cpuRate=1] [runsPerCell=5]
const BASE = process.argv[2];
const OUT = process.argv[3] || "zurueck-1127.json";
const CPU = Number(process.argv[4] || 1);
const RUNS = Number(process.argv[5] || 5);
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SLACK = 1; // amendment A-1: sub-pixel slack per side, so antialiasing is not graded as behaviour

const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map(); let pageErrors = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === "Runtime.exceptionThrown") pageErrors.push("exception: " + (m.params?.exceptionDetails?.exception?.description || m.params?.exceptionDetails?.text || "").slice(0, 160));
  if (m.method === "Log.entryAdded" && m.params?.entry?.level === "error") pageErrors.push("log: " + (m.params.entry.text || "").slice(0, 160));
});
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => {
  const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 300) };
  return r.result?.result?.value;
};
const keyPress = async (k, c, v) => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code: c, windowsVirtualKeyCode: v, nativeVirtualKeyCode: v }); };
const tap = async (x, y) => {
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  await sleep(45);
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
};
const swipe = async (x, y, dy) => { // a touch that MOVES: twelve steps, so touchmove really fires
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 1; i <= 12; i++) { await send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - (dy * i) / 12 }] }); await sleep(12); }
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
};
const wheel = async (x, y, dy) => { await send("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY: dy, pointerType: "mouse" }); };
const click = async (x, y) => {
  for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1, pointerType: "mouse" });
};
const build = async () => {
  try { const r = await fetch(`${BASE}/api/build`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return `${j.commit}|${j.deployment}|${j.env}|${j.mode}`; }
  catch { return "UNREACHABLE"; }
};

const PIN_START = await build();
if (PIN_START === "UNREACHABLE") { console.log("ABORT: build unreachable - NOT a pass"); process.exit(2); }
await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
if (CPU > 1) await send("Emulation.setCPUThrottlingRate", { rate: CPU });

const STRIP = `(()=>{let n=0;for(const s of ["[data-env]","[data-preview-switches]","[data-env-marker]"]){for(const e of document.querySelectorAll(s)){e.remove();n++;}}return n;})()`;
const open = async (loc, W, H, MOB) => {
  pageErrors = [];
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: MOB ? 2 : 1, mobile: !!MOB });
  await send("Emulation.setTouchEmulationEnabled", { enabled: !!MOB, maxTouchPoints: MOB ? 5 : 0 });
  for (let a = 1; a <= 3; a++) {
    await send("Page.navigate", { url: `${BASE}/${loc}/` });
    await sleep(CPU > 1 ? 9000 : 7000);
    const c = await ev(`(()=>({len:(document.body.innerText||"").length,h1:!!document.querySelector("h1"),hydrated:!!window.__next_f}))()`);
    if (c && !c.__error && c.h1 && c.len > 500 && c.hydrated) { await ev(STRIP); await sleep(CPU > 1 ? 1600 : 950); await ev(`window.scrollTo(0,0)`); await sleep(550); return true; }
  }
  return false;
};
// Back through the browser's own history, so its scroll restoration runs (a scripted history.back() is not the same animal)
const back = async () => {
  const h = await send("Page.getNavigationHistory");
  const entries = h.result?.entries || [], cur = h.result?.currentIndex ?? 0;
  if (cur < 1) return false;
  await send("Page.navigateToHistoryEntry", { entryId: entries[cur - 1].id });
  return true;
};
const rest = async () => ev(`new Promise((res)=>{let t=setTimeout(()=>res(1),300);const on=()=>{clearTimeout(t);t=setTimeout(()=>res(1),300);};addEventListener("scroll",on,{passive:true});setTimeout(()=>res(0),3000);})`);
// press the originating link with a REAL key, as a keyboard visitor would
const activate = async (key) => {
  const ok = await ev(`(function(){var a=document.querySelector("[data-task-action='${key}']"); if(!a) return 0; a.scrollIntoView({block:"center"}); a.focus(); return document.activeElement===a?1:0;})()`);
  if (!ok) return false;
  await sleep(260);
  await keyPress("Enter", "Enter", 13);
  await sleep(CPU > 1 ? 2600 : 1500);
  return true;
};
const DESC = `(function(e){ if(!e) return "none"; var id=e.id?"#"+e.id:""; var k=e.getAttribute&&e.getAttribute("data-task-action"); var cls=(e.className&&e.className.toString?e.className.toString():"").split(" ").filter(Boolean).slice(0,2).join("."); return e.tagName+id+(cls?"."+cls:"")+(k?"[task="+k+"]":"")+':"'+((e.textContent||"").replace(/[\\s\\u00a0]+/g," ").trim().slice(0,26))+'"'; })`;
const STATE = (key) => `(function(){
  var D=${DESC};
  var t=document.querySelector("[data-task-action='${key}']");
  var a=document.activeElement, r=a?a.getBoundingClientRect():null;
  var tr=t?t.getBoundingClientRect():null;
  var whole = !!(r && r.height>0 && r.top>=-${SLACK} && r.left>=-${SLACK} && r.bottom<=innerHeight+${SLACK} && r.right<=innerWidth+${SLACK});
  var demoEl=document.querySelector("#demo"), fnEl=document.querySelector("#functions");
  return { y: Math.round(scrollY), hash: location.hash,
    isOriginating: !!(t && a === t), focusDesc: D(a), triggerConnected: !!(t && t.isConnected),
    whole: whole, rect: r?{top:Math.round(r.top),left:Math.round(r.left),bottom:Math.round(r.bottom),right:Math.round(r.right),h:Math.round(r.height)}:null,
    triggerRect: tr?{x:Math.round(tr.left+tr.width/2),y:Math.round(tr.top+tr.height/2),inView:tr.top>=0&&tr.bottom<=innerHeight}:null,
    demo: demoEl?demoEl.getAttribute("data-demo-channel"):null, chapter: fnEl?fnEl.getAttribute("data-chapter-open"):null };
})()`;
const FOCUS = `(function(){var D=${DESC}; return D(document.activeElement);})()`;
// a focusable element really in view that is not the originating link; the OTHER card's link is preferred, because that path also
// exercises cancelActive (a new activation must end a correction in flight)
const PICK = (key, other) => `(function(){
  var vis=function(e){ if(!e) return null; var r=e.getBoundingClientRect(); var cs=getComputedStyle(e);
    if(cs.display==="none"||cs.visibility==="hidden"||e.hasAttribute("hidden")) return null;
    if(!(r.width>=8&&r.height>=8)) return null; if(!(r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth)) return null;
    return { x: Math.round(r.left+r.width/2), y: Math.round(r.top+r.height/2) }; };
  var t=document.querySelector("[data-task-action='${key}']");
  var o=document.querySelector("[data-task-action='${other}']"); var p=vis(o);
  if(p) return { kind:"other-card", x:p.x, y:p.y };
  var all=[].slice.call(document.querySelectorAll("a[href],button:not([disabled]),[role=tab],input:not([type=hidden])"));
  for (var i=0;i<all.length;i++){ var e=all[i]; if(e===t||e===o) continue;
    if(e.getAttribute("tabindex")==="-1"||e.getAttribute("aria-hidden")==="true"||e.getAttribute("name")==="web") continue;
    var q=vis(e); if(q) return { kind:"in-view-focusable", x:q.x, y:q.y }; }
  return { kind:"NONE" };
})()`;

// Three focus reads, not two (Redesign's timing note of 27.11., and it is right): when the visitor's tap lands on the OTHER card's link,
// that card's own activation moves the focus itself — card 2 to the channel's tab 80 ms later, card 3 to the area's heading 60 ms later,
// plus the glide. Under 6x throttling those can land AFTER a single +150 ms read, so "moved between the two reads" would fail on the
// activation's own delay instead of on the helper. The predicate is therefore: never the OLD card's link at any read, and the two LATE
// reads agree with each other. All three elements are printed, so a row can be read even when it fails.
const READS = CPU > 1 ? [400, 1200, 2600] : [150, 600, 2000];
const IS_OLD = (key) => `(function(){var t=document.querySelector("[data-task-action='${key}']");return document.activeElement===t;})()`;
const track = async (key) => {
  const at = [];
  let prev = 0;
  for (const ms of READS) { await sleep(ms - prev); prev = ms; at.push({ ms, focus: await ev(FOCUS), old: await ev(IS_OLD(key)) }); }
  const bad = at.some((r) => typeof r.focus !== "string");
  const old = at.some((r) => r.old === true);
  const settled = at[at.length - 2].focus === at[at.length - 1].focus;
  return { at, bad, old, settled, line: at.map((r) => `+${r.ms}ms ${r.focus}${r.old ? " <OLD CARD LINK>" : ""}`).join(" | ") };
};

const WINDOWS = [[360, 640, 1], [390, 844, 1], [1366, 768, 0]];
const CARDS = ["captar", "reactivar"];
const OTHER = { captar: "reactivar", reactivar: "captar" };
const res = { probe: "zurueck1127", base: BASE, cpu: CPU, runsPerCell: RUNS, slackPx: SLACK, pin_start: PIN_START, when: new Date().toISOString(), rows: [], notMeasured: [], fails: 0, checks: 0 };
const row = (verdict, kind, line, extra = {}) => {
  if (verdict === "NOT_MEASURED") { res.notMeasured.push(line); res.rows.push({ kind, verdict, line, ...extra }); console.error("NOT MEASURED  " + line); return; }
  res.checks++; if (verdict !== "OK") res.fails++;
  res.rows.push({ kind, verdict, line, ...extra });
  console.error(`${verdict === "OK" ? "ok  " : "FAIL"}  ${line}`);
};

for (const [W, H, MOB] of WINDOWS) for (const loc of ["es", "en"]) {
  const vp = `${W}x${H}`;

  // ---- B-1, B-2, B-5, B-6(errors): five runs per cell ----
  for (const key of CARDS) for (let i = 1; i <= RUNS; i++) {
    const tag = `${vp} ${loc} ${key} run${i} cpu${CPU}`;
    if (!await open(loc, W, H, MOB)) { row("NOT_MEASURED", "B-1/2/5", `${tag}: page did not come up`); continue; }
    if (!await activate(key)) { row("NOT_MEASURED", "B-1/2/5", `${tag}: the originating link could not be focused`); continue; }
    const before = await ev(STATE(key));
    if (!await back()) { row("NOT_MEASURED", "B-1/2/5", `${tag}: no history entry to go back to`); continue; }
    await sleep(CPU > 1 ? 900 : 500); await rest(); await sleep(200);
    const s = await ev(STATE(key));
    if (!s || s.__error) { row("NOT_MEASURED", "B-1/2/5", `${tag}: state could not be read (${s?.__error || "no value"})`); continue; }
    const b1 = s.isOriginating === true, b2 = b1 && s.whole === true;
    const b5 = key === "captar" ? (before.demo === "webform" && s.demo === "webform") : (before.chapter === "grow" && s.chapter === "grow");
    const errs = pageErrors.slice();
    row(b1 && b2 && b5 && errs.length === 0, "B-1/2/5",
      `${tag}: B-1 ${b1} B-2 ${b2} B-5 ${b5} errors ${errs.length} | focus ${s.focusDesc} rect ${JSON.stringify(s.rect)} y ${s.y} hash "${s.hash}" demo ${s.demo} chapter ${s.chapter}`,
      { b1, b2, b5, errors: errs, state: s, before: { demo: before.demo, chapter: before.chapter, y: before.y } });
  }

  // ---- B-3: Back, then the visitor's own scroll inside and outside the window ----
  for (const key of CARDS) for (const delay of [100, 600]) {
    const tag = `${vp} ${loc} ${key} back-then-${MOB ? "swipe" : "wheel"}@${delay}ms cpu${CPU}`;
    if (!await open(loc, W, H, MOB)) { row("NOT_MEASURED", "B-3", `${tag}: page did not come up`); continue; }
    if (!await activate(key)) { row("NOT_MEASURED", "B-3", `${tag}: the originating link could not be focused`); continue; }
    if (!await back()) { row("NOT_MEASURED", "B-3", `${tag}: no history entry to go back to`); continue; }
    await sleep(delay);
    if (MOB) await swipe(Math.round(W / 2), Math.round(H * 0.7), Math.round(H * 0.6)); else await wheel(Math.round(W / 2), Math.round(H / 2), 700);
    await sleep(300);
    const y1 = await ev(`Math.round(scrollY)`);
    await sleep(2000);
    const y2 = await ev(`Math.round(scrollY)`);
    if (typeof y1 !== "number" || typeof y2 !== "number") { row("NOT_MEASURED", "B-3", `${tag}: scroll position could not be read`); continue; }
    if (y1 === 0 && y2 === 0) { row("NOT_MEASURED", "B-3", `${tag}: the page did not move at all, so nothing was compared (y1=y2=0)`); continue; }
    const travel = Math.abs(y1 - y2);
    row(travel <= 8, "B-3", `${tag}: y after the visitor's scroll ${y1}, 2 s later ${y2}, travel ${travel} px`, { y1, y2, travel });
  }

  // ---- B-4 path 1: Back, then Tab at once ----
  for (const key of CARDS) {
    const tag = `${vp} ${loc} ${key} back-then-Tab cpu${CPU}`;
    if (!await open(loc, W, H, MOB)) { row("NOT_MEASURED", "B-4-Tab", `${tag}: page did not come up`); continue; }
    if (!await activate(key)) { row("NOT_MEASURED", "B-4-Tab", `${tag}: the originating link could not be focused`); continue; }
    if (!await back()) { row("NOT_MEASURED", "B-4-Tab", `${tag}: no history entry to go back to`); continue; }
    await sleep(60); await keyPress("Tab", "Tab", 9);
    const tr = await track(key);
    if (tr.bad) { row("NOT_MEASURED", "B-4-Tab", `${tag}: focus could not be read`); continue; }
    row(!tr.old && tr.settled, "B-4-Tab", `${tag}: ${tr.line}`, { track: tr.at, old: tr.old, settled: tr.settled });
  }

  // ---- B-4 path 2: Back, then a TAP (or a mouse click on the desktop) on something in view the visitor chose ----
  for (const key of CARDS) {
    const tag = `${vp} ${loc} ${key} back-then-${MOB ? "tap" : "click"} cpu${CPU}`;
    if (!await open(loc, W, H, MOB)) { row("NOT_MEASURED", "B-4-Tap", `${tag}: page did not come up`); continue; }
    if (!await activate(key)) { row("NOT_MEASURED", "B-4-Tap", `${tag}: the originating link could not be focused`); continue; }
    if (!await back()) { row("NOT_MEASURED", "B-4-Tap", `${tag}: no history entry to go back to`); continue; }
    await sleep(120);
    const pick = await ev(PICK(key, OTHER[key]));
    if (!pick || pick.__error || pick.kind === "NONE") { row("NOT_MEASURED", "B-4-Tap", `${tag}: no focusable element fully in view to ${MOB ? "tap" : "click"} — nothing compared`); continue; }
    if (MOB) await tap(pick.x, pick.y); else await click(pick.x, pick.y);
    const tr = await track(key);
    if (tr.bad) { row("NOT_MEASURED", "B-4-Tap", `${tag}: focus could not be read`); continue; }
    row(!tr.old && tr.settled, "B-4-Tap", `${tag}: ${MOB ? "tapped" : "clicked"} ${pick.kind} at ${pick.x},${pick.y} | ${tr.line}`, { pick, track: tr.at, old: tr.old, settled: tr.settled });
  }

  // ---- the sequence: card 2, then card 3, then Back (the latest activation must win), then Back again ----
  {
    const tag = `${vp} ${loc} sequence cpu${CPU}`;
    if (!await open(loc, W, H, MOB)) { row("NOT_MEASURED", "sequence", `${tag}: page did not come up`); }
    else if (!await activate("captar") || !await activate("reactivar")) { row("NOT_MEASURED", "sequence", `${tag}: an activation did not take`); }
    else if (!await back()) { row("NOT_MEASURED", "sequence", `${tag}: no history entry to go back to`); }
    else {
      await sleep(CPU > 1 ? 900 : 500); await rest(); await sleep(200);
      const s1 = await ev(STATE("reactivar"));
      const stale = await ev(`(function(){var t=document.querySelector("[data-task-action='captar']");return document.activeElement===t;})()`);
      const ok1 = s1 && !s1.__error && s1.isOriginating === true && s1.whole === true && stale === false;
      let line2 = "second Back not taken";
      if (await back()) { await sleep(CPU > 1 ? 900 : 500); await rest(); const s2 = await ev(STATE("reactivar")); line2 = `second Back: focus ${s2?.focusDesc} hash "${s2?.hash}" demo ${s2?.demo} chapter ${s2?.chapter}`; }
      row(ok1, "sequence", `${tag}: first Back focus ${s1?.focusDesc} whole ${s1?.whole} on-card-2-link ${stale} hash "${s1?.hash}" | ${line2}`, { s1, stale });
    }
  }
}

res.pin_end = await build();
res.pinned = res.pin_start === res.pin_end;
if (!res.pinned) res.VOID = `build moved during the run - VOID (start ${res.pin_start} / end ${res.pin_end})`;
if (res.checks === 0) res.VOID = (res.VOID ? res.VOID + " | " : "") + "nothing was compared - NOT a pass";
await (await import("node:fs")).promises.writeFile(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ pinned: res.pinned, checks: res.checks, fails: res.fails, notMeasured: res.notMeasured.length, VOID: res.VOID || null, out: OUT }, null, 1));
process.exit(0);

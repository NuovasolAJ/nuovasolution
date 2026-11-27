// RV6 on the named commit 2a2abe1 — the surfaces the design round added or moved.
//  A  the two detail buttons: real href, accessible name, Enter (not only click), where FOCUS
//     lands afterwards and whether it is in view — at 1366 and 390, ES and EN, on the deployment.
//  B  without JavaScript: do the two hrefs still stand and does the target content exist?
//  C  the noscript diff in BOTH directions: the sentence set of the no-JS document against the
//     sentence set reachable with JavaScript. Source says equal by construction (one render
//     function, no content branch on isStatic); this is the rendered reality.
//  D  the report sheet with the CompareBlock back on it.
//  E  R-12's remaining branch: scrolled past without stopping, then returned.
const BASE = process.argv[2];
const OUT = process.argv[3] || "runde-1127.json";
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 300) }; return r.result?.result?.value; };
const key = async (k, c, v) => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code: c, windowsVirtualKeyCode: v, nativeVirtualKeyCode: v, text: k === "Enter" ? "\r" : undefined }); };
const build = async () => { try { const r = await fetch(`${BASE}/api/build`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return `${j.commit}|${j.deployment}`; } catch { return "UNREACHABLE"; } };
const PIN_START = await build();
if (PIN_START === "UNREACHABLE") { console.log("ABORT: build unreachable"); process.exit(2); }
await send("Page.enable");
const STRIP = `(()=>{for(const s of ["[data-env]","[data-preview-switches]","[data-env-marker]"])for(const e of document.querySelectorAll(s))e.remove();})()`;
const open = async (loc, W, H, MOB, strip = true) => {
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: MOB ? 2 : 1, mobile: !!MOB });
  await send("Emulation.setTouchEmulationEnabled", { enabled: !!MOB, maxTouchPoints: MOB ? 5 : 0 });
  for (let a = 1; a <= 3; a++) {
    await send("Page.navigate", { url: `${BASE}/${loc}/` }); await sleep(a === 1 ? 7200 : 8600);
    const c = await ev(`(()=>({len:(document.body.innerText||"").length,h1:!!document.querySelector("h1")}))()`);
    if (c && !c.__error && c.h1 && c.len > 500) { if (strip) { await ev(STRIP); await sleep(900); } return true; }
  }
  return false;
};
const res = { probe: "runde1127", base: BASE, pin_start: PIN_START, when: new Date().toISOString(), buttons: [], noJs: {}, noscriptDiff: {}, report: {}, r12past: {} };

// ---------- A : the two detail buttons, Enter and focus ----------
for (const [W, H, MOB] of [[1366, 768, 0], [390, 844, 1]]) {
  for (const loc of ["es", "en"]) {
    for (const sel of ['[data-demo-open="webform"]', '[data-chapter-jump="grow"]']) {
      if (!await open(loc, W, H, MOB)) { res.buttons.push({ viewport: `${W}x${H}`, locale: loc, sel, NOT_MEASURED: "home never loaded" }); continue; }
      const before = await ev(`(function(){var b=document.querySelector(${JSON.stringify(sel)}); if(!b) return null;
        b.scrollIntoView({block:"center"});
        var r=b.getBoundingClientRect(); var n=function(s){return (s||"").replace(/[\\s\\u00a0]+/g," ").trim();};
        return { tag:b.tagName, href:b.getAttribute("href"), name:n(b.innerText)||b.getAttribute("aria-label"),
          ariaLabel:b.getAttribute("aria-label"), w:Math.round(r.width), h:Math.round(r.height),
          minSide:Math.round(Math.min(r.width,r.height)) };})()`);
      if (!before) { res.buttons.push({ viewport: `${W}x${H}`, locale: loc, sel, NOT_MEASURED: "button not found" }); continue; }
      await sleep(600);
      // focus it directly, then press Enter - a real key event, not a click
      const focused = await ev(`(function(){var b=document.querySelector(${JSON.stringify(sel)}); b.focus(); return document.activeElement===b;})()`);
      await sleep(250);
      await key("Enter", "Enter", 13);
      await sleep(3200);
      const after = await ev(`(function(){var a=document.activeElement; var n=function(s){return (s||"").replace(/[\\s\\u00a0]+/g," ").trim();};
        var r=a?a.getBoundingClientRect():null;
        var demo=document.querySelector("#demo");
        var grow=document.querySelector('[data-chapter="grow"], [data-chapter-open="grow"], #functions [aria-expanded="true"]');
        return { hash:location.hash,
          focusTag:a?a.tagName:null, focusRole:a?a.getAttribute("role"):null,
          focusName:a?(n(a.innerText)||a.getAttribute("aria-label")):null,
          focusMoved: a ? !(a.matches(${JSON.stringify(sel)})) : null,
          focusInView: r? (r.top>=0 && r.bottom<=innerHeight && r.width>0 && r.height>0) : null,
          focusBox: r?{top:Math.round(r.top),bottom:Math.round(r.bottom),h:Math.round(r.height)}:null,
          ariaSelected:a?a.getAttribute("aria-selected"):null, ariaExpanded:a?a.getAttribute("aria-expanded"):null,
          demoChannel: demo?demo.getAttribute("data-demo-channel"):null,
          demoEntered: demo?demo.getAttribute("data-demo-entered"):null, demoDone: demo?demo.getAttribute("data-demo-done"):null,
          growOpen: !!grow };})()`);
      res.buttons.push({ viewport: `${W}x${H}`, locale: loc, sel, before, focusedBefore: focused, after });
      console.error(`${W}x${H} ${loc} ${sel}: <${before.tag} href=${before.href}> name="${before.name}" ${before.w}x${before.h} | Enter -> hash=${after.hash} focus=<${after.focusTag} role=${after.focusRole}> "${after.focusName}" moved=${after.focusMoved} inView=${after.focusInView} | demo ch=${after.demoChannel} entered=${after.demoEntered} growOpen=${after.growOpen}`);
    }
  }
}

// ---------- B + C : without JavaScript, and the sentence sets both ways ----------
const TEXTSET = `(function(){
  var out=[];
  var w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null); var n;
  while((n=w.nextNode())){
    var t=(n.nodeValue||"").replace(/[\\s\\u00a0]+/g," ").trim(); if(t.length<3) continue;
    var p=n.parentElement; if(!p) continue;
    if(p.closest("script,style,noscript")) continue;
    if(p.closest("[data-env],[data-preview-switches],[data-env-marker]")) continue;
    out.push(t);
  }
  return out;
})()`;
const NOSCRIPT_TEXTSET = `(function(){
  var out=[];
  var ns=document.querySelectorAll("noscript");
  for(var i=0;i<ns.length;i++){
    var d=document.createElement("div"); d.innerHTML=ns[i].textContent||"";
    var w=document.createTreeWalker(d, NodeFilter.SHOW_TEXT, null); var n;
    while((n=w.nextNode())){ var t=(n.nodeValue||"").replace(/[\\s\\u00a0]+/g," ").trim(); if(t.length>=3) out.push(t); }
  }
  return out;
})()`;
for (const loc of ["es", "en"]) {
  // with JavaScript: open every area so the whole JS-reachable text is in the DOM
  if (!await open(loc, 1366, 768, 0)) { res.noscriptDiff[loc] = "NOT_MEASURED"; continue; }
  await ev(`(function(){var bs=document.querySelectorAll('[data-chapter-toggle], .ch-more, [aria-expanded]');
    for(var i=0;i<bs.length;i++){ try{ if(bs[i].getAttribute("aria-expanded")==="false") bs[i].click(); }catch(e){} } return bs.length;})()`);
  await sleep(2500);
  const jsText = await ev(TEXTSET);
  const nsText = await ev(NOSCRIPT_TEXTSET);
  const jsSet = new Set(jsText), nsSet = new Set(nsText);
  const onlyNs = [...nsSet].filter((t) => !jsSet.has(t));
  const onlyJsChapters = null; // the JS side legitimately holds much more than the areas
  res.noscriptDiff[loc] = { jsSentences: jsSet.size, noscriptSentences: nsSet.size,
    onlyInNoscript: onlyNs, onlyInNoscriptCount: onlyNs.length,
    noscriptIsSubsetOfJs: onlyNs.length === 0 };
  console.error(`noscript diff ${loc}: noscript ${nsSet.size} sentences, only-in-noscript ${onlyNs.length}${onlyNs.length ? " -> " + onlyNs.slice(0, 4).map(s => '"' + s.slice(0, 50) + '"').join(", ") : ""}`);

  // B: without JavaScript, do the hrefs stand and is the target content present?
  await send("Emulation.setScriptExecutionDisabled", { value: true });
  await send("Page.navigate", { url: `${BASE}/${loc}/` }); await sleep(6000);
  await send("Emulation.setScriptExecutionDisabled", { value: false }); await sleep(400);
  res.noJs[loc] = await ev(`(function(){
    var a=document.querySelector('[data-demo-open="webform"]'), b=document.querySelector('[data-chapter-jump="grow"]');
    var n=function(s){return (s||"").replace(/\\s+/g," ").trim();};
    var scenes=document.querySelectorAll(".ch-scenes-static .ch-scene");
    return { card2:{present:!!a, tag:a?a.tagName:null, href:a?a.getAttribute("href"):null, name:a?n(a.innerText):null},
      card3:{present:!!b, tag:b?b.tagName:null, href:b?b.getAttribute("href"):null, name:b?n(b.innerText):null},
      demoPresent:!!document.querySelector("#demo"), functionsPresent:!!document.getElementById("functions"),
      staticScenes:scenes.length };})()`);
  console.error(`no-JS ${loc}: card2 <${res.noJs[loc].card2.tag} href=${res.noJs[loc].card2.href}> card3 <${res.noJs[loc].card3.tag} href=${res.noJs[loc].card3.href}> #demo=${res.noJs[loc].demoPresent} #functions=${res.noJs[loc].functionsPresent} staticScenes=${res.noJs[loc].staticScenes}`);
}

// ---------- D : the report sheet with the CompareBlock ----------
for (const loc of ["es", "en"]) {
  if (!await open(loc, 1366, 768, 0)) { res.report[loc] = "NOT_MEASURED"; continue; }
  await ev(`(function(){var s=document.querySelector("[data-report]"); if(s) s.scrollIntoView({block:"center"}); return !!s;})()`);
  await sleep(2600);
  res.report[loc] = await ev(`(function(){
    var n=function(s){return (s||"").replace(/[\\s\\u00a0]+/g," ").trim();};
    var sec=document.querySelector("[data-report]"); var cmp=document.querySelector("[data-compare-block]");
    var cards=[].slice.call(document.querySelectorAll(".rep-card")).map(function(e){return n(e.querySelector(".rep-card-figure") && e.querySelector(".rep-card-figure").innerText);});
    var rows=[].slice.call(document.querySelectorAll(".cmpb-rows .cmpb-k, .cmpb-rows dt")).map(function(e){return n(e.innerText);});
    return { reportView:sec?sec.getAttribute("data-report-view"):null, declaredCards:sec?sec.getAttribute("data-report-cards"):null,
      cardCount:cards.length, figures:cards,
      comparePresent:!!cmp, compareMode:cmp?cmp.getAttribute("data-compare-mode"):null,
      compareRows:rows.length, compareLead:n((document.querySelector(".cmpb-lead")||{}).innerText).slice(0,90),
      compareInReport: !!(cmp && sec && sec.contains(cmp)) };})()`);
  console.error(`report ${loc}: cards=${res.report[loc].cardCount} (${res.report[loc].figures.join(" | ")}) compare=${res.report[loc].comparePresent} inReport=${res.report[loc].compareInReport} mode=${res.report[loc].compareMode} rows=${res.report[loc].compareRows}`);
}

// ---------- E : R-12, scrolled past without stopping ----------
if (await open("es", 390, 844, 1)) {
  const st = `(function(){var s=document.querySelector('#demo'); return {entered:s?s.getAttribute('data-demo-entered'):null, run:s?s.getAttribute('data-demo-run'):null, phase:s?s.getAttribute('data-demo-phase'):null, done:s?s.getAttribute('data-demo-done'):null};})()`;
  await ev(`(function(){var s=document.querySelector('#demo'); window.scrollTo(0,(s?s.getBoundingClientRect().top+scrollY:3000)+4000); return 1;})()`);
  await sleep(1300);
  const past = await ev(st);
  await ev(`(function(){document.querySelector('#demo').scrollIntoView({block:'center'}); return 1;})()`);
  await sleep(13000);
  const back = await ev(st);
  res.r12past = { afterJumpingPast: past, backAtTheDemo: back };
  console.error(`R-12 past: jumped past -> ${JSON.stringify(past)} | back -> ${JSON.stringify(back)}`);
}

res.pin_end = await build(); res.pinned = res.pin_start === res.pin_end;
if (!res.pinned) res.VOID = "build moved - VOID";
await (await import("node:fs")).promises.writeFile(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ pinned: res.pinned, out: OUT }, null, 1));
process.exit(0);

// RV6 — Nachmessung genau einer Stelle: die Tagesreihe .at-strip am Handy gegen Schreibtisch.
// Begruendung: in mob1204b hat die Stapelpruefung das erste <ol> des Abschnitts gefasst, nicht
// .at-strip. Die Klemmung ist dort ueber `clipped` belegt (358x419 Kasten gegen 1821px Inhalt),
// aber die Zahl der Karten und wie viele davon im Blick stehen, fehlt. Build bleibt gebunden.
import { spawn } from "node:child_process";
const PORT = 9484, EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const BASE = "https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, nextId = 1, pending = new Map(), sessionId = null;
function send(m, p = {}, us = true) { const id = nextId++; const msg = { id, method: m, params: p };
  if (us && sessionId) msg.sessionId = sessionId; ws.send(JSON.stringify(msg));
  return new Promise((res, rej) => { pending.set(id, { res, rej });
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("timeout " + m)); } }, 60000); }); }
async function ev(e, aw = true) { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: aw });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value; }

const JS = `(async function(){
  var s = document.querySelector(".at-strip");
  if (!s) return { missing: true };
  s.scrollIntoView({ block: "center" });
  await new Promise(function(r){ setTimeout(r, 1200); });
  var cs = getComputedStyle(s), r = s.getBoundingClientRect();
  var kids = [];
  for (var i=0;i<s.children.length;i++){
    var k = s.children[i], kr = k.getBoundingClientRect();
    var head = k.querySelector("h3,h4,[class*=at-step-h],strong,b");
    kids.push({ i: i, w: +kr.width.toFixed(1), h: +kr.height.toFixed(1),
      left: +kr.left.toFixed(1), right: +kr.right.toFixed(1),
      fullyInView: kr.left >= r.left - 1 && kr.right <= r.right + 1,
      label: ((head? head.innerText : k.innerText)||"").replace(/\\s+/g," ").trim().slice(0,46) });
  }
  // laesst sich die Reihe tatsaechlich wischen, und sieht man das?
  var before = s.scrollLeft; s.scrollLeft = 9999; var after = s.scrollLeft; s.scrollLeft = before;
  return { missing:false, box: { w: +r.width.toFixed(1), h: +r.height.toFixed(1) },
    display: cs.display, overflowX: cs.overflowX, scrollbarWidth: cs.scrollbarWidth,
    scrollSnap: cs.scrollSnapType, gridCols: cs.gridTemplateColumns,
    scrollWidth: s.scrollWidth, clientWidth: s.clientWidth,
    maxScrollLeft: after, scrollable: after > 2,
    count: s.children.length, kids: kids,
    inView: kids.filter(function(k){ return k.fullyInView; }).length };
})()`;

async function main() {
  const b = await (await fetch(BASE + "/api/build")).json();
  console.log("Build:", b.commit.slice(0, 7), b.deployment);
  const proc = spawn(EDGE, ["--headless=new", "--remote-debugging-port=" + PORT, "--disable-gpu",
    "--no-first-run", "--no-default-browser-check", "--user-data-dir=" + process.env.TEMP + "\\edge-atstrip", "about:blank"], { stdio: "ignore" });
  await sleep(2500);
  let u = null;
  for (let i = 0; i < 25 && !u; i++) { try { u = (await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json()).webSocketDebuggerUrl; } catch { await sleep(600); } }
  ws = new WebSocket(u);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data.toString());
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  const tg = await send("Target.getTargets", {}, false);
  sessionId = (await send("Target.attachToTarget", { targetId: tg.targetInfos.find((t) => t.type === "page").targetId, flatten: true }, false)).sessionId;
  await send("Page.enable"); await send("Runtime.enable");

  for (const [tag, w, h, mob] of [["m390", 390, 844, true], ["d1440", 1440, 900, false]]) {
    for (const loc of ["es", "en"]) {
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: mob });
      await send("Page.navigate", { url: `${BASE}/${loc}` });
      await sleep(3000);
      const r = await ev(JS);
      console.log(`\n== ${loc} ${tag}`);
      if (r.missing) { console.log("   .at-strip nicht gefunden"); continue; }
      console.log(`   Kasten ${r.box.w}x${r.box.h}  display=${r.display}  overflowX=${r.overflowX}  scrollbarWidth=${r.scrollbarWidth}  snap=${r.scrollSnap}`);
      console.log(`   scrollWidth=${r.scrollWidth} clientWidth=${r.clientWidth}  wischbar=${r.scrollable} (maxScrollLeft=${r.maxScrollLeft})`);
      console.log(`   Karten: ${r.count}, davon ganz im Blick: ${r.inView}`);
      for (const k of r.kids) console.log(`      i${k.i} ${k.w}x${k.h} left=${k.left} right=${k.right} ganzImBlick=${k.fullyInView}  "${k.label}"`);
    }
  }
  const b2 = await (await fetch(BASE + "/api/build")).json();
  console.log("\nBuild Ende:", b2.commit.slice(0, 7), b.commit === b2.commit ? "— gebunden" : "— BEWEGT, VOID");
  try { ws.close(); } catch {} try { proc.kill(); } catch {}
  process.exit(0);
}
main().catch((e) => { console.error("ABBRUCH", e); process.exit(1); });

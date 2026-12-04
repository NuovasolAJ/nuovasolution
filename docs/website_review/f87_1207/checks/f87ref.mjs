// RV6 — F87: Ausgangszustand der Tagesreihe .at-strip VOLLSTAENDIG festhalten, solange 3446b18
// erreichbar ist. Grund: der Maßstab fuer den Montagsbau verlangt "Reihenfolge unveraendert" und
// "nichts verloren". Beides ist nur pruefbar gegen gemessene Vergleichswerte, und die sterben mit
// dem naechsten Push. (Lehre vom 04.12. vormittags: aus Prosa laesst sich kein Vergleich fuehren.)
// Erfasst je Route/Breite: Behaelter, Kartenzahl, je Karte die VOLLE Textfassung und die Geometrie.
// Aufruf: node f87ref.mjs <outJson>
import { writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
const PORT = 9485, EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const BASE = "https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app";
const OUT = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, nextId = 1, pending = new Map(), sessionId = null;
function send(m, p = {}, us = true) { const id = nextId++; const msg = { id, method: m, params: p };
  if (us && sessionId) msg.sessionId = sessionId; ws.send(JSON.stringify(msg));
  return new Promise((res, rej) => { pending.set(id, { res, rej });
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("timeout " + m)); } }, 60000); }); }
async function ev(e, aw = true) { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: aw });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value; }

// content-visibility: auto — der Abschnitt MUSS im Blick stehen, sonst sind Text und Hoehe ungueltig.
const JS = `(async function(){
  var s = document.querySelector(".at-strip");
  if (!s) return { missing: true };
  s.scrollIntoView({ block: "center" });
  await new Promise(function(r){ setTimeout(r, 1300); });
  var cs = getComputedStyle(s), r = s.getBoundingClientRect();
  var sec = s.closest("section");
  var kids = [];
  for (var i=0;i<s.children.length;i++){
    var k = s.children[i], kr = k.getBoundingClientRect(), kc = getComputedStyle(k);
    kids.push({ i: i,
      full: (k.textContent||"").replace(/\\s+/g," ").trim(),
      rendered: (k.innerText||"").replace(/\\s+/g," ").trim(),
      w: +kr.width.toFixed(2), h: +kr.height.toFixed(2),
      left: +kr.left.toFixed(2), right: +kr.right.toFixed(2), top: +kr.top.toFixed(2),
      position: kc.position, snapAlign: kc.scrollSnapAlign,
      fullyInBox: kr.left >= r.left - 1 && kr.right <= r.right + 1 });
  }
  var before = s.scrollLeft; s.scrollLeft = 99999; var maxLeft = s.scrollLeft; s.scrollLeft = before;
  var de = document.documentElement;
  return { missing:false,
    section: sec? { id: sec.id||null, cls: String(sec.className).slice(0,60), contentVisibility: getComputedStyle(sec).contentVisibility } : null,
    box: { w: +r.width.toFixed(2), h: +r.height.toFixed(2) },
    display: cs.display, overflowX: cs.overflowX, scrollbarWidth: cs.scrollbarWidth,
    scrollSnapType: cs.scrollSnapType, gridTemplateColumns: cs.gridTemplateColumns, gap: cs.gap,
    scrollWidth: s.scrollWidth, clientWidth: s.clientWidth, maxScrollLeft: maxLeft,
    swipeable: maxLeft > 2,
    count: s.children.length,
    fullyInBox: kids.filter(function(k){ return k.fullyInBox; }).length,
    kids: kids,
    pageScrollWidth: de.scrollWidth, innerWidth: window.innerWidth,
    pageOverflow: Math.max(0, de.scrollWidth - window.innerWidth) };
})()`;

async function main() {
  const b1 = await (await fetch(BASE + "/api/build")).json();
  console.log("Build Anfang:", b1.commit.slice(0, 7), b1.deployment);
  const proc = spawn(EDGE, ["--headless=new", "--remote-debugging-port=" + PORT, "--disable-gpu",
    "--no-first-run", "--no-default-browser-check", "--user-data-dir=" + process.env.TEMP + "\\edge-f87ref", "about:blank"], { stdio: "ignore" });
  await sleep(2500);
  let u = null;
  for (let i = 0; i < 25 && !u; i++) { try { u = (await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json()).webSocketDebuggerUrl; } catch { await sleep(600); } }
  if (!u) { proc.kill(); throw new Error("Edge nicht erreichbar"); }
  ws = new WebSocket(u);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data.toString());
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  const tg = await send("Target.getTargets", {}, false);
  sessionId = (await send("Target.attachToTarget", { targetId: tg.targetInfos.find((t) => t.type === "page").targetId, flatten: true }, false)).sessionId;
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");

  const rows = [];
  // Handybreiten zuerst (stehende RV6-Regel)
  for (const W of [{ tag: "m390", w: 390, h: 844, mobile: true }, { tag: "d1440", w: 1440, h: 900, mobile: false }]) {
    for (const path of ["/es", "/en", "/es/rundgang"]) {
      await send("Emulation.setDeviceMetricsOverride", { width: W.w, height: W.h, deviceScaleFactor: 1, mobile: W.mobile });
      await send("Emulation.setTouchEmulationEnabled", { enabled: W.mobile });
      await send("Network.clearBrowserCache");
      await send("Page.navigate", { url: BASE + path });
      await sleep(3200);
      const r = await ev(JS);
      rows.push({ path, width: W.tag, ...r });
      if (r.missing) { console.log(`${path} ${W.tag}: .at-strip NICHT GEFUNDEN`); continue; }
      console.log(`${path} ${W.tag}: ${r.display} overflowX=${r.overflowX} snap=${r.scrollSnapType} | Kasten ${r.box.w}x${r.box.h} | scrollW ${r.scrollWidth}/client ${r.clientWidth} maxLeft ${r.maxScrollLeft} | Karten ${r.count}, ganz im Kasten ${r.fullyInBox} | Seitenueberlauf ${r.pageOverflow}`);
    }
  }
  const b2 = await (await fetch(BASE + "/api/build")).json();
  const pinned = b1.commit === b2.commit && b1.deployment === b2.deployment;
  console.log("Build Ende:", b2.commit.slice(0, 7), pinned ? "— gebunden" : "— BEWEGT, VOID");
  writeFileSync(OUT, JSON.stringify({ what: "F87 Ausgangszustand .at-strip", probe: "f87ref.mjs",
    when: new Date().toISOString(), base: BASE, buildStart: b1, buildEnd: b2, pinned, rows }, null, 1));
  try { ws.close(); } catch {} try { proc.kill(); } catch {}
  await sleep(300); process.exit(0);
}
main().catch((e) => { console.error("ABBRUCH", e); process.exit(1); });

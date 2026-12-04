// Diagnose: schaltet der Rise-Reveal in beide Richtungen? Liest #plans an drei Scrollstaenden.
import { spawn } from "node:child_process";
const PORT = 9482, EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const BASE = "https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, nextId = 1, pending = new Map(), sessionId = null;
function send(method, params = {}, useSession = true) {
  const id = nextId++; const msg = { id, method, params };
  if (useSession && sessionId) msg.sessionId = sessionId;
  ws.send(JSON.stringify(msg));
  return new Promise((res, rej) => { pending.set(id, { res, rej });
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("timeout " + method)); } }, 60000); });
}
async function ev(expr, aw = true) {
  const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: aw });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
}
const probe = `(function(){
  var s=document.querySelector("#plans");
  var r=s.getBoundingClientRect();
  var inner=s.querySelector("*");
  var cs=getComputedStyle(s);
  // ein Kind, das der Reveal typischerweise anfasst
  var rise=s.querySelector("[class*=rise],[class*=Rise],[data-reveal],[style*=opacity]");
  return { scrollY: Math.round(window.scrollY), top: Math.round(r.top), h: Math.round(r.height),
    chars: (s.innerText||"").trim().length,
    secVis: cs.visibility, secOpacity: cs.opacity, secDisplay: cs.display, secCV: cs.contentVisibility,
    firstChild: inner? { sel: inner.tagName+"."+String(inner.className).slice(0,40),
      vis: getComputedStyle(inner).visibility, op: getComputedStyle(inner).opacity,
      cv: getComputedStyle(inner).contentVisibility, tr: getComputedStyle(inner).transform } : null,
    riseSel: rise? rise.tagName+"."+String(rise.className).slice(0,50) : null,
    textContentLen: (s.textContent||"").trim().length };
})()`;
async function main() {
  const proc = spawn(EDGE, ["--headless=new", "--remote-debugging-port=" + PORT, "--disable-gpu",
    "--no-first-run", "--no-default-browser-check", "--user-data-dir=" + process.env.TEMP + "\\edge-diag", "about:blank"], { stdio: "ignore" });
  await sleep(2500);
  let wsUrl = null;
  for (let i = 0; i < 25 && !wsUrl; i++) { try { const j = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); wsUrl = j.webSocketDebuggerUrl; } catch { await sleep(600); } }
  ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data.toString());
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  const t = await send("Target.getTargets", {}, false);
  const pg = t.targetInfos.find((x) => x.type === "page");
  sessionId = (await send("Target.attachToTarget", { targetId: pg.targetId, flatten: true }, false)).sessionId;
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send("Page.navigate", { url: BASE + "/es" });
  await sleep(3500);

  console.log("A) ganz oben, ohne Durchlauf:");
  console.log("  ", JSON.stringify(await ev(probe, false)));

  console.log("\nB) #plans in den Blick gescrollt, 2,5 s:");
  await ev(`(async function(){ document.querySelector("#plans").scrollIntoView({block:"center"});
    await new Promise(r=>setTimeout(r,2500)); return 1; })()`);
  console.log("  ", JSON.stringify(await ev(probe, false)));

  console.log("\nC) danach zurueck nach ganz oben, 1 s:");
  await ev(`(async function(){ window.scrollTo(0,0); await new Promise(r=>setTimeout(r,1000)); return 1; })()`);
  console.log("  ", JSON.stringify(await ev(probe, false)));

  console.log("\nD) body.innerText Laenge in den drei Staenden:");
  const bodyAt = async (label, js) => { await ev(js); const n = await ev(`(document.body.innerText||"").replace(/\\s+/g," ").trim().length`, false); console.log("   " + label + ": " + n); };
  await bodyAt("oben", `(async function(){ window.scrollTo(0,0); await new Promise(r=>setTimeout(r,800)); return 1; })()`);
  await bodyAt("nach abgewartetem Durchlauf, am Ende stehend", `(async function(){
    var step=Math.round(innerHeight*0.6), y=0, g=0;
    while (y < document.documentElement.scrollHeight && g<120){ window.scrollTo(0,y); await new Promise(r=>setTimeout(r,260)); y+=step; g++; }
    await new Promise(r=>setTimeout(r,600)); return g; })()`);
  await bodyAt("danach zurueck nach oben", `(async function(){ window.scrollTo(0,0); await new Promise(r=>setTimeout(r,900)); return 1; })()`);

  try { ws.close(); } catch {}
  try { proc.kill(); } catch {}
  process.exit(0);
}
main().catch((e) => { console.error("ABBRUCH", e); process.exit(1); });

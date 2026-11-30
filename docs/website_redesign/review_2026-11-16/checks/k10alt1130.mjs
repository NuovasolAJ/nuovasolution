// RV6 — K-10 EN, cleanly: clear the probe browser's cookies first (a stub session was set for K-14 and I do
// not want it colouring the public FAQ), then ONE navigation, one click, and BOTH questions answered in ONE
// evaluation: is the new English line there, and is the old one (read from 6129177's faq.ts) gone?
const BASE = process.argv[2], OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import { writeFileSync } from "node:fs";
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const t = list.find((x) => x.type === "page");
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 300) };
  return r.result?.result?.value; };
const build = async () => { const r = await fetch(`${BASE}/api/build`); const j = await r.json(); return `${j.commit}|${j.deployment}`; };

const P1 = await build();
await send("Page.enable");
await send("Network.enable");
await send("Network.clearBrowserCookies");
await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `${BASE}/en/faq` });
await sleep(6000);

const EXPR = `(async function(){
  function norm(s){
    return String(s == null ? "" : s)
      .split("\\u00a0").join(" ")
      .split("\\u2019").join("'")
      .split("\\u2018").join("'")
      .replace(new RegExp("[ \\\\t\\\\r\\\\n]+", "g"), " ")
      .trim().toLowerCase();
  }
  var buttons = [].slice.call(document.querySelectorAll("button,summary,[role=button]"));
  var labels = buttons.map(function(e){ return norm(e.textContent); });
  var want = "if i enter my opening hours";
  var idx = -1;
  for (var i = 0; i < labels.length; i++) { if (labels[i].indexOf(want) !== -1) { idx = i; break; } }
  if (idx === -1) return { clicked: false, buttonCount: buttons.length, labels: labels.slice(0, 40) };
  buttons[idx].scrollIntoView({ block: "center" });
  buttons[idx].click();
  await new Promise(function(r){ setTimeout(r, 1500); });
  var body = norm(document.body.textContent);
  var NEW = norm("A reply to a message goes out when it arrives, at any hour. Your hours count for the reminders to your team and, on the phone, they steer the assistant.");
  var OLD = norm("In messages, no: a text enquiry is answered whenever it arrives. On the phone, your hours steer the assistant.");
  return { clicked: true, label: buttons[idx].textContent.trim().slice(0, 80),
    expanded: buttons[idx].getAttribute("aria-expanded"),
    newFull: body.indexOf(NEW) !== -1,
    newFragment: body.indexOf(norm("Your hours count for the reminders to your team")) !== -1,
    oldFull: body.indexOf(OLD) !== -1,
    oldFragment1: body.indexOf(norm("In messages, no")) !== -1,
    oldFragment2: body.indexOf(norm("your hours steer the assistant")) !== -1,
    bodyLen: body.length };
})()`;

const res = await ev(EXPR);
if (res && res.clicked) {
  const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  if (r.result?.data) writeFileSync(`${OUTDIR}/K-K-10-alt-en-1366.png`, Buffer.from(r.result.data, "base64"));
}
const P2 = await build();
const out = { probe: "k10en3", base: BASE, pin_start: P1, pin_end: P2, pinned: P1 === P2, when: new Date().toISOString(), res };
writeFileSync(`${OUTDIR}/k10-alt-en-9bc3ed7.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
ws.close();

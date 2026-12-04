// RV6 — Copy's condition F20 alongside K-18, second and valid run. The first run was wrong twice over, both my own fault:
//   (1) I looked for 11:31 -> 11:33 on the e-mail tab; that story (Sofia, a rental) belongs to the WEBFORM channel. The
//       e-mail channel is Carmen Ortega, 11:24 -> 11:25.
//   (2) I searched at 1366 px and found only the `.m-only` copy of the claim, which is display:none there - so "not
//       visible" said nothing about the desktop copy.
// What is checked now: at BOTH widths, every element carrying "2 minutos" / "2 minutes", with its visibility after being
// scrolled into view; and the times the e-mail surface really depicts, after its tab is opened and its run has finished.
// Usage: node f20b.mjs <base> <outfile>
const BASE = process.argv[2], OUT = process.argv[3];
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
const PIN_START = await build();
await send("Page.enable"); await send("Network.enable");

const NEEDLE = { es: "2 minutos", en: "2 minutes" };
const FIND = (needle) => `(function(){
  var n = ${JSON.stringify(needle)}.toLowerCase();
  function norm(s){ return (s || "").replace(/\\s+/g, " ").trim(); }
  var all = document.querySelectorAll("body *"); var out = [];
  for (var i = 0; i < all.length; i++) { var e = all[i]; if (norm(e.textContent).toLowerCase().indexOf(n) === -1) continue;
    var deeper = false; for (var j = 0; j < e.children.length; j++) if (norm(e.children[j].textContent).toLowerCase().indexOf(n) !== -1) { deeper = true; break; }
    if (deeper) continue;
    try { e.scrollIntoView({ block: "center", behavior: "instant" }); } catch (x) {}
    var r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    var op = parseFloat(cs.opacity); if (isNaN(op)) op = 1; var p = e.parentElement;
    while (p && p !== document.documentElement) { var o = parseFloat(getComputedStyle(p).opacity); if (!isNaN(o)) op = Math.min(op, o); p = p.parentElement; }
    out.push({ text: norm(e.textContent).slice(0, 120), cls: String(e.className).slice(0, 40), display: cs.display,
      visible: r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" && op > 0.05, opacity: +op.toFixed(2) });
  }
  return out;
})()`;

const MAILTIMES = `(function(){
  var root = document.querySelector("[data-demo-phase]");
  var txt = (root.textContent || "").replace(/\\s+/g, " ");
  var times = txt.match(/\\b[0-9]{1,2}:[0-9]{2}\\b/g) || [];
  var seen = []; for (var i = 0; i < times.length; i++) if (seen.indexOf(times[i]) === -1) seen.push(times[i]);
  return { channel: root.getAttribute("data-demo-channel"), phase: root.getAttribute("data-demo-phase"), done: root.getAttribute("data-demo-done"), times: seen };
})()`;

const rows = [];
for (const [w, h] of [[390, 844], [1366, 768]]) for (const loc of ["es", "en"]) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await send("Page.navigate", { url: `${BASE}/${loc}` });
  await sleep(5000);
  const claim = await ev(FIND(NEEDLE[loc]));
  await ev(`(function(){ var b = document.querySelector('[data-demo-tab="email"]'); if (!b) return false; b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true; })()`);
  await sleep(10000);
  const mail = await ev(MAILTIMES);
  const anyVisible = Array.isArray(claim) && claim.some((c) => c.visible);
  rows.push({ viewport: `${w}x${h}`, locale: loc, needle: NEEDLE[loc], claimHits: claim, claimVisible: anyVisible, mail,
    verdict: anyVisible ? "JA" : "NEIN" });
  console.error(`${loc} ${w}x${h}: "${NEEDLE[loc]}" hits=${Array.isArray(claim) ? claim.length : "?"} visible=${anyVisible} | email surface times ${JSON.stringify(mail.times)} (phase ${mail.phase}, done ${mail.done}) -> ${anyVisible ? "JA" : "NEIN"}`);
  if (Array.isArray(claim)) for (const c of claim) console.error(`    [${c.visible ? "visible" : "hidden "}] ${c.display} .${c.cls} :: ${c.text}`);
}
const PIN_END = await build();
const out = { probe: "f20b-1204", base: BASE,
  condition: "only the WhatsApp demonstration became faster; the e-mail promise (about 2 minutes) stays on the page and is visible (Copy F20, Audit 04.12.)",
  note: "the e-mail channel depicts Carmen Ortega 11:24 -> 11:25; the 11:31 -> 11:33 pair belongs to the webform channel",
  pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(),
  verdict: PIN_START !== PIN_END ? "VOID (build moved)" : rows.every((r) => r.verdict === "JA") ? "JA" : "NEIN", rows };
writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, verdict: out.verdict }, null, 1));
ws.close();

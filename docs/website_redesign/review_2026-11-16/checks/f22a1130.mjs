// RV6, 30.11.2026 — F22a on the frozen state: does the hero's MAIN ACTION sit above the fold at 1366x768, ES and EN?
// This is NOT a new grading run. The figures were already measured on 29.11. (falz-6129177.json, rows 1366x768 es/en,
// fields with_main / without_main). Audit asked for the row AND a picture; this probe re-reads the same number and
// takes the picture beside it, so the number in the report and the number in the image are from one navigation.
//
// The measured element is [data-hero-cta="task"] — the hero's own main action. NOT the header button: on 16.11. my
// first F22a run grabbed the header button at y = 14 and got the answer wrong. The element's text is recorded with
// every figure so the reader can see which button was measured.
//
// Headroom = fold (768) - the element's lower edge. Positive = above the fold. Two cases per language:
//   WITH the preview furniture (what the owner sees in the protected preview) and WITHOUT it (what a released build serves).
// Build pinned at the start and at the end; if it moves, the run is void.
const BASE = process.argv[2];
const OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const W = 1366, H = 768;
import { writeFileSync } from "node:fs";

const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const target = list.find((t) => t.type === "page");
if (!target) { console.log("ABORT: no page target"); process.exit(2); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => {
  const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 300) };
  return r.result?.result?.value;
};
const build = async () => { try { const r = await fetch(`${BASE}/api/build`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return `${j.commit}|${j.deployment}|${j.env}|${j.mode}`; } catch { return "UNREACHABLE"; } };

const PIN_START = await build();
if (PIN_START === "UNREACHABLE") { console.log("ABORT: build endpoint unreachable - NOT a pass"); process.exit(2); }
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });

// the hero's own main action, never the header: measured by its own data attribute, text recorded beside the figure
const READ = `(function(){
  var fold = ${H};
  var cta = document.querySelector('[data-hero-cta="task"]');
  var furniture = [].slice.call(document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]"));
  var fh = 0; furniture.forEach(function(e){ var r = e.getBoundingClientRect(); if (r.height > fh) fh = r.height; });
  if (!cta) return { found: false, furniturePx: Math.round(fh), furnitureNodes: furniture.length };
  var r = cta.getBoundingClientRect();
  return { found: true, text: (cta.textContent || "").trim().slice(0, 60), tag: cta.tagName,
    href: cta.getAttribute("href") || "", top: Math.round(r.top), bottom: Math.round(r.bottom),
    w: Math.round(r.width), h: Math.round(r.height), headroom: Math.round(fold - r.bottom),
    aboveFold: r.bottom <= fold, scrollY: Math.round(scrollY),
    furniturePx: Math.round(fh), furnitureNodes: furniture.length };
})()`;
const STRIP = `(function(){var n=document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]");var c=n.length;n.forEach(function(e){e.remove()});return c;})()`;

const shot = async (name) => {
  const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  const b64 = r.result?.data; if (!b64) { console.error("no screenshot for " + name); return null; }
  writeFileSync(`${OUTDIR}/${name}`, Buffer.from(b64, "base64"));
  return name;
};

const rows = [];
for (const loc of ["es", "en"]) {
  await send("Page.navigate", { url: `${BASE}/${loc}` });
  await sleep(4500);
  await ev("window.scrollTo(0,0)"); await sleep(400);
  const withF = await ev(READ);
  const imgWith = await shot(`F22a-6129177-${loc}-1366x768-with-preview-band.png`);
  const removed = await ev(STRIP); await sleep(600);
  await ev("window.scrollTo(0,0)"); await sleep(400);
  const withoutF = await ev(READ);
  const imgWithout = await shot(`F22a-6129177-${loc}-1366x768-without-preview-band.png`);
  rows.push({ locale: loc, viewport: `${W}x${H}`, removedNodes: removed, with: withF, without: withoutF, images: { with: imgWith, without: imgWithout } });
  console.error(`${loc} 1366x768: WITH band headroom ${withF.headroom} px (bottom ${withF.bottom}/${H}, band ${withF.furniturePx} px) | WITHOUT band headroom ${withoutF.headroom} px (bottom ${withoutF.bottom}/${H}) | button "${withF.text}"`);
}
const PIN_END = await build();
const pinned = PIN_START === PIN_END && PIN_START !== "UNREACHABLE";
const verdict = rows.every((r) => r.with.found && r.without.found && r.with.aboveFold && r.without.aboveFold);
const out = { probe: "f22a1130", base: BASE, question: "F22a: hero main action [data-hero-cta=task] above the fold at 1366x768, ES and EN?", pin_start: PIN_START, pin_end: PIN_END, pinned, when: new Date().toISOString(), aboveFoldEverywhere: pinned ? verdict : null, rows };
writeFileSync(`${OUTDIR}/f22a-6129177-1130.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned, aboveFoldEverywhere: out.aboveFoldEverywhere, pin: PIN_START }, null, 1));
ws.close();

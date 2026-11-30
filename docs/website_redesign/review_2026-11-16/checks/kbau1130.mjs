// RV6, 30.11.2026 — the K check on 9bc3ed7 / dpl_ASMhkMsnnRPYiDbLwkepCreZScS2.
// For each of Copy's fourteen points, AT THE PLACE A VISITOR SEES IT (Redesign's list 1ca6b7b): is the new
// line there and actually visible, and is the old line gone from the whole DOM of that page?
//   visible = the node has a box, is not display:none / visibility:hidden, opacity > 0, and its text matches.
//   gone    = the old wording appears nowhere in document.body.textContent, hidden parts included.
// A point whose place cannot be reached is reported as UNCHECKED with the reason - never as a pass.
// Build read at the start and at the end; if it moves, the run is void. Read-only, nothing is changed.
const BASE = process.argv[2], OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import { writeFileSync } from "node:fs";

const N = (s) => (s || "").replace(/[  ]/g, " ").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();

// id, page, widths, locales, how to get there, the node to read, the new text, the old text
const K = [
  { id: "K-1", page: "/faq", widths: [1366, 390], open: { es: "¿Responde de noche y los fines de semana?", en: "Does it answer at night and at weekends?" },
    neu: { es: "En nuestra agencia, por email tarda unos 2 minutos y por WhatsApp, el mismo minuto.", en: "In our agency it takes about 2 minutes by email and the same minute on WhatsApp." },
    alt: { es: "No prometemos un número de minutos porque no lo medimos", en: "We do not promise a number of minutes" } },
  { id: "K-2", page: "/faq", widths: [1366, 390], open: { es: "¿Tengo que hablar antes con un comercial?", en: "Do I have to talk to a salesperson first?" },
    neu: { es: "No hace falta una llamada comercial: pides la prueba de Essential y te escribimos para activarla contigo.", en: "You don't need a sales call: you request the Essential trial and we write to you to set it up with you." },
    alt: { es: "No. Puedes empezar por tu cuenta.", en: "No. You can start on your own." } },
  { id: "K-3a", page: "/", widths: [1366], sel: "#start",
    neu: { es: "Las consultas en español reciben respuesta, y todas quedan en su ficha, con su prioridad y su motivo.", en: "Enquiries in Spanish get a reply, and every one lands on its record, with its priority and reason." },
    alt: { es: "Cada consulta recibe respuesta en español y queda en su ficha", en: "Every enquiry gets a reply in Spanish and lands on its record" } },
  { id: "K-3b", page: "/contact?interes=trial&plan=essential", widths: [1366, 390],
    neu: { es: "Las consultas en español reciben respuesta, y todas quedan en su ficha, con su prioridad y su motivo.", en: "Enquiries in Spanish get a reply, and every one lands on its record, with its priority and reason." },
    alt: { es: "Cada consulta recibe respuesta en español y queda en su ficha", en: "Every enquiry gets a reply in Spanish and lands on its record" } },
  { id: "K-4", page: "/", widths: [390], sel: '[data-plan-card="essential"]',
    neu: { es: "Cada semana, un informe con lo que entró y lo que sigue abierto.", en: "Every week, a report on what came in and what is still open." },
    alt: { es: "un informe con lo que pide tu atención", en: "a report on what needs your attention" } },
  { id: "K-5", page: "/platform/crm", widths: [1366, 390], deletion: true,
    alt: { es: "empieza como dos registros hasta que los unes", en: "starts as two records until you link them" } },
  { id: "K-6", page: "/", widths: [1366, 390], sel: "[data-entry-small]",
    neu: { es: "Conectamos contigo tu buzón de Gmail o de Outlook.", en: "We connect your Gmail or Outlook mailbox with you." },
    alt: { es: "si tu buzón ya se puede conectar", en: "whether your mailbox can be connected yet" } },
  { id: "K-7", page: "/", widths: [390], sel: '[data-phone-core="close"]',
    neu: { es: "Lo preparamos contigo y lo usas con nosotros al lado.", en: "We set it up with you, and you use it with us alongside." },
    alt: { es: "Con tu opinión al final, 7 días más", en: "With your feedback at the end, 7 more days" } },
  { id: "K-8", page: "/", widths: [1366, 390], deletion: true, note: "not rendered on this build - absence check only",
    alt: { es: "Sin método de pago. Las condiciones, por escrito.", en: "No payment method. The terms in writing." } },
  { id: "K-9", page: "/faq", widths: [1366, 390], open: { es: "¿Responde desde el WhatsApp de mi agencia?", en: "Does it reply from my agency's WhatsApp?" },
    neu: { es: "Mientras tanto, puedes empezar con el número de NuovaSolution.", en: "Until then, you can start on NuovaSolution's number." }, alt: null },
  { id: "K-10", page: "/faq", widths: [1366, 390], open: { es: "Si indico mi horario, ¿lo respeta el asistente?", en: "If I enter my opening hours, does the assistant respect them?" },
    neu: { es: "La respuesta a un mensaje sale cuando llega, a cualquier hora. Tu horario cuenta para los recordatorios a tu equipo y, en el teléfono, dirige el asistente.", en: "A reply to a message goes out when it arrives, at any hour. Your hours count for the reminders to your team and, on the phone, they steer the assistant." },
    alt: { es: "En los mensajes no: una consulta de texto se responde cuando llega", en: "" } },
  { id: "K-11a", page: "/", widths: [1366], locales: ["en"], sel: '[data-plan-row="matching"]',
    neu: { en: "Properties that fit, and follow-up with permission" }, alt: { en: "Listings that fit and follow-up with permission" } },
  { id: "K-11b", page: "/", widths: [390], locales: ["en"], sel: '[data-plan-card="growth"]',
    neu: { en: "Suggests properties that fit each client." }, alt: { en: "Suggests listings that fit each client." } },
  { id: "K-14", page: "STUB:/app/reports/email", widths: [1366, 390],
    neu: { es: "Un email corto con las cifras principales y un botón al informe completo.", en: "A short email with the main figures and one button to the full report." },
    alt: { es: "Es la plantilla que recibirá tu agencia cuando el envío semanal esté activo", en: "It is the template your agency will receive once the weekly send is live" } },
];

const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const target = list.find((t) => t.type === "page");
if (!target) { console.log("ABORT: no page target"); process.exit(2); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 200) };
  return r.result?.result?.value; };
const build = async () => { try { const r = await fetch(`${BASE}/api/build`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return `${j.commit}|${j.deployment}|${j.env}|${j.mode}`; } catch { return "UNREACHABLE"; } };

const PIN_START = await build();
if (PIN_START === "UNREACHABLE") { console.log("ABORT: build endpoint unreachable - NOT a pass"); process.exit(2); }
await send("Page.enable");

const FIND = (needle, sel) => `(function(){
  var needle = ${JSON.stringify(needle)};
  function norm(s){ return (s||"").replace(/[\\u00a0\\u202f]/g," ").replace(/[\\u2018\\u2019]/g,"'").replace(/[\\u201c\\u201d]/g,'"').replace(/\\s+/g," ").trim().toLowerCase(); }
  var n = norm(needle);
  var scope = ${sel ? `document.querySelector(${JSON.stringify(sel)})` : "document.body"};
  if (!scope) return { scopeMissing: true, scopeSel: ${JSON.stringify(sel || "body")} };
  var all = [].slice.call(scope.querySelectorAll("*"));
  all.push(scope);
  var hit = null;
  for (var i=0;i<all.length;i++){ var e=all[i];
    if (norm(e.textContent).indexOf(n) === -1) continue;
    var deeper = false;
    for (var j=0;j<e.children.length;j++) if (norm(e.children[j].textContent).indexOf(n) !== -1) { deeper = true; break; }
    if (!deeper) { hit = e; break; } }
  if (!hit) return { inScope: false, inBody: norm(document.body.textContent).indexOf(n) !== -1 };
  var r = hit.getBoundingClientRect(); var cs = getComputedStyle(hit);
  var op = 1, p = hit; while (p && p !== document.documentElement) { var o = parseFloat(getComputedStyle(p).opacity); if (!isNaN(o)) op = Math.min(op, o); p = p.parentElement; }
  return { inScope: true, tag: hit.tagName, text: hit.textContent.replace(/\\s+/g," ").trim().slice(0,220),
    w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top),
    display: cs.display, visibility: cs.visibility, opacity: op,
    visible: r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" && op > 0.05,
    docTop: Math.round(r.top + scrollY) };
})()`;

const INBODY = (needle) => `(function(){
  function norm(s){ return (s||"").replace(/[\\u00a0\\u202f]/g," ").replace(/[\\u2018\\u2019]/g,"'").replace(/[\\u201c\\u201d]/g,'"').replace(/\\s+/g," ").trim().toLowerCase(); }
  return norm(document.body.textContent).indexOf(norm(${JSON.stringify(needle)})) !== -1;
})()`;

const OPEN = (q) => `(function(){
  function norm(s){ return (s||"").replace(/[\\u00a0\\u202f]/g," ").replace(/[\\u2018\\u2019]/g,"'").replace(/\\s+/g," ").trim().toLowerCase(); }
  var n = norm(${JSON.stringify(q)});
  var cand = [].slice.call(document.querySelectorAll("button,summary,[role=button]"));
  for (var i=0;i<cand.length;i++){ if (norm(cand[i].textContent).indexOf(n) !== -1) {
    cand[i].scrollIntoView({block:"center"}); cand[i].click();
    return { clicked: true, label: cand[i].textContent.replace(/\\s+/g," ").trim().slice(0,90), expanded: cand[i].getAttribute("aria-expanded") }; } }
  return { clicked: false, candidates: cand.length };
})()`;

const shot = async (name) => { const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  if (!r.result?.data) return null; writeFileSync(`${OUTDIR}/${name}`, Buffer.from(r.result.data, "base64")); return name; };

const rows = [];
for (const k of K) {
  for (const loc of (k.locales || ["es", "en"])) {
    if (!k.deletion && !(k.neu || {})[loc]) continue;
    for (const w of k.widths) {
      const h = w === 390 ? 844 : 768;
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w === 390 });
      let url;
      if (k.page.startsWith("STUB:")) url = `${BASE}/api/bff/auth/login?stub=1&next=/${loc}${k.page.slice(5)}`;
      else url = `${BASE}/${loc}${k.page === "/" ? "" : k.page}`;
      await send("Page.navigate", { url });
      await sleep(4500);
      const row = { id: k.id, locale: loc, width: w, url, note: k.note || null };
      if (k.open) { row.opened = await ev(OPEN(k.open[loc])); await sleep(900); }
      if (k.sel) { await ev(`(function(){var e=document.querySelector(${JSON.stringify(k.sel)}); if(e) e.scrollIntoView({block:"center"});})()`); await sleep(700); }
      if (!k.deletion) {
        row.neu = await ev(FIND(k.neu[loc], k.sel));
        if (row.neu && row.neu.inScope && !row.neu.visible === false) { /* keep */ }
        if (row.neu && (row.neu.inScope === false || row.neu.scopeMissing)) row.neuAnywhere = await ev(INBODY(k.neu[loc]));
        if (row.neu && row.neu.inScope) { await ev(`(function(){var n=${JSON.stringify(k.neu[loc])};})()`); }
      }
      if (k.alt && k.alt[loc]) row.altAnywhere = await ev(INBODY(k.alt[loc]));
      row.image = await shot(`K-${k.id.replace(/[^A-Za-z0-9-]/g, "")}-${loc}-${w}.png`);
      rows.push(row);
      const v = k.deletion ? `old present: ${row.altAnywhere}` : `new ${row.neu?.inScope ? (row.neu.visible ? "VISIBLE" : "in DOM but NOT visible") : "NOT FOUND" + (row.neuAnywhere ? " in scope (but elsewhere on the page)" : "")}, old present: ${row.altAnywhere}`;
      console.error(`${k.id} ${loc} ${w}: ${v}`);
    }
  }
}
const PIN_END = await build();
const pinned = PIN_START === PIN_END && PIN_START !== "UNREACHABLE";
writeFileSync(`${OUTDIR}/kbau-9bc3ed7-1130.json`, JSON.stringify({ probe: "kbau1130", base: BASE, pin_start: PIN_START, pin_end: PIN_END, pinned, when: new Date().toISOString(), rows }, null, 1));
console.log(JSON.stringify({ pinned, pin: PIN_START, rows: rows.length }, null, 1));
ws.close();

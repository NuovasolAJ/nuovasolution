// RV6 — W1: Linkziele als Vorzustand festhalten, solange 3446b18 erreichbar ist.
//
// WARUM
// Der W1-Abgleich (w1check.mjs) vergleicht Zeichenzahlen und h1. Das hat eine Luecke, die ich nicht
// durch Rechnen schliessen kann: eine geaenderte `href` aendert keinen einzigen Buchstaben. W1 raeumt
// aber genau solchen Code auf - `platform-map.ts:120-124 entryHref` entscheidet, wohin 14 Eintraege
// fuehren, und 10 von 14 fallen laut dem eigenen Kopfkommentar der Datei bewusst auf einen Anker der
// Startseite zurueck. Loescht W1 dort den falschen Zweig, zeigt die Seite denselben Text und fuehrt
// woanders hin. Der Freitagsstand (mobile-1204-3446b18.json) enthaelt Linkziele NUR fuer Tap-Ziele
// unter 44 px, also fast keine - als Vergleichsstand untauglich.
//
// Diese Aufnahme kostet einen kurzen Lauf und ist nach dem Push nicht mehr herstellbar. Sie ist
// bewusst NUR eine Aufnahme: gewertet wird am Montag Audits Bedingung (226 Abschnitte + 36 h1); die
// Linkziele melde ich als Hinweis mit Vorher/Nachher, nicht als Klausel, weil der Maßstab stand,
// bevor ich die Luecke gesehen habe.
//
// Aufruf: node w1hrefref.mjs <outJson>
import { writeFileSync } from "node:fs";
import { spawn } from "node:child_process";

const BASE = (process.env.W1BASE || "https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app").replace(/\/+$/, "");
const OUT = process.argv[2];
const PORT = Number(process.env.W1PORT || 9489);
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
if (!OUT) { console.error("Aufruf: node w1hrefref.mjs <outJson>"); process.exit(1); }

const ROUTES = [
  "/es", "/en", "/es/platform", "/en/platform",
  "/es/platform/ai-sales-agent", "/es/platform/lead-intelligence", "/es/platform/crm", "/es/platform/daily-assistant",
  "/es/packages", "/en/packages", "/es/faq", "/en/faq",
  "/es/contact", "/es/example-report", "/es/legal/privacy", "/es/login", "/es/signup", "/es/rundgang",
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, nextId = 1, pending = new Map(), sessionId = null;
function send(m, p = {}, us = true) { const id = nextId++; const msg = { id, method: m, params: p };
  if (us && sessionId) msg.sessionId = sessionId; ws.send(JSON.stringify(msg));
  return new Promise((res, rej) => { pending.set(id, { res, rej });
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("timeout " + m)); } }, 90000); }); }
async function ev(e, aw = true) { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: aw });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value; }

// Alle Linkziele und Formularziele. textContent statt innerText, damit content-visibility das
// Ergebnis nicht faelscht: ein Link in einem nicht gerenderten Abschnitt ist im DOM und zaehlt.
// Der Anker ist (Reihenfolge, Linktext) - der Text ist der Teil, der sich bei einem Fehlgriff NICHT
// aendert, deshalb ist er der Schluessel und die href der Wert.
const JS = `(function(){
  function tc(e){ return (e.textContent||"").replace(/\\s+/g," ").trim(); }
  function zone(e){ if(e.closest("header")) return "header"; if(e.closest("footer")) return "footer";
    var s=e.closest("section"); return s? (s.id||(typeof s.className==="string"? s.className.trim().split(/\\s+/)[0] : "section")) : "main"; }
  var links=[], a=document.querySelectorAll("a[href]");
  for (var i=0;i<a.length;i++){ var e=a[i];
    links.push({ i: links.length, zone: zone(e), text: tc(e).slice(0,70),
      href: e.getAttribute("href"), resolved: (e.href||"").replace(location.origin,""),
      target: e.getAttribute("target")||null, rel: e.getAttribute("rel")||null,
      dataAttrs: Array.from(e.attributes).filter(function(x){return x.name.indexOf("data-")===0;}).map(function(x){return x.name+"="+x.value;}).join(" ")||null }); }
  var forms=[], f=document.querySelectorAll("form");
  for (var i=0;i<f.length;i++){ forms.push({ i:i, action: f[i].getAttribute("action")||null, method: f[i].getAttribute("method")||null,
    fields: Array.from(f[i].querySelectorAll("input,select,textarea")).map(function(x){return (x.getAttribute("name")||"?")+":"+(x.getAttribute("type")||x.tagName.toLowerCase());}).join(",") }); }
  // Knoepfe, die ueber data-Attribute steuern statt ueber href (demo-open, chapter-jump u.ae.)
  var acts=[], b=document.querySelectorAll("button[data-demo-open],button[data-chapter-jump],[data-demo-open],[data-chapter-jump]");
  for (var i=0;i<b.length;i++){ acts.push({ i:i, tag:b[i].tagName.toLowerCase(), text: tc(b[i]).slice(0,50),
    attrs: Array.from(b[i].attributes).filter(function(x){return x.name.indexOf("data-")===0;}).map(function(x){return x.name+"="+x.value;}).join(" ") }); }
  return { title: document.title, links: links, forms: forms, actions: acts,
    linkCount: links.length, canonical: (document.querySelector("link[rel=canonical]")||{}).href || null,
    robots: (document.querySelector("meta[name=robots]")||{}).content || null };
})()`;

async function build() { try { return await (await fetch(BASE + "/api/build")).json(); } catch (e) { return { error: String(e.message || e) }; } }

async function main() {
  const b1 = await build();
  console.log("Build Anfang:", b1.commit ? b1.commit.slice(0, 7) + " " + (b1.deployment || "") : JSON.stringify(b1));
  const proc = spawn(EDGE, ["--headless=new", "--remote-debugging-port=" + PORT, "--disable-gpu",
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    "--user-data-dir=" + process.env.TEMP + "\\edge-w1href", "about:blank"], { stdio: "ignore" });
  await sleep(2500);
  let u = null;
  for (let i = 0; i < 25 && !u; i++) { try { u = (await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json()).webSocketDebuggerUrl; } catch { await sleep(600); } }
  if (!u) { try { proc.kill(); } catch {} throw new Error("Edge nicht erreichbar"); }
  ws = new WebSocket(u);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data.toString());
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  const tg = await send("Target.getTargets", {}, false);
  sessionId = (await send("Target.attachToTarget", { targetId: tg.targetInfos.find((t) => t.type === "page").targetId, flatten: true }, false)).sessionId;
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");

  // Eine Breite genuegt: href-Werte sind nicht breitenabhaengig. 1440, damit auch Links in
  // Containern erfasst sind, die am Handy per display:none ausgeblendet sind - sie stehen im DOM.
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const rows = [];
  let totalLinks = 0;
  for (const path of ROUTES) {
    const row = { path };
    try {
      await send("Network.clearBrowserCache");
      await send("Network.setCacheDisabled", { cacheDisabled: true });
      await send("Page.navigate", { url: BASE + path });
      await sleep(3000);
      const r = await ev(JS, false);
      Object.assign(row, r);
      totalLinks += r.linkCount;
      const zones = {};
      for (const l of r.links) zones[l.zone] = (zones[l.zone] || 0) + 1;
      console.log(`${path.padEnd(34)} Links ${String(r.linkCount).padStart(3)}  Formulare ${r.forms.length}  data-Knoepfe ${r.actions.length}  | Zonen: ${Object.entries(zones).map(([k, v]) => k + ":" + v).join(" ")}`);
    } catch (e) {
      row.error = String(e.message || e);
      console.log(`${path.padEnd(34)} FEHLER: ${row.error}`);
    }
    rows.push(row);
  }

  const b2 = await build();
  const pinned = !b1.error && !b2.error && b1.commit === b2.commit && b1.deployment === b2.deployment;
  console.log("Build Ende:", b2.commit ? b2.commit.slice(0, 7) : JSON.stringify(b2), pinned ? "— gebunden" : "— BEWEGT, Aufnahme VOID");
  const bad = rows.filter((r) => r.error).length;
  console.log(`${rows.length} Routen, ${bad} Fehler, ${totalLinks} Linkziele festgehalten.`);
  if (bad || !pinned) console.log("ACHTUNG: unvollstaendig oder nicht gebunden - als Vergleichsstand nur mit diesem Vermerk benutzen.");

  writeFileSync(OUT, JSON.stringify({ what: "W1: Linkziele, Formularziele und data-Knoepfe als Vorzustand",
    probe: "w1hrefref.mjs", when: new Date().toISOString(), base: BASE,
    buildStart: b1, buildEnd: b2, pinned, width: 1440,
    hinweis: "Nur Aufnahme, keine Klausel. Gewertet wird Audits Bedingung (226 Abschnittszahlen + 36 h1); Linkziele melde ich als Hinweis mit Vorher/Nachher.",
    routes: rows.length, totalLinks, rows }, null, 1));
  console.log("Ergebnis:", OUT);
  try { ws.close(); } catch {}
  try { proc.kill(); } catch {}
  await sleep(300); process.exit(0);
}
main().catch((e) => { console.error("ABBRUCH:", e.message || e); try { ws && ws.close(); } catch {} process.exit(1); });

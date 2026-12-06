// RV6 — W1 Klausel V-7: alle Linkziele unveraendert.
//
// Audit 06.12., nachdem ich die Luecke gemeldet hatte:
//   "JA, Linkziele werden Klausel (V-7): alle 875 Linkziele auf den 18 Routen unveraendert gegen
//    w1-href-ref-3446b18.json; eine Verschiebung ist ein Befund, kein Hinweis. Einzige Ausnahme:
//    Redesign nennt VOR dem Push in seinem Buendel jede beabsichtigte href-Aenderung mit Route,
//    altem und neuem Ziel und Grund; nur diese gelten als erklaert und werden von dir als
//    'erklaert, geprueft' berichtet, alles andere als Befund. Ohne Vorab-Liste = keine Ausnahme."
//
// WARUM ES DIESE KLAUSEL BRAUCHT
// Der Zeichenzahl-Abgleich (w1check.mjs) sieht eine geaenderte `href` NIE - sie aendert keinen
// Buchstaben. W1 raeumt aber genau solchen Code auf: `platform-map.ts:120-124 entryHref` entscheidet,
// wohin die Eintraege fuehren. In den vier Zonen von /es/platform stehen 17 Links, 10 auf einen Anker
// der Startseite und 7 auf eine Faehigkeitsseite. Verschiebt sich das, zeigt die Seite denselben Text
// und fuehrt woanders hin.
//
// VORZUSTAND
// w1-href-ref-3446b18.json, aufgenommen 06.12. auf 3446b18 = dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z,
// gebunden: 18 Routen, 875 Linkziele, dazu Formularziele und data-gesteuerte Knoepfe.
// Aufgenommen bei 1440 - href-Werte sind nicht breitenabhaengig, und bei 1440 sind auch Links in
// Containern erfasst, die am Handy display:none tragen (sie stehen im DOM). V-7 prueft deshalb
// ausdruecklich bei 1440; das ist keine Einschraenkung, sondern die vollstaendigere Breite.
//
// KLAUSELN
//   V-7a  je Route dieselbe Linkanzahl. Weicht sie ab, werden die Ziele dieser Route NICHT
//         verglichen (Index-Zuordnung bedeutet dann nichts) - gemeldet als Befund, nie als JA.
//   V-7b  je Index dieselbe Zone und derselbe Linktext - bestaetigt die Zuordnung. Der Text ist
//         der Teil, der sich bei einem Fehlgriff NICHT aendert, deshalb ist er der Schluessel.
//   V-7c  je zugeordnetem Link dieselbe `href` UND dasselbe aufgeloeste Ziel. Eine Abweichung ist
//         ein Befund - es sei denn, sie steht in der Vorab-Liste (siehe unten).
//   V-7d  Formularziele (`action`, `method`, Feldliste) und data-gesteuerte Knoepfe unveraendert.
//   V-7e  es wurde etwas verglichen: 875 Linkpaare auf 18 Routen. Weniger = ABBRUCH, nie JA.
//
// DIE AUSNAHME, GENAU WIE AUDIT SIE GESETZT HAT
// Redesign liefert VOR dem Push eine Liste der beabsichtigten Aenderungen. Nur was dort steht, wird
// als "erklaert, geprueft" berichtet; alles andere ist Befund. Ohne Datei gilt keine Ausnahme - die
// Sonde laeuft dann mit leerer Liste weiter und meldet jede Abweichung als Befund (sie verweigert
// den Lauf NICHT, denn "keine Vorab-Liste" ist ein gueltiger Zustand, naemlich "nichts erklaert").
// Format (JSON), Reihenfolge beliebig:
//   { "changes": [ { "route": "/es/platform", "text": "Formularios web...", "from": "/es#demo",
//                    "to": "/es/platform/ai-sales-agent", "reason": "...", "zone": "answer" } ] }
//   `route`, `from`, `to` sind Pflicht; `text` und `zone` schaerfen die Zuordnung, wenn eine Route
//   denselben Linktext mehrfach hat. Ein angekuendigter Eintrag, der NICHT eingetreten ist, wird als
//   "angekuendigt, nicht eingetreten" gemeldet - das ist kein Befund, aber es gehoert in die Akte.
//
// AUFRUF
//   Auf der Kennung (RV6, nach dem Push):
//     node w1hrefcheck.mjs <refJson> <outJson> [erklaertJson]
//   Lokal (Redesign, vor dem Push):
//     W1BASE=http://127.0.0.1:3179 node w1hrefcheck.mjs <refJson> <outJson> [erklaertJson]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";

const ALIAS = "https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app";
const BASE = (process.env.W1BASE || ALIAS).replace(/\/+$/, "");
const REF = process.argv[2], OUT = process.argv[3], EXPL = process.argv[4] || null;
const PORT = Number(process.env.W1PORT || 9491);
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
if (!REF || !OUT) { console.error("Aufruf: node w1hrefcheck.mjs <refJson> <outJson> [erklaertJson]"); process.exit(1); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, nextId = 1, pending = new Map(), sessionId = null;
function send(m, p = {}, us = true) { const id = nextId++; const msg = { id, method: m, params: p };
  if (us && sessionId) msg.sessionId = sessionId; ws.send(JSON.stringify(msg));
  return new Promise((res, rej) => { pending.set(id, { res, rej });
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("timeout " + m)); } }, 90000); }); }
async function ev(e, aw = true) { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: aw });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value; }

// WORTGLEICH aus w1hrefref.mjs - sonst vergleicht die Sonde anders Erfasstes.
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
  var acts=[], b=document.querySelectorAll("button[data-demo-open],button[data-chapter-jump],[data-demo-open],[data-chapter-jump]");
  for (var i=0;i<b.length;i++){ acts.push({ i:i, tag:b[i].tagName.toLowerCase(), text: tc(b[i]).slice(0,50),
    attrs: Array.from(b[i].attributes).filter(function(x){return x.name.indexOf("data-")===0;}).map(function(x){return x.name+"="+x.value;}).join(" ") }); }
  return { title: document.title, links: links, forms: forms, actions: acts,
    linkCount: links.length, canonical: (document.querySelector("link[rel=canonical]")||{}).href || null,
    robots: (document.querySelector("meta[name=robots]")||{}).content || null };
})()`;

async function build() { try { const r = await fetch(BASE + "/api/build"); if (!r.ok) return { error: "HTTP " + r.status }; return await r.json(); } catch (e) { return { error: String(e.message || e) }; } }

async function run() {
  const ref = JSON.parse(readFileSync(REF, "utf8"));
  const refRows = new Map();
  let refLinks = 0;
  for (const r of ref.rows || []) {
    if (r.error) throw new Error(`Vorzustand hat eine Fehlerzeile (${r.path}) - als Vergleichsstand nicht brauchbar`);
    if (!Array.isArray(r.links)) throw new Error(`Vorzustand hat fuer ${r.path} keine Linkliste`);
    refRows.set(r.path, r); refLinks += r.links.length;
  }
  if (!ref.pinned) console.log("ACHTUNG: Vorzustand ist nicht als gebunden vermerkt.");

  // ---------- Vorab-Liste ----------
  let explained = [];
  if (EXPL) {
    if (!existsSync(EXPL)) throw new Error(`Vorab-Liste ${EXPL} nicht gefunden - ohne Datei bitte ohne dieses Argument starten (dann gilt keine Ausnahme)`);
    const raw = JSON.parse(readFileSync(EXPL, "utf8"));
    const list = Array.isArray(raw) ? raw : raw.changes;
    if (!Array.isArray(list)) throw new Error("Vorab-Liste hat kein Feld `changes` mit einer Liste");
    explained = list.map((c, i) => {
      for (const k of ["route", "from", "to"]) if (typeof c[k] !== "string" || !c[k])
        throw new Error(`Vorab-Liste Eintrag ${i}: Feld \`${k}\` fehlt - Route, altes und neues Ziel sind Pflicht`);
      if (!c.reason) console.log(`  Hinweis: Eintrag ${i} (${c.route} ${c.from} -> ${c.to}) nennt keinen Grund; Audit verlangt einen.`);
      return { ...c, used: 0 };
    });
  }

  console.log(`Vorzustand: ${REF}`);
  console.log(`  ${refRows.size} Routen, ${refLinks} Linkziele | Build ${ref.buildStart?.commit?.slice(0,7)} ${ref.buildStart?.deployment||""} | pinned ${ref.pinned}`);
  console.log(`Vorab-Liste: ${EXPL ? `${EXPL} — ${explained.length} angekuendigte Aenderung(en)` : "keine → keine Ausnahme, jede Abweichung ist ein Befund"}`);
  console.log(`Neuer Lauf gegen: ${BASE}`);

  const b1 = await build();
  const local = !/vercel\.app/.test(BASE) || !!b1.error;
  const modus = local ? "lokale Vorpruefung (kein Urteil)" : "Messung auf der Deployment-Kennung";
  console.log(`  Modus: ${modus} | /api/build Anfang: ${b1.commit ? b1.commit.slice(0,7) + " " + (b1.deployment||"") : JSON.stringify(b1)}`);

  const proc = spawn(EDGE, ["--headless=new", "--remote-debugging-port=" + PORT, "--disable-gpu",
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    "--user-data-dir=" + process.env.TEMP + "\\edge-w1hrefcheck", "about:blank"], { stdio: "ignore" });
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
  await send("Emulation.setDeviceMetricsOverride", { width: ref.width || 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  const rows = [], findings = [], erklaert = [], aborts = [];
  let cmpLinks = 0, routesCompared = 0;

  for (const [path, rr] of refRows) {
    const row = { path, clauses: {}, diffs: [] };
    try {
      await send("Network.clearBrowserCache");
      await send("Network.setCacheDisabled", { cacheDisabled: true });
      await send("Page.navigate", { url: BASE + path });
      await sleep(3000);
      const got = await ev(JS, false);
      row.count = { got: got.linkCount, ref: rr.links.length };
      row.canonical = { got: got.canonical, ref: rr.canonical };

      // ---- V-7a ----
      if (got.linkCount !== rr.links.length) {
        const bag = (a) => a.reduce((m, l) => (m[l.zone + "|" + l.href] = (m[l.zone + "|" + l.href] || 0) + 1, m), {});
        const bg = bag(got.links), br = bag(rr.links); const added = [], removed = [];
        for (const k of new Set([...Object.keys(bg), ...Object.keys(br)])) {
          const d = (bg[k] || 0) - (br[k] || 0);
          if (d > 0) added.push(`${k} x${d}`); else if (d < 0) removed.push(`${k} x${-d}`);
        }
        row.clauses["V-7a"] = { pass: false, why: `${got.linkCount} Links statt ${rr.links.length}; neu: ${added.slice(0,8).join(", ")||"-"}; verschwunden: ${removed.slice(0,8).join(", ")||"-"}` };
        findings.push({ route: path, clause: "V-7a", schwere: "blockiert", was: row.clauses["V-7a"].why });
        row.clauses["V-7b"] = { pass: null, why: "nicht geprueft - Anzahl weicht ab" };
        row.clauses["V-7c"] = { pass: null, why: "nicht geprueft - Anzahl weicht ab" };
        aborts.push(`${path}: Linkziele nicht verglichen (Anzahl weicht ab)`);
      } else {
        let keyBad = 0, hrefBad = 0;
        for (let i = 0; i < rr.links.length; i++) {
          const a = rr.links[i], b = got.links[i];
          if (a.zone !== b.zone || a.text !== b.text) {
            keyBad++;
            row.diffs.push({ i, art: "zuordnung", refZone: a.zone, gotZone: b.zone, refText: a.text, gotText: b.text });
            continue;
          }
          cmpLinks++;
          if (a.href !== b.href || a.resolved !== b.resolved) {
            // Vorab-Liste? Route, from und to muessen passen; text/zone schaerfen, wenn angegeben.
            const hit = explained.find((c) => c.route === path && c.from === a.href && c.to === b.href
              && (!c.text || c.text === a.text) && (!c.zone || c.zone === a.zone));
            const d = { i, art: "href", zone: a.zone, text: a.text, von: a.href, nach: b.href,
              vonAufgeloest: a.resolved, nachAufgeloest: b.resolved };
            if (hit) { hit.used++; d.erklaert = true; d.grund = hit.reason || null; erklaert.push({ route: path, ...d }); }
            else { hrefBad++; d.erklaert = false; findings.push({ route: path, clause: "V-7c", schwere: "blockiert",
              was: `[${a.zone}] "${a.text.slice(0,44)}": ${a.href} -> ${b.href}` }); }
            row.diffs.push(d);
          }
        }
        row.clauses["V-7b"] = { pass: keyBad === 0, why: keyBad === 0 ? `${rr.links.length} Links, je Index dieselbe Zone und derselbe Text` : `${keyBad} Links mit anderer Zone oder anderem Text` };
        row.clauses["V-7c"] = { pass: keyBad === 0 && hrefBad === 0, why: hrefBad === 0 ? "alle Ziele unveraendert oder erklaert" : `${hrefBad} Ziele verschoben und nicht angekuendigt` };
        if (keyBad) findings.push({ route: path, clause: "V-7b", schwere: "blockiert", was: row.clauses["V-7b"].why });
        routesCompared++;
      }

      // ---- V-7d: Formulare und data-Knoepfe ----
      const fs1 = (rr.forms || []).map((f) => `${f.action}|${f.method}|${f.fields}`).join("###");
      const fs2 = (got.forms || []).map((f) => `${f.action}|${f.method}|${f.fields}`).join("###");
      const as1 = (rr.actions || []).map((a) => `${a.tag}|${a.text}|${a.attrs}`).join("###");
      const as2 = (got.actions || []).map((a) => `${a.tag}|${a.text}|${a.attrs}`).join("###");
      const dOk = fs1 === fs2 && as1 === as2;
      row.clauses["V-7d"] = { pass: dOk, why: dOk ? `${(rr.forms||[]).length} Formular(e), ${(rr.actions||[]).length} data-Knopf/Knoepfe unveraendert`
        : `Formulare ${fs1 === fs2 ? "gleich" : "ABWEICHEND"}, data-Knoepfe ${as1 === as2 ? "gleich" : "ABWEICHEND"}` };
      if (!dOk) findings.push({ route: path, clause: "V-7d", schwere: "blockiert",
        was: fs1 !== fs2 ? `Formularziel: "${fs1}" -> "${fs2}"` : `data-Knoepfe: "${as1}" -> "${as2}"` });

      if (got.canonical !== rr.canonical) row.canonicalHinweis = `canonical ${rr.canonical} -> ${got.canonical}`;

      const v = Object.values(row.clauses).some((c) => c.pass === false) ? "NEIN"
        : Object.values(row.clauses).some((c) => c.pass === null) ? "ABBRUCH" : "JA";
      row.urteil = v;
      const erkl = row.diffs.filter((d) => d.erklaert).length;
      console.log(`${path.padEnd(34)} ${v.padEnd(7)} Links ${row.count.got}/${row.count.ref}  ${Object.entries(row.clauses).map(([k, c]) => k + "=" + (c.pass === true ? "JA" : c.pass === false ? "NEIN" : "?")).join(" ")}${erkl ? `  (${erkl} erklaert)` : ""}${row.canonicalHinweis ? "  | " + row.canonicalHinweis : ""}`);
      for (const d of row.diffs.slice(0, 6)) console.log(`      ${d.art}${d.erklaert ? " ERKLAERT" : ""} #${d.i} [${d.zone||"?"}] ${(d.text||"").slice(0,40)}: ${d.von||d.refText} -> ${d.nach||d.gotText}`);
    } catch (e) {
      row.error = String(e.message || e); row.urteil = "ABBRUCH";
      aborts.push(`${path}: ${row.error}`);
      console.log(`${path.padEnd(34)} ABBRUCH  ${row.error}`);
    }
    rows.push(row);
  }

  const b2 = await build();
  const pinned = !b1.error && !b2.error && b1.commit === b2.commit && b1.deployment === b2.deployment;
  console.log(`/api/build Ende: ${b2.commit ? b2.commit.slice(0,7) + " " + (b2.deployment||"") : JSON.stringify(b2)} ${local ? "(lokal, Bindung nicht anwendbar)" : pinned ? "— gebunden" : "— BEWEGT, Lauf VOID"}`);

  // ---- V-7e ----
  const v7e = cmpLinks === refLinks && rows.length === refRows.size;
  console.log("");
  console.log(`V-7e (es wurde etwas verglichen): ${v7e ? "JA" : "NEIN"} - ${cmpLinks} von ${refLinks} Linkpaaren auf ${routesCompared} von ${refRows.size} Routen verglichen`);
  if (!v7e) console.log(`      V-7e NEIN heisst ABBRUCH, nie JA: was nicht verglichen wurde, ist nicht bestanden.`);

  const nichtEingetreten = explained.filter((c) => !c.used);
  if (explained.length) {
    console.log(`Vorab-Liste: ${explained.length} angekuendigt, ${explained.filter((c) => c.used).length} eingetreten und als erklaert gewertet, ${nichtEingetreten.length} nicht eingetreten`);
    for (const c of nichtEingetreten) console.log(`  angekuendigt, nicht eingetreten: ${c.route} "${(c.text||"").slice(0,34)}" ${c.from} -> ${c.to}`);
  }

  let gesamt;
  if (local) gesamt = findings.length === 0 && v7e ? "VORPRUEFUNG OHNE BEFUND (kein Urteil)" : findings.length ? "VORPRUEFUNG MIT BEFUND" : "VORPRUEFUNG UNVOLLSTAENDIG";
  else if (!pinned) gesamt = "VOID (Build hat sich bewegt)";
  else if (!v7e) gesamt = "ABBRUCH";
  else gesamt = findings.length === 0 ? "JA" : "NEIN";

  console.log("");
  console.log(`Befunde: ${findings.length}`);
  for (const f of findings) console.log(`  [${f.schwere}] ${f.route} ${f.clause}: ${String(f.was).slice(0, 260)}`);
  console.log(`Erklaert und geprueft: ${erklaert.length}`);
  for (const e of erklaert) console.log(`  ${e.route} [${e.zone}] "${(e.text||"").slice(0,40)}": ${e.von} -> ${e.nach}${e.grund ? "  (" + String(e.grund).slice(0,80) + ")" : "  (ohne Grund angekuendigt)"}`);
  if (aborts.length) { console.log(`Nicht verglichen (${aborts.length}):`); for (const a of aborts) console.log(`  ${a}`); }
  console.log("");
  console.log(`GESAMTURTEIL V-7 (Linkziele): ${gesamt}   [${modus}]`);
  if (local) console.log(`Hinweis: ein lokaler Lauf ist eine Vorpruefung. Das Urteil ist ein Lauf auf der Deployment-Kennung nach dem Push.`);

  writeFileSync(OUT, JSON.stringify({ what: "W1 Klausel V-7: alle Linkziele unveraendert",
    probe: "w1hrefcheck.mjs", when: new Date().toISOString(), modus, local, base: BASE, ref: REF,
    vorabListe: EXPL, vorabAnzahl: explained.length,
    refBuild: { start: ref.buildStart, end: ref.buildEnd, pinned: ref.pinned },
    buildStart: b1, buildEnd: b2, pinned, breite: ref.width || 1440,
    erwartet: { routen: refRows.size, linkziele: refLinks },
    verglichen: { linkpaare: cmpLinks, routen: routesCompared },
    klauseln: { "V-7e": v7e }, gesamturteil: gesamt,
    findings, erklaert, angekuendigtNichtEingetreten: nichtEingetreten, aborts, rows }, null, 1));
  console.log(`Ergebnis: ${OUT}`);
  try { ws.close(); } catch {}
  try { proc.kill(); } catch {}
  await sleep(300); process.exit(0);
}
run().catch((e) => { console.error("ABBRUCH:", e.message || e); try { ws && ws.close(); } catch {} process.exit(1); });

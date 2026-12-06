// RV6 — W1-Abgleich: hat das Entfernen der toten `pub`-Zweige etwas SICHTBARES entfernt?
//
// Auftrag: Audit 06.12. ("JA zum W1-Abgleich ... Vorab-Bedingung 'alle 226 Abschnittszahlen und
// alle 36 h1 unveraendert', vor dem Push fertig"). Zusaetzlich soll Redesign dieselbe Sonde vor dem
// Push lokal gegen seinen Bau laufen lassen; dieses Ergebnis zaehlt als Vorpruefung, nicht als Urteil.
//
// WARUM ES DIESE SONDE BRAUCHT
// W1 entfernt Zweige, die nie gerendert haben, weil `live()` in claims.ts:91 sein view-Argument seit
// 23.11. ignoriert und VIEW_DEFAULT "target" ist. Richtig gemacht ist die gerenderte Seite danach
// UNVERAENDERT. Die stille Fehlerart: in `view === "public" ? X : Y` ist Y der gerenderte Zweig -
// wird der falsche geloescht, sieht das im Diff wie Aufraeumen aus, die Seite verliert aber Inhalt,
// und kein Typfehler und kein Test schlaegt an. Genau dagegen prueft diese Sonde.
//
// VORZUSTAND
// docs/website_review/mobile_1204/mobile-1204-3446b18.json, gemessen 04.12. auf
// 3446b18 = dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z, pinned: true. 36 Zeilen (18 oeffentliche Routen x 2
// Breiten), 226 Abschnitte, je Zeile ein h1. Dieser Vorzustand ist nach dem Push nicht mehr
// herstellbar - deshalb liegt die Sonde VOR dem Bau fertig.
//
// DIE FALLE, DIE DIESE SONDE AUSDRUECKLICH VERMEIDET
// Der Vorzustand enthaelt die Zeichenzahl eines Abschnitts ZWEIMAL: einmal aus dem Inventar (gemessen
// am Seitenanfang) und einmal aus der Messung im Blick. Beide sind `textContent`, also eigentlich
// unabhaengig von `content-visibility` - trotzdem weichen 6 der 226 ab, alle derselbe Abschnitt
// `section.flow.fs` und alle um genau -1 Zeichen (home es/en und rundgang, je 390 und 1440).
// Deterministisch, kein Rauschen. Wuerde diese Sonde ihre Zahlen im Blick gegen die INVENTAR-Zahlen
// des Vorzustands vergleichen, haette sie 6 falsche Befunde erzeugt. Sie vergleicht deshalb
// ausschliesslich im-Blick gegen im-Blick, prueft das als eigene Klausel (V-0) und bricht ab, wenn
// der Vorzustand die Felder nicht so hergibt.
//
// VORAB REGISTRIERTE KLAUSELN (Audits Bedingung + die Absicherungen, die sie pruefbar machen)
//   V-0  Vergleichsart: im Blick gegen im Blick, nie gegen das Inventar. Sonst ABBRUCH.
//   V-1  alle 36 Zeilen im Vorzustand und im neuen Lauf vorhanden, ohne Fehlerzeile
//   V-2  Abschnittsanzahl je Zeile gleich (Abweichung = Befund, mit Mengen-Differenz der sel)
//   V-3  je Index derselbe sel (Abweichung = Strukturbefund; Zeichenzahlen danach NICHT blind
//        verglichen, weil die Zuordnung dann nichts bedeutet - sel ist in 16 Zeilen doppelt, also
//        taugt sel allein nicht als Schluessel, nur zur Bestaetigung der Index-Zuordnung)
//   V-4  textChars je zugeordnetem Abschnitt gleich (das sind Audits "226 Abschnittszahlen")
//   V-5  h1-Text je Zeile zeichengleich (das sind Audits "36 h1")
//   V-6  es wurde etwas verglichen: 226 Abschnittspaare und 36 h1-Paare. Weniger = ABBRUCH,
//        nie JA. (Lehre vom 03.12.: "0 Unterschiede" aus 0 Vergleichen ist kein Bestehen.)
// Nur gemeldet, nicht gewertet: h1-Groesse/Breite/Hoehe/Position, Dokumenthoehe, Titel. Audits
// Bedingung nennt sie nicht, also entscheiden sie nichts - sie stehen im Ergebnis als Hinweis.
//
// GRENZE, OFFEN GESAGT
// Zeichenzahlen sind ein Netz, kein Beweis: ein Austausch gleicher Laenge rutscht durch, Bilder und
// Attribute deckt der Abgleich nicht ab. Ueber 226 Abschnitte ist er fuer "Loeschen hat nichts
// Sichtbares entfernt" belastbar, und ein besserer Vorzustand existiert nicht mehr.
//
// AUFRUF
//   Auf der Kennung (RV6, nach dem Push):
//     node w1check.mjs <refJson> <outJson>
//   Lokal (Redesign, vor dem Push, gegen den eigenen Produktionsbau auf Port 3179):
//     W1BASE=http://127.0.0.1:3179 node w1check.mjs <refJson> <outJson>
//   Eine Teilmenge zum schnellen Gegenlesen (die Vorab-Bedingung gilt nur fuer den vollen Lauf):
//     ONLY=home,faq ONLYW=m390 node w1check.mjs <refJson> <outJson>
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";

const ALIAS = "https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app";
const BASE = (process.env.W1BASE || ALIAS).replace(/\/+$/, "");
const REF = process.argv[2], OUT = process.argv[3], ERW = process.argv[4] || null;
const PORT = Number(process.env.W1PORT || 9487);
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

if (!REF || !OUT) { console.error("Aufruf: node w1check.mjs <refJson> <outJson> [erwartungJson]"); process.exit(1); }

// ---------------- Erwartungsliste (Audit 06.12. 21:0x) ----------------
// "Jede Abweichung gegen 3446b18 steht in der vorab registrierten Erwartungsliste; alles ausserhalb ist Befund."
// OHNE die Datei verhaelt sich diese Sonde GENAU wie die von Audit angenommene Fassung (V-0...V-6, jede Abweichung
// ist ein Befund). Die Liste aendert den Maßstab also nicht nachtraeglich, sie ist der Schalter, den Audit gesetzt hat.
// Geladen wird: textChars-Erwartungen (sel + tags + von/nach), strukturelle Posten (eine Route liefert eine andere
// Seite / ein Link weniger) und nullErwartet (lokal erklaerte Deltas, die auf der KENNUNG 0 sein muessen - ein Delta
// dort ist ein Befund, keine Entschuldigung).
function ladeErwartung(pfad) {
  if (!pfad) return null;
  if (!existsSync(pfad)) throw new Error(`Erwartungsliste ${pfad} nicht gefunden - ohne Datei bitte ohne dieses Argument starten (dann ist jede Abweichung ein Befund)`);
  const e = JSON.parse(readFileSync(pfad, "utf8"));
  const norm = (a, pflicht) => (a || []).map((x, i) => {
    for (const k of pflicht) if (x[k] === undefined) throw new Error(`Erwartungsliste: Eintrag ${x.id || i} ohne Feld \`${k}\``);
    if (!Array.isArray(x.tags) || !x.tags.length) throw new Error(`Erwartungsliste: Eintrag ${x.id || i} ohne tags`);
    return { ...x, used: 0 };
  });
  return {
    quelle: pfad, gegen: e.gegen || null, kriterium: e.kriterium || null,
    textChars: norm(e.textChars, ["sel", "von", "nach"]),
    strukturell: norm(e.strukturell, ["art"]),
    nullErwartet: norm(e.nullErwartet, ["sel", "wert"]),
  };
}

// Identisch zu mob1204b.mjs. Die Zuordnung haengt an dieser Liste und ihrer Reihenfolge -
// wird hier etwas geaendert, passt der Vorzustand nicht mehr.
const ROUTES = [
  { key: "home", path: "/es", locales: ["es", "en"] },
  { key: "platform", path: "/es/platform", locales: ["es", "en"] },
  { key: "cap-ai-sales-agent", path: "/es/platform/ai-sales-agent", locales: ["es"] },
  { key: "cap-lead-intelligence", path: "/es/platform/lead-intelligence", locales: ["es"] },
  { key: "cap-crm", path: "/es/platform/crm", locales: ["es"] },
  { key: "cap-daily-assistant", path: "/es/platform/daily-assistant", locales: ["es"] },
  { key: "packages", path: "/es/packages", locales: ["es", "en"] },
  { key: "faq", path: "/es/faq", locales: ["es", "en"] },
  { key: "contact", path: "/es/contact", locales: ["es"] },
  { key: "example-report", path: "/es/example-report", locales: ["es"] },
  { key: "legal-privacy", path: "/es/legal/privacy", locales: ["es"] },
  { key: "login", path: "/es/login", locales: ["es"] },
  { key: "signup", path: "/es/signup", locales: ["es"] },
  { key: "rundgang", path: "/es/rundgang", locales: ["es"] },
];
const WIDTHS = [
  { tag: "m390", w: 390, h: 844, mobile: true, dsf: 1 },
  { tag: "d1440", w: 1440, h: 900, mobile: false, dsf: 1 },
];
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const ONLYW = (process.env.ONLYW || "").split(",").filter(Boolean);
const partial = ONLY.length > 0 || ONLYW.length > 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------- CDP ----------------
let ws, nextId = 1, pending = new Map(), sessionId = null;
function send(method, params = {}, useSession = true) {
  const id = nextId++; const msg = { id, method, params };
  if (useSession && sessionId) msg.sessionId = sessionId;
  ws.send(JSON.stringify(msg));
  return new Promise((res, rej) => { pending.set(id, { res, rej });
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("CDP timeout " + method)); } }, 120000); });
}
async function ev(expr, aw = true) {
  const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: aw });
  if (r.exceptionDetails) throw new Error("JS: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result?.value;
}

// ---------------- Abschnitts-Aufzaehlung: WORTGLEICH aus mob1204b.mjs ----------------
// Diese Aufzaehlung bestimmt, was Abschnitt 0, 1, 2 ... ist. Sie muss identisch sein, sonst
// vergleicht der Abgleich andere Dinge als der Vorzustand enthaelt.
const ENUM = `
  function path(e){ var s=e.tagName.toLowerCase(); if(e.id) s+="#"+e.id;
    var cl=(e.className&&typeof e.className==="string")?e.className.trim().split(/\\s+/).slice(0,3).join("."):""; if(cl) s+="."+cl; return s; }
  function tcs(e){ return (e.textContent||"").replace(/\\s+/g," ").trim(); }
  function enumerate(){
    var nodes = document.querySelectorAll("main section, main > div > section, section");
    var list=[], seen=new Set();
    for (var i=0;i<nodes.length;i++){ var s=nodes[i];
      if (s.closest("header")||s.closest("footer")) continue;
      if (s.parentElement && s.parentElement.closest("section")) continue;
      var k=path(s)+"|"+tcs(s).slice(0,40); if(seen.has(k)) continue; seen.add(k);
      list.push(s); }
    return list; }
`;

const COUNT = `(function(){ ${ENUM}
  var l = enumerate();
  return { count: l.length, sels: l.map(path), title: document.title,
    docHeight: document.documentElement.scrollHeight }; })()`;

// Ein Abschnitt, gemessen WAEHREND er im Blick steht - derselbe Messpunkt wie im Vorzustand.
function measure(idx) {
  return `(async function(){ ${ENUM}
  var l = enumerate(); var s = l[${idx}];
  if (!s) return { missing: true };
  s.scrollIntoView({ block: "center" });
  await new Promise(function(r){ setTimeout(r, 900); });
  var cs = getComputedStyle(s), r = s.getBoundingClientRect();
  return { missing:false, sel: path(s), id: s.id||null,
    textChars: tcs(s).length,
    innerChars: (s.innerText||"").replace(/\\s+/g," ").trim().length,
    rect: { y: Math.round(r.top + window.scrollY), h: Math.round(r.height), w: Math.round(r.width) },
    contentVisibility: cs.contentVisibility, display: cs.display };
})()`;
}

const H1 = `(async function(){
  window.scrollTo(0,0); await new Promise(function(r){ setTimeout(r, 500); });
  var h1=document.querySelector("h1");
  if(!h1) return null;
  var r=h1.getBoundingClientRect(), c=getComputedStyle(h1);
  return { text:(h1.innerText||"").replace(/\\s+/g," ").trim(),
    textContent:(h1.textContent||"").replace(/\\s+/g," ").trim(),
    fontSize:c.fontSize, lineHeight:c.lineHeight,
    w:+r.width.toFixed(1), h:+r.height.toFixed(1), y:Math.round(r.top) };
})()`;

async function buildId() {
  try { const res = await fetch(BASE + "/api/build"); if (!res.ok) return { error: "HTTP " + res.status }; return await res.json(); }
  catch (e) { return { error: String(e.message || e) }; }
}

function main() { return run().catch((e) => { console.error("ABBRUCH:", e.message || e); try { ws && ws.close(); } catch {} process.exit(1); }); }

async function run() {
  // ---------- Vorzustand laden und V-0 pruefen ----------
  const ref = JSON.parse(readFileSync(REF, "utf8"));
  const refRows = new Map();
  let refSecTotal = 0, refH1Total = 0;
  for (const r of ref.rows || []) {
    if (r.error) throw new Error(`Vorzustand hat eine Fehlerzeile (${r.tag}) - als Vergleichsstand nicht brauchbar`);
    const sec = r.sections || [];
    // V-0: der Vorzustand MUSS die im-Blick-Messung tragen, nicht nur das Inventar.
    if (!sec.length || sec.some((s) => typeof s.textChars !== "number"))
      throw new Error(`V-0: Zeile ${r.tag} hat keine brauchbare im-Blick-Messung (sections[].textChars) - Abgleich gegen das Inventar ist ausdruecklich verboten`);
    refRows.set(r.tag, r);
    refSecTotal += sec.length;
    if (r.h1 && typeof r.h1.text === "string") refH1Total++;
  }
  console.log(`Vorzustand: ${REF}`);
  console.log(`  ${refRows.size} Zeilen, ${refSecTotal} Abschnitte, ${refH1Total} h1 | Build ${ref.buildStart?.commit?.slice(0,7)} ${ref.buildStart?.deployment||""} | pinned ${ref.pinned}`);
  console.log(`  V-0 erfuellt: Vergleich im Blick gegen im Blick (sections[].textChars), nie gegen inventory[].textChars.`);
  console.log(`  Bekannt und deshalb kein Befund: 6 von ${refSecTotal} Abschnitten (section.flow.fs) weichen im Vorzustand zwischen Inventar und im-Blick um genau -1 ab.`);
  console.log(`Neuer Lauf gegen: ${BASE}`);

  const pinStart = await buildId();
  const local = !/vercel\.app/.test(BASE) || !!pinStart.error;
  const modus = local ? "lokale Vorpruefung (kein Urteil)" : "Messung auf der Deployment-Kennung";
  console.log(`  Modus: ${modus} | /api/build Anfang: ${pinStart.commit ? pinStart.commit.slice(0,7) + " " + (pinStart.deployment||"") : JSON.stringify(pinStart)}`);
  if (partial) console.log(`  ACHTUNG Teilmenge (ONLY/ONLYW) - die Vorab-Bedingung "226 Abschnitte, 36 h1" gilt nur fuer den vollen Lauf.`);

  // ---------- Browser ----------
  const proc = spawn(EDGE, ["--headless=new", "--remote-debugging-port=" + PORT, "--disable-gpu",
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    "--user-data-dir=" + process.env.TEMP + "\\edge-w1check", "about:blank"], { stdio: "ignore" });
  await sleep(2500);
  let wsUrl = null;
  for (let i = 0; i < 25 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json()).webSocketDebuggerUrl; } catch { await sleep(600); } }
  if (!wsUrl) { try { proc.kill(); } catch {} throw new Error("Edge nicht erreichbar"); }
  ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data.toString());
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  const tg = await send("Target.getTargets", {}, false);
  sessionId = (await send("Target.attachToTarget", { targetId: tg.targetInfos.find((t) => t.type === "page").targetId, flatten: true }, false)).sessionId;
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");

  // ---------- Lauf ----------
  const rows = [];
  let cmpSections = 0, cmpH1 = 0;     // V-6: was wurde wirklich verglichen
  const findings = [];
  const aborts = [];
  const erwartetGeprueft = [];        // Abweichungen, die in der Erwartungsliste stehen
  const nullBestaetigt = [];          // nullErwartet-Posten, die sich tatsaechlich nicht bewegt haben
  const struktErfuellt = [];          // strukturelle Vorhersagen, die eingetreten sind
  const erw = ladeErwartung(ERW);
  if (erw) {
    console.log(`Erwartungsliste: ${erw.quelle}`);
    console.log(`  ${erw.textChars.length} textChars-Erwartungen, ${erw.strukturell.length} strukturelle, ${erw.nullErwartet.length} Null-Vorhersagen`);
    if (erw.gegen?.commit && ref.buildStart?.commit && !ref.buildStart.commit.startsWith(erw.gegen.commit))
      throw new Error(`Erwartungsliste gilt gegen ${erw.gegen.commit}, der Vorzustand ist aber ${ref.buildStart.commit.slice(0, 7)} - ABBRUCH`);
  } else {
    console.log("Erwartungsliste: keine → jede Abweichung ist ein Befund (die von Audit angenommene Fassung).");
  }

  for (const W of WIDTHS) {
    if (ONLYW.length && !ONLYW.includes(W.tag)) continue;
    for (const R of ROUTES) {
      if (ONLY.length && !ONLY.includes(R.key)) continue;
      for (const loc of R.locales) {
        const path = R.path.replace("/es", "/" + loc);
        const tag = `${R.key}-${loc}-${W.tag}`;
        const row = { tag, path, width: W.tag, locale: loc, clauses: {}, diffs: [] };
        const rr = refRows.get(tag);
        try {
          if (!rr) throw new Error(`V-1: Zeile ${tag} fehlt im Vorzustand`);
          await send("Emulation.setDeviceMetricsOverride", { width: W.w, height: W.h, deviceScaleFactor: W.dsf, mobile: W.mobile });
          await send("Emulation.setTouchEmulationEnabled", { enabled: W.mobile });
          await send("Network.clearBrowserCache");
          await send("Network.setCacheDisabled", { cacheDisabled: true });
          await send("Page.navigate", { url: BASE + path });
          await sleep(3200);

          const cnt = await ev(COUNT, false);
          const refSec = rr.sections || [];
          row.count = { got: cnt.count, ref: refSec.length };
          row.title = { got: cnt.title, ref: rr.inventory?.title ?? null };

          // ---- V-2: Abschnittsanzahl ----
          if (cnt.count !== refSec.length) {
            const bag = (a) => a.reduce((m, s) => (m[s] = (m[s] || 0) + 1, m), {});
            const bg = bag(cnt.sels), br = bag(refSec.map((s) => s.sel));
            const added = [], removed = [];
            for (const k of new Set([...Object.keys(bg), ...Object.keys(br)])) {
              const d = (bg[k] || 0) - (br[k] || 0);
              if (d > 0) added.push(`${k} x${d}`); else if (d < 0) removed.push(`${k} x${-d}`);
            }
            row.clauses["V-2"] = { pass: false, why: `Abschnitte ${cnt.count} statt ${refSec.length}; neu: ${added.join(", ") || "-"}; verschwunden: ${removed.join(", ") || "-"}` };
            findings.push({ tag, clause: "V-2", schwere: "blockiert", was: row.clauses["V-2"].why });
            // V-3/V-4 ohne gueltige Zuordnung nicht vortaeuschen
            row.clauses["V-3"] = { pass: null, why: "nicht geprueft - Anzahl weicht ab, Index-Zuordnung bedeutet nichts mehr" };
            row.clauses["V-4"] = { pass: null, why: "nicht geprueft - siehe V-2" };
            aborts.push(`${tag}: Zeichenzahlen nicht verglichen (Anzahl weicht ab)`);
          } else {
            // ---- V-3 + V-4: je Index sel bestaetigen, dann Zeichenzahl ----
            let selBad = 0, charBad = 0, measured = 0;
            for (let i = 0; i < refSec.length; i++) {
              const m = await ev(measure(i));
              if (!m || m.missing) { selBad++; row.diffs.push({ idx: i, art: "fehlt", refSel: refSec[i].sel }); continue; }
              measured++;
              if (m.sel !== refSec[i].sel) {
                // Strukturelle Vorhersage? Dann wird sie GEPRUEFT, nicht entschuldigt: der neue sel und die neue
                // Zeichenzahl muessen genau den vorhergesagten Werten entsprechen.
                const st = erw && erw.strukturell.find((x) => x.tags.includes(tag) && x.vorhersage?.abschnitt
                  && x.vorhersage.abschnitt.selVon === refSec[i].sel);
                const d = { idx: i, art: "sel", ref: refSec[i].sel, got: m.sel, label: refSec[i].label,
                  refChars: refSec[i].textChars, gotChars: m.textChars };
                if (st) {
                  const a = st.vorhersage.abschnitt;
                  const selOk = m.sel === a.selNach, charOk = a.textCharsNach === undefined || m.textChars === a.textCharsNach;
                  d.erwartet = st.id; d.vorhersageErfuellt = selOk && charOk;
                  d.warum = `${selOk ? "sel wie vorhergesagt" : `sel ${a.selNach} vorhergesagt, gemessen ${m.sel}`}; ${charOk ? "Zeichenzahl wie vorhergesagt" : `Zeichenzahl ${a.textCharsNach} vorhergesagt, gemessen ${m.textChars}`}`;
                  if (selOk && charOk) { st.used++; struktErfuellt.push({ tag, ...d }); }
                  else { selBad++; findings.push({ tag, clause: "V-3", schwere: "blockiert", was: `${st.id} vorhergesagt, aber nicht eingetreten: ${d.warum}` }); }
                } else { selBad++; d.erwartet = false; }
                row.diffs.push(d);
                continue;   // Zeichenzahl eines anderen Abschnitts zu vergleichen waere sinnlos
              }
              cmpSections++;
              const kennung = m.id || m.sel;
              if (m.textChars !== refSec[i].textChars) {
                // Erwartungsliste: genau dieser sel, genau diese Zeile, genau von -> nach. Sonst Befund.
                const treffer = erw && erw.textChars.find((x) => x.tags.includes(tag) && (x.sel === kennung || x.sel === m.sel || x.sel === refSec[i].sel)
                  && x.von === refSec[i].textChars && x.nach === m.textChars);
                const d = { idx: i, art: "textChars", sel: m.sel, id: m.id || null, label: refSec[i].label,
                  ref: refSec[i].textChars, got: m.textChars, diff: m.textChars - refSec[i].textChars,
                  refHoehe: refSec[i].rect?.h ?? null, gotHoehe: m.rect?.h ?? null };
                if (treffer) { treffer.used++; d.erwartet = treffer.id; d.ursache = treffer.ursache || null; erwartetGeprueft.push({ tag, ...d }); }
                else { charBad++; d.erwartet = false; }
                row.diffs.push(d);
              } else if (erw) {
                // nullErwartet: hier DARF sich nichts bewegen. Gleichstand ist hier eine erfuellte Vorhersage.
                const n = erw.nullErwartet.find((x) => x.tags.includes(tag) && (x.sel === kennung || x.sel === m.sel));
                if (n) { n.used++; nullBestaetigt.push({ tag, id: n.id, sel: kennung, wert: m.textChars }); }
              }
            }
            row.measured = measured;
            const erwarteteHier = row.diffs.filter((d) => d.erwartet && d.erwartet !== false).length;
            row.clauses["V-3"] = { pass: selBad === 0, why: selBad === 0 ? `${measured} Abschnitte, je Index derselbe sel` : `${selBad} Abschnitte mit anderem sel oder fehlend` };
            row.clauses["V-4"] = { pass: selBad === 0 && charBad === 0,
              why: charBad === 0 ? `${measured - selBad} Zeichenzahlen gleich oder vorab erwartet${erwarteteHier ? ` (${erwarteteHier} erwartet)` : ""}` : `${charBad} Zeichenzahlen weichen ab und stehen NICHT in der Erwartungsliste` };
            if (selBad) findings.push({ tag, clause: "V-3", schwere: "blockiert", was: row.clauses["V-3"].why });
            if (charBad) findings.push({ tag, clause: "V-4", schwere: "blockiert",
              was: row.diffs.filter((d) => d.art === "textChars" && d.erwartet === false).map((d) => `${d.label||d.sel}: ${d.ref} -> ${d.got} (${d.diff > 0 ? "+" : ""}${d.diff})`).join(" | ") });
          }

          // ---- V-5: h1 ----
          const h1 = await ev(H1);
          row.h1 = { got: h1, ref: rr.h1 || null };
          if (!rr.h1 || typeof rr.h1.text !== "string") {
            row.clauses["V-5"] = { pass: null, why: "Vorzustand hat keinen h1-Text fuer diese Zeile" };
            aborts.push(`${tag}: h1 nicht verglichen (Vorzustand ohne h1)`);
          } else if (!h1) {
            row.clauses["V-5"] = { pass: false, why: `h1 fehlt jetzt, Vorzustand hatte "${rr.h1.text.slice(0, 50)}"` };
            findings.push({ tag, clause: "V-5", schwere: "blockiert", was: row.clauses["V-5"].why });
            cmpH1++;
          } else {
            cmpH1++;
            const same = h1.text === rr.h1.text;
            // Strukturelle Vorhersage fuer den h1? Dann wird der NEUE Text gegen die Vorhersage geprueft.
            const sh = !same && erw && erw.strukturell.find((x) => x.tags.includes(tag) && x.vorhersage?.h1
              && typeof x.vorhersage.h1 === "object" && x.vorhersage.h1.von === rr.h1.text);
            if (sh) {
              const ok = h1.text === sh.vorhersage.h1.nach;
              row.clauses["V-5"] = { pass: ok, why: ok ? `h1 wie in ${sh.id} vorhergesagt: "${rr.h1.text}" -> "${h1.text}"` : `${sh.id} sagte "${sh.vorhersage.h1.nach}" vorher, gemessen "${h1.text}"` };
              if (ok) struktErfuellt.push({ tag, art: "h1", erwartet: sh.id, von: rr.h1.text, nach: h1.text, vorhersageErfuellt: true });
              else findings.push({ tag, clause: "V-5", schwere: "blockiert", was: row.clauses["V-5"].why });
            } else {
              row.clauses["V-5"] = { pass: same, why: same ? "h1-Text zeichengleich" : `h1 "${rr.h1.text}" -> "${h1.text}"` };
              if (!same) findings.push({ tag, clause: "V-5", schwere: "blockiert", was: row.clauses["V-5"].why });
            }
            // nur gemeldet, nicht gewertet
            const info = [];
            if (h1.fontSize !== rr.h1.fontSize) info.push(`fontSize ${rr.h1.fontSize} -> ${h1.fontSize}`);
            if (rr.h1.y != null && Math.abs(h1.y - rr.h1.y) > 2) info.push(`y ${rr.h1.y} -> ${h1.y}`);
            if (rr.h1.h != null && Math.abs(h1.h - rr.h1.h) > 2) info.push(`Hoehe ${rr.h1.h} -> ${h1.h}`);
            if (info.length) row.h1Hinweis = info.join("; ");
          }

          const verdict = Object.values(row.clauses).some((c) => c.pass === false) ? "NEIN"
            : Object.values(row.clauses).some((c) => c.pass === null) ? "ABBRUCH" : "JA";
          row.urteil = verdict;
          console.log(`${tag.padEnd(28)} ${verdict.padEnd(7)} Abschnitte ${row.count.got}/${row.count.ref}  ${Object.entries(row.clauses).map(([k, v]) => k + "=" + (v.pass === true ? "JA" : v.pass === false ? "NEIN" : "?")).join(" ")}${row.h1Hinweis ? "  | Hinweis h1: " + row.h1Hinweis : ""}`);
          for (const d of row.diffs.slice(0, 6)) console.log(`      ${d.art} idx${d.idx}: ${JSON.stringify(d).slice(0, 180)}`);
        } catch (e) {
          row.error = String(e.message || e);
          row.urteil = "ABBRUCH";
          aborts.push(`${tag}: ${row.error}`);
          console.log(`${tag.padEnd(28)} ABBRUCH  ${row.error}`);
        }
        rows.push(row);
      }
    }
  }

  // ---------- Bindung ----------
  const pinEnd = await buildId();
  const pinned = !pinStart.error && !pinEnd.error && pinStart.commit === pinEnd.commit && pinStart.deployment === pinEnd.deployment;
  console.log(`/api/build Ende: ${pinEnd.commit ? pinEnd.commit.slice(0,7) + " " + (pinEnd.deployment||"") : JSON.stringify(pinEnd)} ${local ? "(lokal, Bindung nicht anwendbar)" : pinned ? "— gebunden" : "— BEWEGT, Lauf VOID"}`);

  // ---------- V-1 und V-6 ----------
  const v1 = !partial && rows.length === refRows.size && rows.every((r) => !r.error);
  // V-6 zaehlt einen strukturell veraenderten Abschnitt NUR mit, wenn seine Vorhersage EINGETRETEN ist -
  // angekuendigt allein genuegt nicht. Ohne Erwartungsliste ist struktAbschnitte 0 und V-6 ist wie zuvor.
  const struktAbschnitte = struktErfuellt.filter((s) => s.art === "sel").length;
  const v6 = !partial && cmpSections + struktAbschnitte === refSecTotal && cmpH1 === refH1Total;
  console.log("");
  console.log(`V-1 (alle ${refRows.size} Zeilen ohne Fehler): ${partial ? "entfaellt (Teilmenge)" : v1 ? "JA" : "NEIN"} - ${rows.length} Zeilen gelaufen, ${rows.filter((r) => r.error).length} mit Fehler`);
  console.log(`V-6 (es wurde etwas verglichen): ${partial ? "entfaellt (Teilmenge)" : v6 ? "JA" : "NEIN"} - ${cmpSections} von ${refSecTotal} Abschnittspaaren verglichen${struktAbschnitte ? ` + ${struktAbschnitte} strukturell veraendert und Vorhersage geprueft` : ""}, ${cmpH1} von ${refH1Total} h1-Paaren`);
  if (!partial && !v6) console.log(`      V-6 NEIN heisst ABBRUCH, nie JA: was nicht verglichen wurde, ist nicht bestanden.`);
  if (erw) {
    const offen = [...erw.textChars, ...erw.strukturell, ...erw.nullErwartet].filter((x) => !x.used);
    console.log("");
    console.log(`Erwartungsliste: ${erwartetGeprueft.length} Abweichung(en) erwartet und getroffen, ${struktErfuellt.length} strukturelle Vorhersage(n) erfuellt, ${nullBestaetigt.length} Null-Vorhersage(n) bestaetigt`);
    for (const e of erwartetGeprueft) console.log(`  erwartet ${e.erwartet}  ${e.tag} ${e.label || e.sel}: ${e.ref} -> ${e.got} (${e.diff > 0 ? "+" : ""}${e.diff})`);
    for (const s of struktErfuellt) console.log(`  erfuellt ${s.erwartet}  ${s.tag} ${s.art}: ${s.warum || `"${s.von}" -> "${s.nach}"`}`);
    if (offen.length) {
      console.log(`  Vorab registriert, aber NICHT eingetreten (${offen.length}) - gehoert in die Akte, ist kein Befund:`);
      for (const o of offen) console.log(`    ${o.id} (${o.sel || o.art}) auf ${o.tags.join(", ")}`);
    }
  }

  let gesamt;
  if (local) gesamt = findings.length === 0 && v6 ? "VORPRUEFUNG OHNE BEFUND (kein Urteil)" : findings.length ? "VORPRUEFUNG MIT BEFUND" : "VORPRUEFUNG UNVOLLSTAENDIG";
  else if (!pinned) gesamt = "VOID (Build hat sich bewegt)";
  else if (partial) gesamt = "TEILMENGE (kein Gesamturteil)";
  else if (!v1 || !v6) gesamt = "ABBRUCH";
  else gesamt = findings.length === 0 ? "JA" : "NEIN";

  console.log("");
  console.log(`Befunde: ${findings.length}`);
  for (const f of findings) console.log(`  [${f.schwere}] ${f.tag} ${f.clause}: ${String(f.was).slice(0, 300)}`);
  if (aborts.length) { console.log(`Nicht verglichen (${aborts.length}):`); for (const a of aborts) console.log(`  ${a}`); }
  console.log("");
  console.log(`GESAMTURTEIL W1-Abgleich: ${gesamt}   [${modus}]`);
  if (local) console.log(`Hinweis: ein lokaler Lauf ist eine Vorpruefung. Das W1 schliessende Urteil ist ein Lauf auf der Deployment-Kennung nach dem Push.`);

  writeFileSync(OUT, JSON.stringify({
    what: "W1-Abgleich: hat das Entfernen toter pub-Zweige etwas Sichtbares entfernt?",
    probe: "w1check.mjs", when: new Date().toISOString(),
    modus, local, base: BASE, ref: REF,
    refBuild: { start: ref.buildStart, end: ref.buildEnd, pinned: ref.pinned },
    buildStart: pinStart, buildEnd: pinEnd, pinned,
    vergleichsart: "im Blick gegen im Blick (sections[].textChars); Abgleich gegen inventory[].textChars ist verboten (6 Abschnitte weichen dort um -1 ab)",
    erwartet: { zeilen: refRows.size, abschnitte: refSecTotal, h1: refH1Total },
    verglichen: { abschnittspaare: cmpSections, h1Paare: cmpH1 },
    klauseln: { "V-1": v1, "V-6": v6 }, partial,
    erwartungsliste: erw ? { quelle: erw.quelle, kriterium: erw.kriterium,
      textChars: erw.textChars.length, strukturell: erw.strukturell.length, nullErwartet: erw.nullErwartet.length,
      nichtEingetreten: [...erw.textChars, ...erw.strukturell, ...erw.nullErwartet].filter((x) => !x.used).map((x) => ({ id: x.id, sel: x.sel || x.art, tags: x.tags })) } : null,
    erwartetGeprueft, struktErfuellt, nullBestaetigt,
    gesamturteil: gesamt, findings, aborts, rows,
  }, null, 1));
  console.log(`Ergebnis: ${OUT}`);
  try { ws.close(); } catch {}
  try { proc.kill(); } catch {}
  await sleep(400); process.exit(0);
}
main();

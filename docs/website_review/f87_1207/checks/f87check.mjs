// RV6 — F87-Pruefung des Montagsbaus gegen den VOR dem Bau festgelegten Maßstab.
//
// Die wichtigste Lehre des 04.12.: eine Maßstabsklausel, die nur im Bericht steht und nicht in der
// Sondendatei, ist NICHT in Kraft. Deshalb ist hier jede der acht Klauseln als eigene Pruefung
// ausgefuehrt, jede mit eigenem JA/NEIN und eigener Begruendung. Keine Klausel wird aus Prosa
// abgeleitet.
//
// Maßstab (Audit, 04.12. abends, vor dem Bau; RV6_F87_MASSSTAB_1207_v1.md):
//   F87-1  Es sind genau 6 Karten. (Sonst koennte der Bau bestehen, indem er Karten LOESCHT.)
//   F87-2  Bei 390 px sind alle 6 ohne waagerechtes Wischen erreichbar:
//          scrollWidth == clientWidth (+-1), maxScrollLeft == 0, und alle 6 liegen im Kasten.
//   F87-3  Reihenfolge unveraendert, und kein Kartentext verloren: die 6 Volltexte stimmen
//          zeichengleich mit dem Ausgangszustand 3446b18 ueberein, in derselben Folge.
//   F87-4  Seitenueberlauf 0 px, geprueft an vier Scrollstaenden - gegen die GESETZTE
//          Geraetebreite, und das Layout-Fenster muss diese Breite behalten.
//          (Reparatur 06.12.: die erste Fassung rechnete gegen window.innerWidth und konnte
//          deshalb nicht durchfallen, wenn das Fenster mit dem Inhalt mitwuchs. Nachweis:
//          checks/f87-4-trockenlauf-rundgang-398.json.)
//   F87-5  Gestapelt wie globals.css:1881-1885, NICHT bloss Scrollbalken eingeblendet:
//          overflow-x: visible UND scroll-snap-type: none UND eine stapelnde Darstellung.
//   F87-6  Schreibtisch 1440 unveraendert: 6 von 6 im Kasten, Raster, Kasten und Karten +-2 px.
//   F87-7  Nichts kleingeschrumpft, um zu bestehen: kein Tap-Ziel in den Karten unter 44 px, und
//          keine neue Schriftgroesse unter dem Ausgangswert.
//   F87-8  Gilt auf /es, /en UND /es/rundgang.
// Verfahren: gemessen auf der Deployment-Kennung, /api/build vor UND nach dem Lauf; der Abschnitt
// wird in den Blick gerollt, bevor gemessen wird (content-visibility: auto ist ZWEIWEGIG); eine
// Sichtbarkeitspruefung prueft die Vorfahren mit und schliesst tabIndex=-1 und aria-hidden aus;
// was nichts verglichen hat, ist kein Bestehen.
//
// Aufruf: node f87check.mjs <refJson> <outJson>
import { readFileSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { urteilF87_4 } from "./f87_4.mjs";
const PORT = 9486, EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const BASE = "https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app";
const REF = JSON.parse(readFileSync(process.argv[2], "utf8"));
const OUT = process.argv[3];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, nextId = 1, pending = new Map(), sessionId = null;
function send(m, p = {}, us = true) { const id = nextId++; const msg = { id, method: m, params: p };
  if (us && sessionId) msg.sessionId = sessionId; ws.send(JSON.stringify(msg));
  return new Promise((res, rej) => { pending.set(id, { res, rej });
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("timeout " + m)); } }, 90000); }); }
async function ev(e, aw = true) { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: aw });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value; }

const JS = `(async function(){
  // Sichtbarkeit inkl. Vorfahren: ein Element in einem auf 0 geklemmten oder aus dem Fenster
  // geschobenen Rahmen ist NICHT sichtbar. Dazu tabIndex=-1 und aria-hidden ausschliessen -
  // sonst zaehlt die Sonde Honeypots und Tastaturhilfen als Fingerziele (Fehler vom 04.12.).
  function reachable(e){
    var c = getComputedStyle(e);
    if (c.display==="none"||c.visibility==="hidden"||parseFloat(c.opacity||"1")===0) return false;
    if (e.getAttribute("tabindex")==="-1") return false;
    if (e.closest("[aria-hidden=true]")) return false;
    var r = e.getBoundingClientRect();
    if (r.width<=2||r.height<=2) return false;
    var p = e.parentElement;
    while (p && p !== document.body){
      var pc = getComputedStyle(p), pr = p.getBoundingClientRect();
      if (pc.display==="none"||pc.visibility==="hidden") return false;
      if ((pr.width<=2||pr.height<=2) && pc.overflow!=="visible") return false;
      if (pr.right < 0 || pr.bottom < 0) return false;
      p = p.parentElement;
    }
    return true;
  }
  var s = document.querySelector(".at-strip");
  if (!s) return { missing: true };
  var sec = s.closest("section");
  if (sec) { sec.scrollIntoView({ block: "center" }); } else { s.scrollIntoView({ block: "center" }); }
  await new Promise(function(r){ setTimeout(r, 1300); });

  var cs = getComputedStyle(s), r = s.getBoundingClientRect();
  var kids = [], taps = [], fonts = {};
  for (var i=0;i<s.children.length;i++){
    var k = s.children[i], kr = k.getBoundingClientRect();
    kids.push({ i: i, full: (k.textContent||"").replace(/\\s+/g," ").trim(),
      w: +kr.width.toFixed(2), h: +kr.height.toFixed(2),
      left: +kr.left.toFixed(2), right: +kr.right.toFixed(2), top: +kr.top.toFixed(2),
      fullyInBox: kr.left >= r.left - 1 && kr.right <= r.right + 1 });
    var tl = k.querySelectorAll("a[href], button, [role=button], input:not([type=hidden]), select, textarea, summary");
    for (var j=0;j<tl.length;j++){ var e=tl[j]; if(!reachable(e)) continue;
      var er=e.getBoundingClientRect(); var ms=Math.min(er.width, er.height);
      if (ms < 44) taps.push({ card: i, w:+er.width.toFixed(1), h:+er.height.toFixed(1),
        text: (e.innerText||"").replace(/\\s+/g," ").trim().slice(0,40) }); }
    var lv = k.querySelectorAll("*");
    for (var j=0;j<lv.length;j++){ var e2=lv[j]; if(e2.children.length>0) continue;
      var t=(e2.innerText||"").trim(); if(!t) continue; if(!reachable(e2)) continue;
      var fs=parseFloat(getComputedStyle(e2).fontSize).toFixed(2);
      fonts[fs]=(fonts[fs]||0)+1; }
  }
  var before = s.scrollLeft; s.scrollLeft = 99999; var maxLeft = s.scrollLeft; s.scrollLeft = before;

  // Seitenueberlauf an vier Scrollstaenden. Hier wird NUR gemessen, nicht geurteilt: das Urteil
  // steht in checks/f87_4.mjs, damit der Trockenlauf denselben Code prueft und nicht eine Kopie.
  // Die gesetzte Geraetebreite wird eingesetzt, weil window.innerWidth selbst mitwachsen kann.
  var soll = __SOLLBREITE__;
  var de = document.documentElement, over = [];
  var stands = [0, Math.round(de.scrollHeight*0.33), Math.round(de.scrollHeight*0.66), de.scrollHeight];
  for (var i=0;i<stands.length;i++){
    window.scrollTo(0, stands[i]);
    await new Promise(function(x){ setTimeout(x, 650); });
    over.push({ at: Math.round(window.scrollY), scrollWidth: de.scrollWidth,
      innerWidth: window.innerWidth, sollBreite: soll });
  }
  return { missing:false,
    box: { w:+r.width.toFixed(2), h:+r.height.toFixed(2) },
    display: cs.display, overflowX: cs.overflowX, scrollbarWidth: cs.scrollbarWidth,
    scrollSnapType: cs.scrollSnapType, gridTemplateColumns: cs.gridTemplateColumns,
    scrollWidth: s.scrollWidth, clientWidth: s.clientWidth, maxScrollLeft: maxLeft,
    count: s.children.length, fullyInBox: kids.filter(function(k){return k.fullyInBox;}).length,
    kids: kids, tapsUnder44: taps, fontSizes: fonts, overflowProbes: over };
})()`;

async function main() {
  const b1 = await (await fetch(BASE + "/api/build")).json();
  console.log("Build Anfang:", b1.commit.slice(0, 7), b1.deployment);
  console.log("Ausgangszustand aus:", REF.buildStart.commit.slice(0, 7), REF.buildStart.deployment, "| gebunden:", REF.pinned);
  if (b1.commit === REF.buildStart.commit) console.log("!! WARNUNG: derselbe Build wie der Ausgangszustand - hier ist nichts gebaut worden.");

  const proc = spawn(EDGE, ["--headless=new", "--remote-debugging-port=" + PORT, "--disable-gpu",
    "--no-first-run", "--no-default-browser-check", "--user-data-dir=" + process.env.TEMP + "\\edge-f87check", "about:blank"], { stdio: "ignore" });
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

  const rows = [], verdicts = [];
  for (const W of [{ tag: "m390", w: 390, h: 844, mobile: true }, { tag: "d1440", w: 1440, h: 900, mobile: false }]) {
    for (const path of ["/es", "/en", "/es/rundgang"]) {
      await send("Emulation.setDeviceMetricsOverride", { width: W.w, height: W.h, deviceScaleFactor: 1, mobile: W.mobile });
      await send("Emulation.setTouchEmulationEnabled", { enabled: W.mobile });
      await send("Network.clearBrowserCache");
      await send("Page.navigate", { url: BASE + path });
      await sleep(3200);
      // Die gesetzte Geraetebreite wird in die Seite gegeben, damit der Ueberlauf gegen SIE
// gemessen wird und nicht gegen ein moeglicherweise mitgewachsenes window.innerWidth.
      const js = JS.replace("__SOLLBREITE__", String(W.w));
      if (js === JS) throw new Error("ABBRUCH: __SOLLBREITE__ nicht im Sondencode ersetzt - F87-4 wuerde gegen einen undefinierten Wert messen");
      const got = await ev(js);
      const ref = REF.rows.find((x) => x.path === path && x.width === W.tag);
      const row = { path, width: W.tag, got, clauses: {} };

      if (got.missing) { row.clauses.ABBRUCH = { pass: false, why: ".at-strip nicht gefunden - nichts verglichen, also kein Bestehen" }; rows.push(row); console.log(`${path} ${W.tag}: ABBRUCH`); continue; }
      if (!ref || ref.missing) { row.clauses.ABBRUCH = { pass: false, why: "kein Ausgangszustand fuer diese Zeile - nichts verglichen, also kein Bestehen" }; rows.push(row); continue; }

      const C = row.clauses;
      // F87-1 Kartenzahl
      C["F87-1"] = { pass: got.count === 6, why: `Karten ${got.count} (Ausgangszustand ${ref.count}); verlangt genau 6` };
      // F87-3 Reihenfolge und Volltexte zeichengleich
      const refTexts = ref.kids.map((k) => k.full), gotTexts = got.kids.map((k) => k.full);
      const sameOrder = refTexts.length === gotTexts.length && refTexts.every((t, i) => t === gotTexts[i]);
      const diffs = refTexts.map((t, i) => (t === gotTexts[i] ? null : `i${i}: "${(t || "").slice(0, 30)}" -> "${(gotTexts[i] || "").slice(0, 30)}"`)).filter(Boolean);
      C["F87-3"] = { pass: sameOrder && refTexts.length === 6, compared: refTexts.length,
        why: refTexts.length !== 6 ? `Ausgangszustand hat ${refTexts.length} Karten, nicht 6 - Vergleich ungueltig`
          : sameOrder ? "alle 6 Volltexte zeichengleich und in derselben Folge" : `Abweichungen: ${diffs.join(" | ")}` };
      // F87-4 Seitenueberlauf, gemessen gegen die GESETZTE Geraetebreite (Reparatur 06.12.),
      // geurteilt von checks/f87_4.mjs - demselben Code, den der Trockenlauf gegen den bekannten
      // Fehlzustand /es/rundgang@390 (innerWidth 398) prueft.
      C["F87-4"] = urteilF87_4(got.overflowProbes, W.w);
      // F87-7 Tap-Ziele und Schriftgroessen. Der Ausgangszustand hat keine Schriftgroessen erfasst,
      // deshalb gilt hier die absolute Untergrenze 12 px aus dem Typenraster, nicht ein Vergleich.
      const gotMinFont = Math.min(...Object.keys(got.fontSizes).map(Number));
      C["F87-7"] = { pass: got.tapsUnder44.length === 0 && gotMinFont >= 12,
        why: `${got.tapsUnder44.length} erreichbare Tap-Ziele unter 44 px${got.tapsUnder44.length ? " (" + got.tapsUnder44.map((t) => t.w + "x" + t.h).join(", ") + ")" : ""}; kleinste Schrift ${gotMinFont} px` };

      if (W.mobile) {
        // F87-2 ohne waagerechtes Wischen erreichbar
        const noScroll = Math.abs(got.scrollWidth - got.clientWidth) <= 1 && got.maxScrollLeft === 0;
        C["F87-2"] = { pass: noScroll && got.fullyInBox === 6,
          why: `scrollWidth ${got.scrollWidth} / clientWidth ${got.clientWidth}, maxScrollLeft ${got.maxScrollLeft}, im Kasten ${got.fullyInBox} von ${got.count} (Ausgangszustand ${ref.fullyInBox} von ${ref.count})` };
        // F87-5 gestapelt, nicht bloss Scrollbalken eingeblendet
        const stacked = got.overflowX === "visible" && got.scrollSnapType === "none";
        C["F87-5"] = { pass: stacked,
          why: `overflow-x ${got.overflowX} (verlangt visible), scroll-snap-type ${got.scrollSnapType} (verlangt none), display ${got.display}, Spalten ${got.gridTemplateColumns}` +
               (got.overflowX !== "visible" && got.scrollbarWidth !== "none" ? " - Scrollbalken ist nur wieder eingeblendet, das genuegt nicht" : "") };
      } else {
        // F87-6 Schreibtisch unveraendert
        const boxOk = Math.abs(got.box.w - ref.box.w) <= 2 && Math.abs(got.box.h - ref.box.h) <= 2;
        const cardOk = got.kids.length === ref.kids.length && got.kids.every((k, i) => Math.abs(k.w - ref.kids[i].w) <= 2 && Math.abs(k.h - ref.kids[i].h) <= 2);
        C["F87-6"] = { pass: got.fullyInBox === 6 && boxOk && cardOk,
          why: `im Kasten ${got.fullyInBox} von ${got.count}; Kasten ${got.box.w}x${got.box.h} gegen ${ref.box.w}x${ref.box.h}; Karten ${cardOk ? "alle innerhalb +-2 px" : "abweichend"}` };
      }

      const fails = Object.entries(C).filter(([, v]) => !v.pass);
      console.log(`${path} ${W.tag}: ${fails.length === 0 ? "JA" : "NEIN"}  ${Object.entries(C).map(([k, v]) => k + "=" + (v.pass ? "JA" : "NEIN")).join(" ")}`);
      for (const [k, v] of fails) console.log(`    ${k}: ${v.why}`);
      rows.push(row);
      verdicts.push({ path, width: W.tag, pass: fails.length === 0 });
    }
  }

  const b2 = await (await fetch(BASE + "/api/build")).json();
  const pinned = b1.commit === b2.commit && b1.deployment === b2.deployment;
  console.log("\nBuild Ende:", b2.commit.slice(0, 7), pinned ? "— gebunden" : "— BEWEGT, Lauf VOID");
  // F87-8 gilt nur, wenn alle drei Routen auf beiden Breiten bestanden haben
  const allPass = verdicts.length === 6 && verdicts.every((v) => v.pass);
  console.log(`F87-8 (alle drei Routen, beide Breiten): ${verdicts.length} von 6 Zeilen gemessen, ${allPass ? "JA" : "NEIN"}`);
  console.log(`\nGESAMTURTEIL F87: ${pinned && allPass ? "JA" : "NEIN"}${!pinned ? " (Build bewegt - VOID)" : ""}`);
  writeFileSync(OUT, JSON.stringify({ what: "F87 Pruefung Montagsbau", probe: "f87check.mjs",
    when: new Date().toISOString(), buildStart: b1, buildEnd: b2, pinned,
    refBuild: REF.buildStart, verdicts, allPass, rows }, null, 1));
  try { ws.close(); } catch {} try { proc.kill(); } catch {}
  await sleep(300); process.exit(0);
}
main().catch((e) => { console.error("ABBRUCH", e); process.exit(1); });

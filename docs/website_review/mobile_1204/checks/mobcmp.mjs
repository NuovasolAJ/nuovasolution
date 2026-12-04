// RV6 — Auswertung Handy gegen Schreibtisch, offline aus mobile-1204-3446b18.json.
// Vergleicht je Route Abschnitt fuer Abschnitt. Der tragende Vergleich ist `textChars`
// (aus textContent), weil `content-visibility: auto` jedes innerText-Mass ausserhalb des
// Blickfelds auf 0 setzt - gemessen wurde jeder Abschnitt zwar im Blick, aber textChars ist
// zusaetzlich rendering-unabhaengig und deshalb der ehrlichere Massstab fuer "fehlt am Handy".
import { readFileSync } from "node:fs";
const J = JSON.parse(readFileSync(process.argv[2], "utf8"));
const by = new Map();
for (const r of J.rows) by.set(`${r.key}|${r.locale}|${r.width}`, r);

const keys = [...new Set(J.rows.map((r) => `${r.key}|${r.locale}`))];
console.log(`Build: ${J.buildStart.commit.slice(0, 7)} ${J.buildStart.deployment} | gebunden: ${J.pinned}`);
console.log(`Zeilen: ${J.rows.length}  Fehler: ${J.rows.filter((r) => r.error).length}`);
for (const r of J.rows.filter((r) => r.error)) console.log(`  FEHLER ${r.tag}: ${r.error}`);
console.log("");

const findings = [];
const add = (route, section, finding, sev, suggestion) => findings.push({ route, section, finding, sev, suggestion });

for (const k of keys) {
  const [key, loc] = k.split("|");
  const m = by.get(`${key}|${loc}|m390`), d = by.get(`${key}|${loc}|d1440`);
  if (!m || !d || m.error || d.error) { console.log(`== ${k}: unvollstaendig, uebersprungen`); continue; }
  console.log(`===== ${key} / ${loc}   doc m390=${m.docHeight}px  d1440=${d.docHeight}px   (Faktor ${(m.docHeight / d.docHeight).toFixed(2)})`);

  // ---- h1 exakt ----
  const mh = m.h1, dh = d.h1;
  if (mh && dh) {
    const same = mh.text === dh.text;
    console.log(`  h1 ${same ? "gleich" : "ABWEICHEND"}: m="${mh.text.slice(0, 60)}" (${mh.fontSize}, ${mh.h}px hoch, y=${mh.y})`);
    if (!same) {
      console.log(`                      d="${dh.text.slice(0, 60)}" (${dh.fontSize})`);
      add(`${key}/${loc}`, "Hero h1", `Hero-Text weicht ab: Handy "${mh.text}" gegen Schreibtisch "${dh.text}"`, "stört", "Abweichung bestaetigen oder vereinheitlichen (Copy)");
    }
  } else if (!mh) {
    console.log(`  h1 FEHLT am Handy (Schreibtisch: ${dh ? '"' + dh.text.slice(0, 50) + '"' : "auch keins"})`);
    if (dh) add(`${key}/${loc}`, "Hero h1", "Kein h1 am Handy, auf dem Schreibtisch schon", "blockiert", "h1 auch am Handy rendern");
  }

  // ---- waagerechter Ueberlauf ----
  const mOver = Math.max(...m.overflowProbes.map((p) => p.over));
  const dOver = Math.max(...d.overflowProbes.map((p) => p.over));
  if (mOver > 1) {
    const culprits = m.sections.flatMap((s) => s.overflowing.map((o) => `${s.label.slice(0, 20)}: ${o.sel} (${o.left}..${o.right})`)).slice(0, 4);
    console.log(`  WAAGERECHTER UEBERLAUF am Handy: ${mOver}px  ${culprits.join(" | ")}`);
    add(`${key}/${loc}`, "ganze Seite", `Waagerechter Scrollbalken am Handy: scrollWidth ${m.overflowProbes.find((p) => p.over === mOver).scrollWidth} gegen Fenster 390 (+${mOver}px). Verursacher: ${culprits.join("; ") || "nicht lokalisiert"}`, "blockiert", "Ueberlaufendes Element auf max-width: 100% bzw. overflow-x: hidden am Container");
  } else {
    console.log(`  Ueberlauf: Handy 0, Schreibtisch ${dOver}`);
  }

  // ---- Abschnitte paaren ----
  const mSec = new Map(m.sections.map((s) => [s.label + "|" + (s.id || ""), s]));
  const dSec = new Map(d.sections.map((s) => [s.label + "|" + (s.id || ""), s]));
  const allLabels = [...new Set([...mSec.keys(), ...dSec.keys()])];
  console.log(`  Abschnitte: Handy ${m.sections.length}, Schreibtisch ${d.sections.length}`);
  for (const lab of allLabels) {
    const sm = mSec.get(lab), sd = dSec.get(lab);
    const name = lab.split("|")[0].slice(0, 44);
    if (!sm && sd) {
      console.log(`    FEHLT am Handy: "${name}" (Schreibtisch h=${sd.rect.h}, text=${sd.textChars})`);
      add(`${key}/${loc}`, name, `Abschnitt auf dem Schreibtisch vorhanden (${sd.textChars} Zeichen), am Handy nicht als Abschnitt gefunden`, "stört", "pruefen, ob Absicht (m-hide) oder Verlust");
      continue;
    }
    if (sm && !sd) {
      console.log(`    nur am Handy: "${name}" (h=${sm.rect.h}, text=${sm.textChars})`);
      continue;
    }
    const ratio = sd.textChars > 0 ? sm.textChars / sd.textChars : 1;
    const flags = [];
    if (sm.display === "none") flags.push("display:none am Handy (Absicht)");
    else if (sm.rect.h < 4) flags.push(`sichtbar aber ohne Flaeche (h=${sm.rect.h})`);
    if (ratio < 0.8 && sd.textChars > 60) flags.push(`Text am Handy ${sm.textChars} gegen ${sd.textChars} (${Math.round((1 - ratio) * 100)}% weniger)`);
    if (sm.innerChars === 0 && sm.textChars > 60) flags.push(`im Blick 0 gerenderte Zeichen bei ${sm.textChars} im DOM`);
    if (flags.length) {
      console.log(`    ${name}: ${flags.join(" | ")}`);
      if (ratio < 0.8 && sd.textChars > 60) {
        add(`${key}/${loc}`, name, `Am Handy ${Math.round((1 - ratio) * 100)}% weniger Text als auf dem Schreibtisch (${sm.textChars} gegen ${sd.textChars} Zeichen)`, "stört", "pruefen, ob die weggelassene Aussage am Handy fehlt oder bewusst gekuerzt ist (Copy)");
      }
      if (sm.rect.h < 4 && sm.display !== "none") {
        add(`${key}/${loc}`, name, `Abschnitt am Handy sichtbar, aber ohne Flaeche (Hoehe ${sm.rect.h}px)`, "blockiert", "Ursache im Layout suchen");
      }
    }
  }

  // ---- Tap-Ziele ----
  for (const [tagName, row] of [["Handy", m], ["Schreibtisch", d]]) {
    const taps = row.sections.flatMap((s) => s.tapsUnder44.map((t) => ({ ...t, sec: s.label })));
    const real = taps.filter((t) => !t.inProse && t.w > 2 && t.h > 2);
    const tiny = taps.filter((t) => t.w <= 2 || t.h <= 2);
    const prose = taps.filter((t) => t.inProse && t.w > 2 && t.h > 2);
    if (tagName === "Handy") {
      console.log(`  Tap-Ziele < 44px am Handy: ${real.length} echte, ${prose.length} in Fliesztext, ${tiny.length} 1-px (Tastaturhilfen)`);
      for (const t of real.slice(0, 6)) {
        console.log(`     ${t.w}x${t.h}  ${t.sel}  "${t.text}"  [${t.sec.slice(0, 24)}]`);
        add(`${key}/${loc}`, t.sec.slice(0, 40), `Tap-Ziel ${t.w}x${t.h}px unter 44px: ${t.sel} "${t.text}"`, "stört", "Trefferflaeche auf >= 44px bringen (Polsterung mit negativem Rand, wie auth-forms.tsx:431)");
      }
      for (const t of prose.slice(0, 4)) console.log(`     (Fliesztext) ${t.w}x${t.h}  ${t.sel}  "${t.text}"`);
    }
  }

  // ---- Schrift unter 14 px ----
  const agg = (row) => { const a = {}; for (const s of row.sections) for (const [kk, v] of Object.entries(s.textUnder14)) a[kk] = (a[kk] || 0) + v.count; return a; };
  const ma = agg(m), da = agg(d);
  const mTotal = Object.values(ma).reduce((x, y) => x + y, 0);
  const dTotal = Object.values(da).reduce((x, y) => x + y, 0);
  const only12 = Object.entries(ma).filter(([kk]) => /@12\./.test(kk));
  console.log(`  Schrift < 14px: Handy ${mTotal} Stellen (davon ${only12.reduce((n, [, v]) => n + v, 0)} bei 12px), Schreibtisch ${dTotal}`);
  if (only12.length) console.log(`     12px-Klassen: ${only12.map(([kk, v]) => kk.replace(" @12.00px", "") + " x" + v).join(", ")}`);

  // ---- Bilder ----
  const mImgs = m.sections.flatMap((s) => s.images);
  const dist = mImgs.filter((i) => i.distorted);
  const over = mImgs.filter((i) => i.oversize !== null && i.oversize > 1.8);
  console.log(`  Bilder am Handy: ${mImgs.length}, verzerrt ${dist.length}, ueberdimensioniert (>1,8x) ${over.length}`);
  for (const i of dist) add(`${key}/${loc}`, "Bild", `Bild verzerrt: ${i.sel} ${i.src} gerendert ${i.rendered.join("x")} gegen natuerlich ${i.natural.join("x")}, object-fit: ${i.objectFit || "(keins)"}`, "stört", "object-fit: cover setzen oder Zuschnitt liefern");
  for (const i of over.slice(0, 5)) {
    console.log(`     ueberdimensioniert ${i.oversize}x: ${i.src} natuerlich ${i.natural.join("x")} fuer ${i.rendered.join("x")}`);
    add(`${key}/${loc}`, "Bild", `Am Handy wird ${i.src} mit ${i.natural[0]}px Breite geladen fuer ${i.rendered[0]}px Anzeige (Faktor ${i.oversize})`, "kosmetisch", "sizes/srcset fuer 390px ergaenzen");
  }

  // ---- abgeschnittener Inhalt ----
  const mClip = m.sections.flatMap((s) => s.clipped.map((c) => ({ ...c, sec: s.label })));
  const realClip = mClip.filter((c) => c.client[0] > 2 && c.client[1] > 2 && (c.scroll[0] > c.client[0] + 2 || c.scroll[1] > c.client[1] + 2));
  if (realClip.length) {
    console.log(`  abgeschnitten am Handy: ${realClip.length}`);
    for (const c of realClip.slice(0, 5)) {
      console.log(`     ${c.sel} Kasten ${c.client.join("x")} Inhalt ${c.scroll.join("x")} (${c.overflow}) "${c.text}"`);
      const horiz = c.scroll[0] > c.client[0] + 2;
      add(`${key}/${loc}`, c.sec.slice(0, 40), `${horiz ? "Waagerecht" : "Senkrecht"} abgeschnitten: ${c.sel} Kasten ${c.client.join("x")} gegen Inhalt ${c.scroll.join("x")} — "${c.text}"`, horiz ? "stört" : "kosmetisch", horiz ? "Umbruch erlauben oder Kasten verbreitern" : "Hoehe freigeben oder Inhalt kuerzen");
    }
  }

  // ---- Stapel: Spaltenzahl und Reihenfolge ----
  for (const sm of m.sections) {
    const sd = dSec.get(sm.label + "|" + (sm.id || ""));
    if (!sd) continue;
    for (const st of sm.stacks) {
      const sdt = sd.stacks.find((x) => x.container === st.container);
      if (!sdt) continue;
      const mOrder = st.kids.map((k) => k.label).join(" > ");
      const dOrder = sdt.kids.map((k) => k.label).join(" > ");
      if (mOrder !== dOrder) {
        console.log(`  STAPELREIHENFOLGE weicht ab in "${sm.label.slice(0, 30)}" ${st.container}`);
        console.log(`     Handy:        ${mOrder}`);
        console.log(`     Schreibtisch: ${dOrder}`);
        add(`${key}/${loc}`, sm.label.slice(0, 40), `Kartenreihenfolge am Handy anders als auf dem Schreibtisch: "${mOrder}" gegen "${dOrder}"`, "stört", "Reihenfolge im DOM festlegen statt per order/grid-flow");
      }
      if (st.gridCols !== sdt.gridCols) console.log(`  ${sm.label.slice(0, 26)} ${st.container}: Spalten Handy ${st.gridCols}, Schreibtisch ${sdt.gridCols} (${st.display})`);
    }
  }

  // ---- Aufnahmen ----
  const notes = [...(m.notes || []), ...(d.notes || [])];
  if (notes.length) console.log(`  Hinweise zu den Aufnahmen: ${notes.join(" | ")}`);
  console.log("");
}

console.log("\n################ BEFUNDE GESAMMELT ################");
const order = { "blockiert": 0, "stört": 1, "kosmetisch": 2 };
findings.sort((a, b) => order[a.sev] - order[b.sev]);
console.log(`insgesamt ${findings.length}: blockiert ${findings.filter((f) => f.sev === "blockiert").length}, stoert ${findings.filter((f) => f.sev === "stört").length}, kosmetisch ${findings.filter((f) => f.sev === "kosmetisch").length}`);
for (const f of findings) console.log(`[${f.sev}] ${f.route} · ${f.section}\n    ${f.finding}\n    -> ${f.suggestion}`);

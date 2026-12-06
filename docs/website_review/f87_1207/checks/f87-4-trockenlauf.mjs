// Trockenlauf fuer die reparierte Klausel F87-4.
//
// Zweck: beweisen, dass die Klausel den BEKANNTEN Fehlzustand durchfallen laesst. Eine Pruefung,
// die den bekannten Fehlzustand nicht durchfallen laesst, ist wertlos - und genau das war die
// erste Fassung von F87-4: sie rechnete gegen window.innerWidth, und auf /es/rundgang bei
// gesetzten 390 px betrug window.innerWidth selbst 398. Beide Werte waren gemeinsam gewachsen,
// die Differenz blieb 0, die Klausel meldete "kein Ueberlauf" - bei 8 px Ueberbreite.
//
// Grundlage sind die am 04.12. auf 3446b18 / dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z aufgenommenen
// Rohwerte aus f87-ref-3446b18.json (Felder pageScrollWidth und innerWidth je Zeile). Geurteilt
// wird mit urteilF87_4 aus f87_4.mjs - demselben Code, den die Sonde am Montag aufruft, nicht mit
// einem Nachbau.
//
// Aufruf: node f87-4-trockenlauf.mjs <refJson> <outJson>
import { readFileSync, writeFileSync } from "node:fs";
import { urteilF87_4 } from "./f87_4.mjs";

const REF = JSON.parse(readFileSync(process.argv[2], "utf8"));
const OUT = process.argv[3];
const SOLL = { m390: 390, d1440: 1440 };

// Die alte, blinde Fassung - nur zum Vergleich, damit der Unterschied belegt ist.
const altesUrteil = (p) => Math.max(0, p.scrollWidth - p.innerWidth) === 0;

const faelle = [];
for (const r of REF.rows) {
  if (r.missing) continue;
  const soll = SOLL[r.width];
  if (!soll) throw new Error(`ABBRUCH: keine Sollbreite fuer Breite ${r.width} hinterlegt`);
  // Der Ausgangszustand hat je Zeile EINE Messung aufgenommen, nicht vier Scrollstaende.
  // Fuer den Trockenlauf genuegt sie: geprueft wird die Entscheidungsregel, nicht die Abdeckung.
  const roh = [{ at: 0, scrollWidth: r.pageScrollWidth, innerWidth: r.innerWidth, sollBreite: soll }];
  const neu = urteilF87_4(roh, soll);
  faelle.push({
    zeile: `${r.path} ${r.width}`, sollBreite: soll,
    pageScrollWidth: r.pageScrollWidth, innerWidth: r.innerWidth,
    altGemessen: r.pageOverflow, altUrteil: altesUrteil(roh[0]) ? "JA" : "NEIN",
    neuUrteil: neu.pass ? "JA" : "NEIN", neuMaxOver: neu.maxOver, neuMaxStretch: neu.maxStretch,
    neuWhy: neu.why,
  });
}

// Was der Trockenlauf belegen muss:
//  (1) genau die bekannte Fehlzeile faellt neu durch: /es/rundgang m390
//  (2) alle anderen Zeilen bestehen weiter - die Reparatur erfindet keine Befunde
//  (3) die alte Fassung liess die Fehlzeile durch - der blinde Fleck ist damit belegt
const fehlzeile = faelle.find((f) => f.zeile === "/es/rundgang m390");
const andere = faelle.filter((f) => f !== fehlzeile);
const b1 = !!fehlzeile && fehlzeile.neuUrteil === "NEIN" && fehlzeile.neuMaxOver === 8 && fehlzeile.neuMaxStretch === 8;
const b2 = andere.length === 5 && andere.every((f) => f.neuUrteil === "JA");
const b3 = !!fehlzeile && fehlzeile.altUrteil === "JA";

// Zusatzprobe: die Abbruchwege. Was nichts verglichen hat, darf nie bestehen.
const abbruch = [
  { name: "keine Messung", r: urteilF87_4([], 390) },
  { name: "Rohwert fehlt", r: urteilF87_4([{ at: 0, scrollWidth: 390, innerWidth: undefined, sollBreite: 390 }], 390) },
  { name: "falsche Sollbreite im Wert", r: urteilF87_4([{ at: 0, scrollWidth: 390, innerWidth: 390, sollBreite: 360 }], 390) },
  { name: "Sollbreite unbrauchbar", r: urteilF87_4([{ at: 0, scrollWidth: 390, innerWidth: 390, sollBreite: 390 }], NaN) },
];
const b4 = abbruch.every((a) => a.r.pass === false);

for (const f of faelle)
  console.log(`${f.zeile.padEnd(20)} soll ${String(f.sollBreite).padEnd(5)} scrollWidth ${String(f.pageScrollWidth).padEnd(5)} innerWidth ${String(f.innerWidth).padEnd(5)} | alt ${f.altUrteil.padEnd(4)} neu ${f.neuUrteil.padEnd(4)} (Ueberlauf ${f.neuMaxOver}, Fenster +${f.neuMaxStretch})`);
console.log("");
for (const a of abbruch) console.log(`Abbruchweg "${a.name}": ${a.r.pass ? "BESTANDEN - FALSCH" : "kein Bestehen - richtig"} (${a.r.why})`);
console.log("");
console.log(`(1) bekannte Fehlzeile faellt neu durch (8 px):        ${b1 ? "JA" : "NEIN"}`);
console.log(`(2) die anderen 5 Zeilen bestehen weiter:              ${b2 ? "JA" : "NEIN"}`);
console.log(`(3) die alte Fassung liess die Fehlzeile durch:        ${b3 ? "JA" : "NEIN"}`);
console.log(`(4) alle vier Abbruchwege bestehen nicht:              ${b4 ? "JA" : "NEIN"}`);
console.log(`\nTROCKENLAUF F87-4: ${b1 && b2 && b3 && b4 ? "JA - die Klausel laesst den bekannten Fehlzustand durchfallen" : "NEIN"}`);

writeFileSync(OUT, JSON.stringify({
  what: "Trockenlauf der reparierten Klausel F87-4 gegen den bekannten Fehlzustand",
  probe: "f87-4-trockenlauf.mjs", urteilsmodul: "f87_4.mjs",
  when: new Date().toISOString(),
  grundlage: { datei: "f87-ref-3446b18.json", build: REF.buildStart, gebunden: REF.pinned },
  fehler: "Die erste Fassung rechnete scrollWidth - window.innerWidth. /es/rundgang@390 hat selbst innerWidth 398: beide Werte wuchsen gemeinsam, die Differenz blieb 0, 8 px Ueberbreite wurden als 0 gemeldet. Gefunden hat das Redesign (Kommentar in globals.css zu c5b6b2a), nicht ich - meine Sonde konnte es strukturell nicht sehen.",
  bedingungen: { fehlzeileFaelltDurch: b1, andereBestehenWeiter: b2, alteFassungLiessDurch: b3, abbruchwegeBestehenNicht: b4 },
  urteil: b1 && b2 && b3 && b4 ? "JA" : "NEIN",
  faelle, abbruch: abbruch.map((a) => ({ name: a.name, pass: a.r.pass, why: a.r.why })),
}, null, 1));
console.log("\ngeschrieben:", OUT);

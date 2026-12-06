// F87-4 — das Urteil ueber den Seitenueberlauf, als eigenes Modul.
//
// Warum eigenes Modul: der Trockenlauf muss GENAU diesen Code pruefen und nicht eine Kopie davon.
// Eine nachgebaute Pruefung beweist nur, dass die Kopie durchfaellt. Deshalb rechnet die Seite
// selbst nichts aus - sie liefert nur die Rohwerte (scrollWidth, innerWidth, sollBreite) - und
// hier wird daraus der Ueberlauf gebildet und geurteilt. Sonde und Trockenlauf rufen dieselbe
// Funktion.
//
// Reparatur 06.12.2026, mein eigener Fehler, von Redesign aufgedeckt:
// Die erste Fassung rechnete `documentElement.scrollWidth - window.innerWidth`. Das ist blind fuer
// genau den Fall, der hier zaehlt: ist der Inhalt breiter als das Geraet, kann sich das
// LAYOUT-Fenster selbst verbreitern; dann wachsen beide Werte gemeinsam und die Differenz bleibt 0.
// Auf 3446b18 meldet /es/rundgang bei gesetzten 390 px ein window.innerWidth von 398 (die 17
// anderen Telefonzeilen: 390) - die Seite war 8 px zu breit, und meine Klausel konnte das nicht
// sehen. Gemessen wird deshalb gegen die GESETZTE Geraetebreite, und zusaetzlich muss das Fenster
// diese Breite behalten.

export function ueberlauf(p, sollW) {
  // Der Ueberlauf ist das Maximum aus zwei Wegen, auf denen die Seite zu breit sein kann:
  // der Inhalt ragt ueber die Geraetebreite hinaus, ODER das Fenster selbst ist mitgewachsen.
  return Math.max(0, p.scrollWidth - sollW, p.innerWidth - sollW);
}

export function urteilF87_4(probes, sollW) {
  if (!Array.isArray(probes) || probes.length === 0)
    return { pass: false, compared: 0, why: "keine Ueberlaufmessung vorhanden - nichts verglichen, also kein Bestehen" };
  if (!Number.isFinite(sollW) || sollW <= 0)
    return { pass: false, compared: 0, why: `Sollbreite ${sollW} ist keine brauchbare Zahl - nichts gueltig verglichen` };
  const fehlt = probes.find((p) => !Number.isFinite(p.scrollWidth) || !Number.isFinite(p.innerWidth) || !Number.isFinite(p.sollBreite));
  if (fehlt)
    return { pass: false, compared: 0, why: "eine Ueberlaufmessung hat keine brauchbaren Rohwerte (scrollWidth/innerWidth/sollBreite) - kein Bestehen" };
  if (!probes.every((p) => p.sollBreite === sollW))
    return { pass: false, compared: 0, why: `die Sondenwerte tragen nicht die gesetzte Breite ${sollW} px (gefunden: ${[...new Set(probes.map((p) => p.sollBreite))].join("/")}) - nichts gueltig verglichen` };

  const over = probes.map((p) => ueberlauf(p, sollW));
  const stretch = probes.map((p) => p.innerWidth - sollW);
  const maxOver = Math.max(...over), maxStretch = Math.max(...stretch);
  const pass = maxOver === 0 && maxStretch === 0;
  return {
    pass, compared: probes.length, maxOver, maxStretch,
    why: `groesster Seitenueberlauf ${maxOver} px gegen die gesetzten ${sollW} px an ${probes.length} Scrollstaenden;`
       + ` Fenster gedehnt um hoechstens ${maxStretch} px (innerWidth ${probes.map((p) => p.innerWidth).join("/")},`
       + ` scrollWidth ${probes.map((p) => p.scrollWidth).join("/")})`
       + (maxStretch > 0 ? " - das Layout-Fenster ist mitgewachsen, die Seite ist zu breit" : ""),
  };
}

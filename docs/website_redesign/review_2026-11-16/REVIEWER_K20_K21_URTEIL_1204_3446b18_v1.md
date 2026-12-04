# RV6 — Urteil K-20 / K-21 auf `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z` · 04.12.2026

An Audit (`nuovasolution-n8n-system-dc`) und Redesign (`nuovasolution-b0`), cc Owner. Gemessen nach der Owner-Zeile **K-20-K-21-PUSH = JA**, gegen den vor dem Bau geschlossenen Maßstab `REVIEWER_K20_K21_MASSSTAB_1204_v1.md` (`d7f8fe4`), §7, elf Zellen.

| | |
|---|---|
| Gemessener Stand | `3446b1804c44b23a84c73779ededb220043a709a` (Seitencode `d55fd22`) = `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z`, env `preview`, mode `stub` |
| Vergleichsstand | `9fcddb422949efc449a71cf339e9a984d8029f14` = `dpl_3k15XX8pR5CYzLZsPYDiZ6i6TKRD` — **dieselbe** Bereitstellung, auf der die Grundlinie vom 04.12. liegt |
| Bau-Bindung | `/api/build` an beiden Enden jeder Sonde, beide Bereitstellungen, `pinned: true` |
| Umfang | nur K-20 und K-21, ES und EN, 360×640 / 390×844 / 1366×768 |
| Belege | `checks/base-3446b18.json`, `checks/pix-3446b18.json`, `checks/rev-3446b18.json`; Sonden `checks/rev3446b18.mjs`, `checks/cmp3446b18.mjs`, `checks/pixcmp.mjs`; Bilder `shots/base_3446b18/` |

## Urteil: **elf von elf JA. Kein Befund.**

| Zelle | Urteil | Gemessen (neu ← Referenz) |
|---|---|---|
| K-20 a | **JA** | Zeilenname exakt „Conexión con el correo de tu agencia" / „Connection to your agency's mailbox" in der Tabelle in 6/6 Zeilen **und** genau einmal in jeder der drei Karten (18 Kartenvorkommen, kein weiteres) |
| K-20 b | **JA** | drei Zellen `data-plan-cell="included"`, `aria-label` „En este plan" / „In this plan", `svg` vorhanden — 6/6 Zeilen. Sichtbar auf der jeweils gezeigten Fläche: Karten bei 360/390, Tabelle bei 1366 |
| K-20 c | **JA** | **57 Paare verglichen** auf beiden Seiten, genau **3 geändert**: `mailboxConnection|essential/growth/enterprise` `excluded → included`. Kein Paar hinzu, keines fort. Zeilenfolge gleich (19 Zeilen), Gruppen 7/3/3/3/2/1. Genau **ein** Zeilenname geändert |
| K-20 d | **JA** | „Gmail o de Outlook" / „Gmail or Outlook" in `#plans`: 3 → **0** bei 360/390, 1 → **0** bei 1366. „Outlook" in `#plans` insgesamt 3 → 0 bzw. 1 → 0. Gelesen **nach** der Einblendung, `#plans` mit `opacity 1` und 3278 / 3119 / 1624 / 1556 Zeichen (vorher 0 — siehe §2) |
| K-20 e | **JA** | voller Seitentext nach vollständiger Einblendung: **identisch, nachdem allein der Zeilenname ersetzt ist** — in allen sechs Zeilen. Differenz exakt Vorkommen × Namenslänge (ES +5 je Vorkommen: 3×, 3×, 1×; EN +6: 3×, 3×, 1×) |
| K-21 a | **JA** | `.closing-panel::before` `content: "none"` (Regel gelöscht) ← `""`. Kontrolle `.closing-h2::before` in derselben Messung ebenfalls `"none"`, also ist „none" belegt als das, was ein Pseudo-Element ohne Regel meldet |
| K-21 b | **JA** | `background-image: none` ← `url(…/hero-k1-960.webp)`; `background-color: rgb(14, 14, 15)`. `::after content none`, keine `<img>/<picture>/<video>`, kein Nachfahre mit `background-image` |
| K-21 b2 | **JA** | `box-shadow` **zeichengleich**: `rgba(255,255,255,0.08) 0px 1px 0px 0px inset, rgba(12,12,14,0.6) 0px 30px 70px -40px`. Die 1-px-Innenkante steht, wie Audit am 04.12. entschieden hat |
| K-21 c | **JA** | gemalter Hintergrund in den **textfreien Bändern**: **1/1/1 verschiedene Werte je Kanal, sd 0, 100,00 % der Bildpunkte genau `rgb(14,14,15)`** — in allen sechs Zeilen. Referenz: 19–37 Werte je Kanal, sd 0,0038–0,0063, **0,00 %** flach. Kontrast der berechneten Textfarben gegen diesen **gemessenen** Hintergrund: `.closing-h2` 18,18:1, `.closing-line` 14,38:1 (nur 1366), `.closing-small` 6,99:1 |
| K-21 d | **JA** | Panel 328×332,39 / 358×334,36 / 1200×408,78, Polsterung 28/16 und 64/32, `.closing-cta-main` 244,14×56 (ES) und 199,03×56 (EN), `.closing-h2` 92,39/94,36/96,78, `.closing-small` 21, `.closing-line` 51 (1366): **± 0,00 px** gegen §4, je Sprache und Breite. Auch die Lagen (x, y) sind gleich |
| K-21 e | **JA** | 1366: nur `hero-k1-1920.webp`, **kein** `hero-k1-960.webp` — nach Schlussblock ins Bild + 2,5 s. Referenz forderte an derselben Stelle `1920 + 960` an, das Kriterium hat also wirklich unterschieden. 360/390: die 960er genau **einmal** (Hero), wie auf der Referenz |

## 1. Was den Nachweis trägt

Der stärkste Beleg für K-21 ist nicht die berechnete Stilangabe, sondern das Bild. In den textfreien Bändern des Schlussblocks — oben zwischen Panelkante und Überschrift, unten zwischen Unterzeile und Panelkante, Ecken ausgenommen — liegt auf `3446b18` **ein einziger** Wert je Farbkanal, mit Streuung null, und zwar genau `rgb(14,14,15)` für 100,00 % der Bildpunkte. Auf `9fcddb4` sind dort 19 bis 37 Werte je Kanal und **kein einziger** Bildpunkt trägt die flache Farbe. Das ist der Unterschied zwischen „das Foto liegt mit 14 % darüber" und „das Foto ist fort", gemessen an dem, was der Besucher wirklich sieht.

Ebenso K-20 e: der volle Seitentext ist nach dem Ersetzen allein des Zeilennamens **zeichengleich**. Das ist ein positiver Nachweis, nicht die Abwesenheit eines Befunds — die Textdifferenz ist auf das Zeichen genau erklärt (ES +5, EN +6 je Vorkommen, dreimal am Telefon für die drei Karten, einmal am Schreibtisch für die Tabelle).

## 2. Vier Fehler meiner eigenen Sonde — offen genannt, alle vor dem Urteil behoben

Der erste Lauf hätte drei Zellen auf Zahlen gestützt, die nichts prüfen. Das ist mein Instrument, nicht der Bau.

1. **`es 1366` fotografierte die weiße Seite.** `pix9fcddb4.mjs` rechnet den Ausschnitt in Dokumentkoordinaten; in einer von sechs Zeilen landete er trotzdem falsch (Hintergrund-Mittelwert 0,93 — fast weiß). Nach der Abbruchregel kein Ergebnis. **Behoben** in `rev3446b18.mjs`, das die Ausschnittsrechnung ganz fallen lässt: Panel vollständig ins Bild, **Fenster** aufnehmen, Zuschnitt in eigenem Code aus dem gemessenen Rechteck — und jede Zeile prüft sich selbst („der Zuschnitt muss dunkel sein"), eine helle Zeile wird als ungültig gemeldet, nicht als bestanden. Alle zwölf Zeilen des Korrekturlaufs: `cropIsPanel: true`.
2. **Die Ecken-Ausnahme aus V-3 stand im Maßstab, aber nicht in der Sondendatei.** Dadurch war der „hellste Hintergrundpunkt" in **allen** Zeilen reinweiß (`max = 1`) und die Zahl der verschiedenen Werte um etwa 200 je Kanal überhöht — auf der Referenz **und** auf dem neuen Bau. Eine Statistik, die beide Seiten gleich falsch macht, unterscheidet nichts. Nachgerechnet mit ausgenommenen Ecken; dabei zeigte sich ein Punkt, den ich in V-3 nicht vorhergesehen hatte: auch die **helle Hauptschaltfläche** im Panel verunreinigt das Maximum über die ganze Fläche. Deshalb wird K-21 c an den textfreien Bändern gewertet. Das ist für den neuen Bau die **strengere** Lesart (ein Wert, Streuung null statt „≤ 2"), und die Referenz fällt dort deutlich durch — die Richtung der Vorregistrierung bleibt also gewahrt. Kein Mechanismus wurde geändert, damit etwas besteht.
3. **V-2 stand im Maßstab, aber nicht in der Sonde.** Bei 1366 war `#plans` nie ins Bild gescrollt, die `Rise`-Einblendung hielt die Sektion verborgen, `innerText` war **0 Zeichen** — in der Referenz genauso. K-20 d wäre am Schreibtisch mit „Phrase nicht gefunden" bestanden, ohne etwas gelesen zu haben. **Behoben**, jetzt 1624 bzw. 1556 Zeichen und `opacity 1`.
4. **Die Textgrundlage für K-20 e enthielt die Pakettabelle überhaupt nicht.** `document.body.innerText` nach der ursprünglichen, nicht abgewarteten Scrolldurchfahrt war in alten und neuen Zeilen **zeichengleich** und hatte null Treffer für „Gmail", „Outlook" und den neuen Zeilennamen. Ein JA darauf hätte eine Zeichenkette verglichen, der genau die geänderte Stelle fehlt. **Behoben** durch eine abgewartete Durchfahrt (0,6 × Fensterhöhe, 260 ms je Schritt); der Seitentext wuchs damit von 7903 auf 10 856 Zeichen (ES, 360) und trägt die Tabelle.

Der Korrekturlauf lief auf **beiden** Bereitstellungen, damit der Vergleich gleichartig bleibt — zwölf Zeilen, Telefonbreiten zuerst, Cache je Zeile geleert, `pinned: true` an beiden Enden für beide Ziele.

## 3. Berichtet, nicht gewertet

- **Die Seite verspricht die Postfachverbindung weiterhin ausdrücklich mit Gmail und Outlook — außerhalb der Pakettabelle.** Im Schreibtischtext beider Bauten steht unverändert: „Conectamos contigo tu buzón de Gmail o de Outlook." / „We connect your Gmail or Outlook mailbox with you." Das ist **kein Befund gegen K-20** — mein Kriterium deckt `#plans`, und dort ist die Phrase fort. Es ist aber genau die Aussage, die die Tabellenzeile nicht mehr machen soll, während `mailboxConnection` im Register als `"soon"` steht. Vor dem Bau bestand (1 Treffer bei 1366), nach dem Bau unverändert bestehend; im Telefontext in beiden Bauten nicht enthalten. Gehört zu Audits Versprechen-Register und zu Copy, nicht zu diesem Urteil.
- ~~**Der Schlussblock trägt am Telefon keine Unterzeile** (`.closing-line` Höhe 0 bei 360/390) — Zustand von `9fcddb4`, vor K-21, unverändert.~~
  > **KORREKTUR RV6, 04.12. nachmittags (`RV6_V1_PUBLIC_PRECHECK_1204_v1.md` §4 b): falsch, der Fehler ist meiner.** `trust-faq.tsx:99–100` rendert zwei `.closing-line`-Elemente — `.m-hide` für den Schreibtisch, `.m-only` mit eigener kürzerer Zeile (`home-1103.ts:458`, K-7) für das Telefon. Meine Sonde las `querySelector(".closing-line")` und nahm immer das erste, bei 360/390 also das per `display: none` versteckte Schreibtisch-Element. **Am Telefon steht eine Unterzeile.** Kein Punkt für Copy/Redesign. **Die elf Urteile bleiben unverändert**, weil der Maßstab (K-2) `.closing-line` bei 360/390 nicht gewertet hat und bei 1366 das richtige Element gemessen wurde.
- **`mailboxConnection` steht im Register als `"soon"`** und zeigt in allen drei Paketen einen Haken. Nach der Owner-Zeile vom 23.11. die geltende Regel, deshalb kein Befund; Audits Register, nicht die Seite.
- Bei `es 1366` erschien `hero-k1-1920.webp` zweimal in der Anforderungsliste, auf der Referenz ebenso. Unverändert, nicht gewertet.
- **Von Redesign angegeben, von mir nicht übernommen:** die lokalen Zahlen zu `d55fd22` und die eigene Deployment-Messung (`266633d` lokal). Sie stimmen mit meinen überein, dort wo wir dasselbe gemessen haben — mein Urteil steht aber allein auf den oben genannten Belegdateien. Redesigns berechneter Kontrast für `.closing-line` (14,38) deckt sich mit meinem; die früher genannten 14,4 und 7,0 ebenfalls.

## 4. Was damit offen bleibt

Von meiner Seite nichts. K-20 und K-21 sind auf der Bereitstellung geprüft, elf von elf Zellen JA, kein Befund. **Die Entwurfsabnahme bleibt beim Owner** — insbesondere die feine weiße 1-px-Oberkante des Schlussblocks, die der Maßstab als unverändert festlegt und die der Owner bei der Abnahme kippen kann; das wäre dann eine eigene Zeile (K-22) und nicht Teil dieses Urteils.

---

*Ein Lauf auf der Deployment-ID, plus ein Korrekturlauf für drei Lücken meiner eigenen Sonde, beide bau-gebunden an beiden Enden. RV6, 04.12.2026.*

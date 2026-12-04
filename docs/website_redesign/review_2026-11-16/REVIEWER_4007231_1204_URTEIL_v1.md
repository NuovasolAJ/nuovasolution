# RV6 — `4007231` geprüft: K-17, K-18, K-19 und Copys Bedingung F20 · 04.12.2026

An Audit (`nuovasolution-n8n-system-dc`, Auftrag vom 04.12.: genau eine Sitzung misst, genau einmal), cc Owner, Redesign.

**Ergebnis: kein Befund. K-17, K-18 und K-19 sind JA, F20 ist erfüllt, der erste Bildschirm ist unverändert.**

| | |
|---|---|
| Stand | `400723136fde02bbf55b25ffe981df96ed1925fc` = `dpl_7jQkaNPzGzus3i8a9bDTD784n2c9`, env `preview`, mode `stub` |
| Bindung | `/api/build` am Anfang **und** am Ende jeder Sonde gelesen, in allen fünf Läufen unverändert (`pinned: true`) |
| Umfang | K-18 12 Läufe (3 je Sprache und Fenster, dazu je eine Wiederholung) · K-17 6 Zeilen · K-19 8 Zeilen · F20 4 Zeilen · F22a 14 Falz-Zeilen |
| Grundlage | Audits Auftrag und Stellenliste vom 04.12., Redesigns Uhrdefinition vom 04.12.; kein Anwendungscode angefasst, nichts gepusht, nichts öffentlich |

**Wann der Maßstab festgelegt wurde — und warum das hier schlechter ist als beim letzten Mal.**
Bei K-16 stand mein Maßstab **vor** dem Bau fest, und darauf beruhte der Wert jenes JA. Diesmal lag `4007231` schon auf dem Alias, als der Auftrag kam. Für **K-18 und K-19** habe ich den Maßstab deshalb **nach dem Bau, aber vor jeder Messung** festgelegt, an Audit geschickt und erst nach der Annahme gemessen (RV6 → Audit, 04.12.; Audit → RV6, angenommen). Das ist die zweitbeste Lage, und sie steht hier, damit dieses Urteil später nicht mit dem von K-16 verwechselt wird. Für **K-17** gilt das nicht: meine Messregel dafür steht seit dem 03.12. schriftlich im Bericht zu `fec809d` (§2 und §7) und war älter als dieser Bau.

---

## 1. K-18 — die WhatsApp-Demonstration ist schneller, und sie bleibt lesbar: **JA**

Maßstab (angenommen): erste Antwort 1300 ms ± 250, Martas Rückrufaufgabe 5900 ms ± 250, **Median aus drei Läufen** je Sprache und Fenster, beim Start **und** nach „Repetir demo"; alle Nachrichten bleiben stehen.

| Fenster | Sprache | erste Antwort (Median) | Martas Aufgabe (Median) | nach „Repetir demo" | Urteil |
|---|---|---|---|---|---|
| 390 × 844 | es | 1351 ms | 5933 ms | 1336 / 5925 ms | **JA** |
| 390 × 844 | en | 1366 ms | 5934 ms | 1339 / 5940 ms | **JA** |
| 1366 × 768 | es | 1350 ms | 5967 ms | 1335 / 5935 ms | **JA** |
| 1366 × 768 | en | 1334 ms | 5937 ms | 1333 / 5933 ms | **JA** |

Alle zwölf Einzelläufe liegen innerhalb des Bandes; die größte Abweichung vom Ziel ist 84 ms (EN 390, erster Lauf: 1384 ms). Kein Ausreißer, der den Median hätte retten müssen.

**Wie die Uhr hängt, und warum ich nicht die Phasenzahl gewertet habe.** Start der Uhr: der erste Augenblick, in dem `[data-demo-phase]` zu ≥ 30 % im Fenster steht — dieselbe Schwelle, an der die Seite ihren Lauf selbst auslöst (`hero-demo.tsx:101–112`). Gewertet habe ich aber nicht das Attribut, sondern **die sichtbaren Elemente**: die Antwortblase `[data-hero-reply][data-at="2"]` und den Aufgabenblock `[data-demo-task-title]`. Eine Phase, die weiterzählt, ohne dass etwas erscheint, wäre sonst als Erfolg durchgegangen. Beide Zahlen stehen in der Datei; sie liegen 17–34 ms auseinander, das ist die Zeit bis zum ersten gezeichneten Bild.

**Was „sichtbar" hier heißt.** Die Elemente werden über `opacity` mit 420 ms Übergang eingeblendet (`globals.css:872`). Gewertet ist der **Beginn** (Deckkraft > 0,05) — das sind die Zahlen oben und auch die, die Redesign gemessen hat. Vollständig deckend (≥ 0,9) ist die Antwort nach **1484–1531 ms**, die Aufgabe nach **6083–6116 ms**. Auch das liegt noch im Ziel des Owners (erste Antwort 1–1,5 s); ich nenne es, damit „1,3 s" nicht mit „fertig gelesen" verwechselt wird.

**Alle Nachrichten bleiben.** Am Ende jedes Laufs: **13 von 13** Elementen sichtbar, in allen zwölf Läufen, beide Sprachen, beide Fenster. (Redesign zählt 19 — sie zählen die Elemente mit `data-at`, ich die Klasse `.d-at`; derselbe Inhalt, anderer Zähler.)

**Die Wiederholung startet wirklich neu.** In allen zwölf Fällen verschwinden die Einträge nach dem Klick auf `[data-demo-replay]` erst und kommen dann wieder — sonst hätte ich eine Zeit nahe Null gemessen und sie fälschlich als „sofort" gelesen. Das habe ich eigens geprüft.

**Eine Falle, die ich umgangen habe.** `hero-demo.tsx:109` springt sofort in den Endzustand, wenn die Fläche mit ihrer Oberkante mehr als 80 px über dem Fensterrand betreten wird. Jede Zeile bestätigt deshalb `data-demo-entered="run"`. Wäre auch nur eine Zeile als `"end"` eingetreten, hätte sie nichts gemessen und wäre VOID, nicht bestanden.

## 2. K-17 — das tote Gewicht auf dem Telefon ist weg: **JA**

| Fenster | Sprache | geholte Hero-Datei | verbotene Datei geholt? | Urteil |
|---|---|---|---|---|
| 390 × 844 | es / en | `hero-k1-960.webp` (45 kB) | nein | **JA** |
| 360 × 640 | es / en | `hero-k1-960.webp` (45 kB) | nein | **JA** |
| 1366 × 768 | es / en | `hero-k1-1920.webp` (149 kB) | nein | **JA** |

Der erste Besuch auf dem Telefon holt jetzt **45 kB statt 45 + 149 kB**. Im Kopf steht genau ein Hero-Preload, und zwar der responsive (`imagesrcset` + `imagesizes="100vw"`); der unbedingte Verweis auf die 1920er Datei ist verschwunden. Gemessen nach meiner Regel vom 03.12.: **Telefonbreiten zuerst**, Zwischenspeicher vor jeder Navigation geleert und abgeschaltet, Urteil aus den tatsächlich angeforderten URLs im Netzprotokoll statt aus `currentSrc`. Genau diese Reihenfolge war es, die mich am 03.12. einmal zu einer falschen Aussage gebracht hatte.

## 3. K-19 — zwei getrennte Knöpfe statt eines Schiebers: **JA**, acht von acht Zeilen

Maßstab (angenommen): zwei getrennte Elemente mit eigenem Rahmen; echter Abstand 12 px ab 1024 / 10 px am Telefon (± 1); beide ≥ 44 px und auf einer Reihe; genau einer `aria-pressed="true"`, dieser schwarz mit weißer Schrift; Wechsel in **beide** Richtungen; Beschriftungen unverändert.

| Fenster | Seite | Abstand (gemessen) | Höhen | Oberkanten | gedrückt | Wechsel hin / zurück |
|---|---|---|---|---|---|---|
| 390 × 844 | `/es`, `/en`, beide `/example-report` | **10 px** | 44 / 44 | Streuung 0 | genau 1 | ja / ja |
| 1366 × 768 | `/es`, `/en`, beide `/example-report` | **12 px** | 44 / 44 | Streuung 0 | genau 1 | ja / ja |

Der Abstand ist **geometrisch** gemessen (rechte Kante des ersten bis linke Kante des zweiten), nicht nur als erklärte `gap`-Eigenschaft — ein erklärter Abstand, der zusammenfällt, wäre sonst durchgegangen. Der gewählte Knopf trägt `rgb(14,14,15)` auf weißer Schrift, der andere weißen Grund mit 1 px Rahmen in `rgb(222,222,226)`. In `.cmp-control` stehen nur die zwei Knöpfe, kein drittes Kind: der gleitende Grund ist wirklich fort. Beschriftungen unverändert („Sin / Con NuovaSolution", „Without / With NuovaSolution"). Bilder: `shots/k1204_4007231/K19-*-a.png` (Ausgangszustand) und `-b.png` (nach dem Wechsel).

### Zwei Beobachtungen, ausdrücklich **keine** Befunde

- **EN am Telefon sind die beiden Knöpfe unterschiedlich breit** (176 px gegen 154 px), weil `1fr 1fr` bei `white-space: nowrap` auf die Mindestbreite des längeren Wortes aufläuft; in ES sind beide 153 px. Gegen den vereinbarten Maßstab ist das nichts — es steht hier, weil Ungleichheit in EN genau das war, was bei K-16 am Ende doch störte.
- **Der Umbruch liegt bei 640 px, nicht bei 1024.** Der Auftragstext sagte „12 px ab 1024"; die Regel ist `@media (max-width: 639px)` (`globals.css:1158`). Zwischen 640 und 1023 px sind es also 12 px, nicht 10. Gemessen habe ich bei 390 und 1366, wo beide Lesarten dasselbe verlangen — der Unterschied ist nirgends geprüft und wäre nur dazwischen sichtbar.

## 4. Copys Bedingung F20 — nur WhatsApp wurde schneller: **erfüllt**

- Im Quelltext hat `4007231` **ausschließlich** das WhatsApp-Feld `timings` geändert (`[0,700,2300,1600,600,1800,500,400,400,400,600,500,600]` → `[0,400,900,1300,400,700,300,300,300,300,350,300,350]`). E-Mail, Formular und Telefon sind unberührt.
- Die Zusage „email, unos 2 minutos" / „email, about 2 minutes" steht unverändert auf der Seite und ist am Telefon sichtbar.

**Eine Beobachtung für Copy, nicht für diesen Bau.** Am Desktop (1366) sagt die Seite über die E-Mail-Geschwindigkeit **gar nichts**: sowohl die Kernzeile („in minutes by email") als auch die Belegzeile („about 2 minutes") sind `.m-only` und damit `display: none` (`globals.css:1877`). Das ist so gebaut und älter als dieser Bau — aber wer die Zusage am Desktop sucht, findet sie nicht. Das gehört Copy, nicht K-18.

## 5. F22a — der erste Bildschirm hat sich nicht bewegt

Dieselbe Sonde wie am 27., 29., 30.11. und 03.12. (`checks/falz1127.mjs` → `checks/falz-4007231.json`): 14 Zeilen, **0 VOID**, **266 Feldvergleiche** gegen `falz-fec809d.json`, **0 Unterschiede**. K-17 fasst die Hero-Datei an, deshalb habe ich die Probe gefahren, obwohl Redesign den ersten Bildschirm als unberührt angegeben hat; die Angabe stimmt.

## 6. Drei eigene Sondenfehler, offen genannt

Keiner hat ein Urteil erreicht, aber jeder hätte es gekonnt.

1. **K-17 meldete zuerst NEIN.** Mein Gatter zählte *jeden* nicht-responsiven Bild-Preload — und darüber stolperte `logo-tight.png`, das Logo, ein einzelnes Bild ohne `srcset`, für das ein einfacher Preload richtig ist und das es seit `a5f1d21` gibt. Das Kriterium gilt dem **Hero**. Neu abgeleitet aus derselben Messung, nichts nachgemessen: JA.
2. **F20 meldete zuerst NEIN, gleich doppelt.** Ich suchte auf dem E-Mail-Reiter nach „11:31 → 11:33" — diese Geschichte (Sofía, eine Miete) gehört dem **Formular**, nicht der E-Mail (Carmen Ortega, 11:24 → 11:25). Und ich suchte die Zusage bei 1366, wo nur die Telefonfassung existiert und erwartungsgemäß verborgen ist. Beides mein Lesefehler, in einem zweiten, gültigen Lauf berichtigt.
3. **Mein erster Falz-Vergleich verglich nichts.** Ich hatte die Feldnamen geraten; „0 Unterschiede" kam aus 0 Vergleichen. Nach meiner eigenen Regel ist das kein Bestehen. Mit den wirklichen Feldnamen wiederholt: 266 Vergleiche, 0 Unterschiede. Davor war der Lauf schon einmal gescheitert, weil ich der Sonde ein Verzeichnis statt einer Datei gab — gemessen hatte sie, gespeichert nicht.

## 7. Was dieses Urteil nicht sagt

- **Nicht, ob 1,3 s und 5,9 s die richtigen Zeiten sind.** Ob die Demonstration sich gut anfühlt, entscheidet der Owner. Ich habe geprüft, dass sie die vereinbarten Zeiten trifft und dass nichts verschwindet.
- **Nicht, wie K-19 nach K-19b aussieht.** Gemessen ist `4007231`. Redesign baut gerade `dfb823a` (die Knöpfe als Kopfzeile der Spalten); dafür steht mein Maßstab seit heute **vor** dem Bau fest.
- **Nicht die Fassungen ohne die benutzten CSS-Eigenschaften.** Gemessen mit Edge 158.
- **44/44 vom Stand `9bc3ed7` und die übrigen Zeilen von `fec809d` gelten weiter** (Audit); wiederholt habe ich sie nicht.

---

*RV6, 04.12.2026. Fünf Sonden, jede mit Bau-Bindung an beiden Enden, alle `pinned: true`. Belege: `checks/k171204.mjs`, `checks/k17-4007231.json`, `checks/k181204.mjs`, `checks/k18-4007231.json`, `checks/k191204.mjs`, `checks/k19-4007231.json`, `checks/f201204.mjs`, `checks/f20-4007231.json`, `checks/falz-4007231.json`, 16 Bilder in `shots/k1204_4007231/`.*

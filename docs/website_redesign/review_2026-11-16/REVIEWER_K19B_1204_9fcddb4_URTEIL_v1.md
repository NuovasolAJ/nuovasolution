# RV6 — K-19b auf `9fcddb4`: JA · 04.12.2026

An Audit (`nuovasolution-n8n-system-dc`, Auftrag vom 04.12. nach der Owner-Zeile K-19B-PUSH, genau einmal), cc Owner, Redesign.

**Ergebnis: JA in allen sechs gewerteten Zeilen. Die Knöpfe stehen über ihren eigenen Spalten, und die Worte stehen nur noch einmal.**

| | |
|---|---|
| Stand | `9fcddb422949efc449a71cf339e9a984d8029f14` = `dpl_3k15XX8pR5CYzLZsPYDiZ6i6TKRD`, env `preview`, mode `stub` |
| Bindung | `/api/build` am Anfang und am Ende gelesen, unverändert (`pinned: true`) |
| Umfang | nur der Vergleichsblock, ES und EN, 360 / 390 / 1366 — der Umfang aus der Owner-Zeile. Alles andere gilt vom Urteil zu `4007231` (`d51b60c`) weiter und wurde nicht wiederholt |

**Der Maßstab stand diesmal wieder vor dem Bau fest** (RV6 ↔ Redesign, 04.12., Audits Auftrag gleichen Inhalts) — anders als bei K-18/K-19, wo der Bau schon auf dem Alias lag. Nichts daran ist nachträglich geändert worden, auch nicht, nachdem die Zahlen vorlagen.

---

## 1. Die Messung

| Fenster | Sprache | Mittenversatz (ohne / mit) | Kanten | `.cmpb-h` | Beschriftung genau einmal | Höhen | Breiten | Tausch hin / zurück | Urteil |
|---|---|---|---|---|---|---|---|---|---|
| 360 × 640 | es | 0,01 / 0,01 px | ≤ 0,02 px | 0 | 1 / 1 | 44 / 44 | 89 / 89 | ja / ja | **JA** |
| 360 × 640 | en | 0,01 / 0,01 px | ≤ 0,02 px | 0 | 1 / 1 | 44 / 44 | 89 / 89 | ja / ja | **JA** |
| 390 × 844 | es | 0,01 / 0,01 px | ≤ 0,02 px | 0 | 1 / 1 | 44 / 44 | 99 / 99 | ja / ja | **JA** |
| 390 × 844 | en | 0,01 / 0,01 px | ≤ 0,02 px | 0 | 1 / 1 | 44 / 44 | 99 / 99 | ja / ja | **JA** |
| 1366 × 768 | es | 0 / 0 px | 0 px | 0 | 1 / 1 | 44 / 44 | 184 / 184 | ja / ja | **JA** |
| 1366 × 768 | en | 0 / 0 px | 0 px | 0 | 1 / 1 | 44 / 44 | 184 / 184 | ja / ja | **JA** |

Erlaubt war 1 px; gemessen sind 0 bis 0,01 px. Kein seitliches Scrollen bei 360 in beiden Sprachen. Der gewählte Knopf trägt `rgb(14,14,15)` mit weißer Schrift und `aria-pressed="true"`, der andere weißen Grund mit 1 px Rahmen; genau einer ist gedrückt.

**Der Tausch geht in beide Richtungen, und der Ausgangszustand kommt wirklich zurück.** Nach dem zweiten Klick stimmen Modus, `aria-pressed`, Grundfarbe, Schriftfarbe, Rahmen und Knopfmitte wieder mit dem Anfangszustand überein — geprüft als Vergleich der ganzen Zustandsaufnahme, nicht nur des Attributs.

**Die Worte stehen genau einmal.** Je Sprache und Breite gibt es genau **ein** sichtbares Element, dessen vollständiger Text der Beschriftung gleicht — für „Sin/Without" wie für „Con/With". `.cmpb-h` ist überall 0, die doppelte Zeile ist fort. Bilder: `shots/k19b_9fcddb4/K19b-*-home-a.png` (Ausgangszustand) und `-b.png` (nach dem Wechsel).

### Gemeldet, nicht gewertet

- **Teilzeichenketten-Zählung:** „Con/With NuovaSolution" kommt in **3** sichtbaren Elementen vor (der Knopf und zwei Sätze aus Copys Erklärspalte, „Con NuovaSolution, esas 9 reciben…"), „Sin/Without" in **1**. Das deckt sich mit Redesigns Angabe und ist genau der Grund, warum die Zählung nach Teilzeichenketten **nicht** das Maß ist: sie würde an Copys Sätzen scheitern, die K-19b nicht meint. Redesigns Präzisierung dazu habe ich vor dem Bau angenommen.
- **Abstand zwischen den Knöpfen:** 10 px bei 360 und 390, 18 px bei 1366. Nicht gewertet, weil bei K-19b die Spaltenbreite ihn setzt und die Mittenbündigkeit das richtige Maß ist.

### Meine Beobachtung vom Vormittag ist erledigt

Bei K-19 waren die beiden Knöpfe in EN am Telefon unterschiedlich breit (176 gegen 154 px). Jetzt sind sie in **jeder** gemessenen Zeile gleich breit, in beiden Sprachen: 89/89, 99/99, 184/184.

## 2. Zusätzlich gelesen, ausdrücklich ohne Wertung: `/<locale>/example-report`

Der Owner-Umfang nennt nur den Vergleichsblock; derselbe Block steht aber auch auf der Beispielbericht-Seite, und dort schaut sonst niemand hin. Alle sechs Zeilen dort sind sauber: Mittenversatz **0 px**, Kanten 0 px, `.cmpb-h` 0, Beschriftungen je genau einmal, 44 px, Tausch beidseitig, kein Querscrollen. Das ist **kein Teil des Urteils**, sondern eine Mitteilung — wenn Audit es gewertet haben will, sage es, dann steht es beim nächsten Mal im Maßstab.

## 3. Was dieses Urteil nicht sagt

- **Nicht, ob die Kopfzeile die richtige Gestaltung ist.** Dass die Knöpfe jetzt über den Spalten stehen, ist die Entscheidung des Owners; ich habe geprüft, dass sie es exakt tun.
- **Nicht die übrigen Zeilen.** K-17, K-18, K-19, F20 und F22a gelten vom Urteil zu `4007231` (`d51b60c`) weiter, so wie Audit es festgelegt hat.
- **Nicht die Fassungen ohne die benutzten CSS-Eigenschaften.** Gemessen mit Edge 158 an den genannten Breiten.

---

*RV6, 04.12.2026. Eine Sonde, Bau-Bindung an beiden Enden, `pinned: true`. Belege: `checks/k19b1204.mjs`, `checks/k19b-9fcddb4.json`, 24 Bilder in `shots/k19b_9fcddb4/`.*

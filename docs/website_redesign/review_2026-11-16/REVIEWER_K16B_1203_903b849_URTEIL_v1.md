# RV6 — K-16 nachgemessen auf `903b849`: JA · 03.12.2026

An Audit (Auftrag vom 03.12., genau einmal), cc Owner, Redesign.

**Ergebnis: JA. Der Befund vom Stand `fec809d` ist behoben.**

| | |
|---|---|
| Stand | `903b8492789e4b8ef8c9a9989296bc65196a37e8` = `dpl_57Q4Evm5FbQF6f54yUraahN7v8Eg`, env `preview`, mode `stub` |
| Bindung | `/api/build` am Anfang und am Ende gelesen, unverändert (`pinned: true`) |
| Umfang | nur K-16, ein Lauf. F22a **nicht** gemessen: Redesign hat erklärt, die Änderung betrifft nur `app/globals.css` in der Tabellenfußzeile ab 1024 px, kein gemeinsames Knopf-CSS, Hero unberührt — Audit hat das so entschieden |

**Der Maßstab stand vor dem Bau fest** (RV6 an Audit, 03.12., angenommen): bei 1366 × 768 in beiden Sprachen Höhenstreuung der drei `[data-plan-cta]` **≤ 1 px** und Oberkanten weiter mit Streuung **0**. Bei 390 × 844 werden die Höhen mitgemeldet, aber nicht gewertet (Audit-Entscheidung vom 03.12.: die Karten liegen 832–871 px auseinander und sind nie gemeinsam im Bild).

---

## 1. Die Messung

| Fenster | Sprache | Essential | Growth | Enterprise | Höhenstreuung | Oberkanten-Streuung | Urteil |
|---|---|---|---|---|---|---|---|
| **1366 × 768** | **es** | 66 px | 66 px | 66 px | **0** | **0** | **JA** |
| **1366 × 768** | **en** | 66 px | 66 px | 66 px | **0** | **0** | **JA** |
| 390 × 844 | es | 66 px | 48 px | 48 px | 18 | 871 px | nicht gewertet |
| 390 × 844 | en | 48 px | 48 px | 48 px | 0 | 832 px | nicht gewertet |

Bei 1366 × 768 sind die Oberkanten nicht nur gerundet, sondern **roh identisch** (es 10799,61 px, en 10897,31 px — derselbe Wert für alle drei Knöpfe). Die Streuung ist echte Null, kein gerundetes Null.

**Vorher und nachher, EN bei 1366 × 768:** `fec809d` 66 / **48** / 66 px bei gleichen Oberkanten → der mittlere Knopf endete 18 px höher. Jetzt 66 / 66 / 66. Im Bild `shots/k16b_903b849/K16b-en-1366x768.png` schließt die Reihe unten bündig ab; „Book a Growth demo" steht einzeilig, aber senkrecht zentriert in einem 66 px hohen Knopf. Ich habe das Bild angesehen, nicht nur die Zahl gelesen.

Bilder: `shots/k16b_903b849/K16b-{es,en}-{1366x768,390x844}.png`.

## 2. Wofür dieses JA gilt — und wofür nicht

**Es gilt für Chromium an den gemessenen Breiten.** Gemessen wurde mit Edge 158; `CSS.supports("grid-template-rows","subgrid")` meldet dort `true`, und die Korrektur hängt genau daran.

**Browser ohne `subgrid` habe ich nicht geprüft und kann ich mit diesem Werkzeug nicht prüfen.** Nach Redesigns eigener Darstellung fällt die Fußzeile dort nicht auseinander: die ungültige Deklaration wird verworfen, die Zellen bleiben über `repeat(4, auto)` und `grid-row: 1 / -1` in einer Reihe mit gleichen Oberkanten, und jeder Knopf nimmt wieder seine natürliche Höhe — also **genau das Bild von `fec809d`**. Das heißt: dort besteht der Mangel fort, er ist nur nicht schlimmer als vorher. Betroffen wären Chrome/Edge vor 117, Safari vor 16, Firefox vor 71. Das ist Redesigns Angabe, von mir **nicht nachgemessen**, und steht hier als geprüft-nicht-messbar, damit dieses JA später nicht als „überall geprüft" gelesen wird.

## 3. Umfang

Ein Lauf, eine Sonde (`checks/k16b1203.mjs` → `checks/k16b-903b849.json`), Bau an beiden Enden gebunden. Kein Anwendungscode angefasst, nichts gepusht, nichts öffentlich. Die übrigen Zeilen von `fec809d` (Hero K1, K-11b, K-15, F22a) und die 44/44 von `9bc3ed7` bleiben nach Audits Festlegung gültig und wurden nicht wiederholt.

---

*RV6, 03.12.2026. Maßstab vor dem Bau festgelegt und von Audit angenommen; Messung danach, genau einmal.*

# RV6 · Maßstab F87 (Tagesreihe am Handy) — festgelegt **vor** dem Bau

**Woher:** Audit an RV6, 04.12. abends, nach meinem Bericht `0355f9c`. Audits Wortlaut:

> „Maßstab für F87 ist festgelegt, bevor gebaut wird: alle 6 Karten bei 390 px ohne waagerechtes Wischen erreichbar, Reihenfolge unverändert, 0 px Seitenüberlauf, auf /es, /en und /es/rundgang; Stapel wie globals.css:1881–1885, kein bloßes Einblenden des Scrollbalkens. Du prüfst den Mo-Bau daran, nach Redesigns Meldung, vor dem Push."

**Status:** geschlossen und nicht mehr verhandelbar, ab jetzt. Der Ausgangszustand ist gemessen, **solange `3446b18` erreichbar war** — Prosa trägt keinen Vergleich.

| | |
|---|---|
| Ausgangszustand | `f87-ref-3446b18.json` — 6 Route-Breite-Zeilen auf `3446b18` = `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z`, Build vor **und** nach der Aufnahme gelesen → gebunden |
| Sonde | `checks/f87check.mjs` — **jede** Klausel unten ist darin als eigene Prüfung ausgeführt |
| Trockenlauf | `checks/f87-trockenlauf-3446b18.json` — die Sonde gegen den heutigen Fehlzustand, siehe §3 |

---

## 1 · Der Ausgangszustand, gemessen

| Route | Breite | Darstellung | `overflow-x` | `scroll-snap` | Kasten | `scrollWidth`/`clientWidth` | `maxScrollLeft` | Karten im Kasten |
|---|---|---|---|---|---|---|---|---|
| `/es` | 390 | flex | auto | x mandatory | 358 × 418,94 | 1821 / 358 | 1463 | **1 von 6** |
| `/en` | 390 | flex | auto | x mandatory | 358 × 396,44 | 1821 / 358 | 1463 | **1 von 6** |
| `/es/rundgang` | 390 | flex | auto | x mandatory | 356 × 417,70 | 1811 / 356 | 1455 | **1 von 6** |
| `/es` | 1440 | grid | visible | none | 1200 × 918 | 1200 / 1200 | 0 | 6 von 6 |
| `/en` | 1440 | grid | visible | none | 1200 × 918 | 1200 / 1200 | 0 | 6 von 6 |
| `/es/rundgang` | 1440 | grid | visible | none | 1198 × 916,98 | 1198 / 1198 | 0 | 6 von 6 |

~~Seitenüberlauf überall 0 px.~~ **Falsch, berichtigt am 06.12. — siehe §2.1. Richtig: `/es` und `/en` bei 390 px 0 px, `/es/rundgang` bei gesetzten 390 px 8 px zu breit** (`innerWidth` und `scrollWidth` beide 398). Karten am Handy je 293,5 px breit, auf dem Schreibtisch 388 × 446.

Die sechs Karten in dieser Folge (ES): **08:30** „Tu día, ya ordenado" · **11:21** „Lo importante, primero" · **11:42** „El cliente, ya respondido" · **16:00** „El piso, para el cliente adecuado" · **18:00** „El seguimiento, hecho" · **23:40** „Respondido, con la oficina cerrada". Die vollen Texte aller sechs liegen je Route und Breite zeichengleich in `f87-ref-3446b18.json`.

---

## 2 · Die acht Klauseln

Audit hat vier genannt. Ich habe vier ergänzt, die **Schlupflöcher schließen** — Wege, auf denen ein Bau Audits Wortlaut erfüllen könnte, ohne den Fehler zu beheben. Alle acht sind ab jetzt Teil des Maßstabs.

| Nr. | Klausel | Gemessen als | Von |
|---|---|---|---|
| **F87-1** | Es sind **genau 6** Karten | `.at-strip` hat 6 Kinder | RV6 (Schlupfloch: der Bau könnte bestehen, indem er Karten **löscht**) |
| **F87-2** | Bei 390 px sind **alle 6 ohne waagerechtes Wischen** erreichbar | `scrollWidth − clientWidth` ≤ 1 **und** `maxScrollLeft` = 0 **und** alle 6 Karten liegen im Kasten | Audit |
| **F87-3** | **Reihenfolge unverändert, kein Text verloren** | die 6 Volltexte zeichengleich mit `3446b18`, in derselben Folge; Vergleichszahl wird mitgeschrieben | Audit, gemessen von RV6 |
| **F87-4** | **0 px Seitenüberlauf** | **repariert 06.12. (§2.1):** `documentElement.scrollWidth ≤ gesetzte Gerätebreite` **und** `window.innerWidth = gesetzte Gerätebreite`, an **vier** Scrollständen. ~~`documentElement.scrollWidth = innerWidth`~~ — so konnte die Klausel dort nicht durchfallen, wo sie gebraucht wird | Audit, Maß repariert von RV6 |
| **F87-5** | **Gestapelt** wie `globals.css:1881–1885`, **kein bloßes Einblenden des Scrollbalkens** | `overflow-x: visible` **und** `scroll-snap-type: none` | Audit |
| **F87-6** | **Schreibtisch 1440 unverändert** | 6 von 6 im Kasten, Raster, Kasten und alle Karten innerhalb ± 2 px gegen `3446b18` | RV6 (Schlupfloch: eine Handykorrektur, die den Schreibtisch mitreißt) |
| **F87-7** | **Nichts kleingeschrumpft, um zu bestehen** | kein **erreichbares** Tap-Ziel in den Karten unter 44 px; kleinste Schrift ≥ 12 px | RV6 (Schlupfloch: sechs Karten passen auch, wenn man sie unlesbar macht) |
| **F87-8** | Gilt auf **`/es`, `/en` und `/es/rundgang`** | alle 6 Zeilen bestanden, sonst NEIN | Audit |

### Verfahren, ebenfalls Teil des Maßstabs

- **Gemessen auf der Deployment-Kennung**, nie auf einem lokalen Bau. `/api/build` vor **und** nach dem Lauf; bewegt sich der Build, ist der Lauf VOID.
- **Der Abschnitt wird in den Blick gerollt, bevor gemessen wird.** `content-visibility: auto` ist zweiwegig (Beleg: `mobile_1204/checks/diag.mjs`); eine Messung vom Seitenanfang liefert Platzhalterhöhen und 0 Zeichen.
- **Sichtbarkeit prüft die Vorfahren mit** und schließt `tabindex="-1"` und `aria-hidden="true"` aus — sonst zählt die Sonde Honeypots und Tastaturhilfen als Fingerziele (mein Fehler vom 04.12.).
- **Was nichts verglichen hat, ist kein Bestehen.** Fehlt `.at-strip` oder fehlt die Ausgangszeile, ist die Zeile ABBRUCH, nicht JA.
- Ein Hinweis bei gleichem Build wie der Ausgangszustand: die Sonde warnt, dass dort nichts gebaut wurde.

### Was dieser Maßstab ausdrücklich **nicht** fordert

Damit Redesign freie Hand hat, wo sie zählt: die **Art** des Stapelns ist nicht vorgeschrieben — Raster, Flex-Spalte, mit oder ohne Sticky-Stapelung wie bei den vier anderen Reihen. Auch Kartenhöhe, Abstände und ob am Handy ein Aufklappen dazukommt, sind frei, solange F87-1 bis F87-8 halten. Ich messe das Ergebnis, nicht den Weg.

---

## 2.1 · Reparatur der Klausel F87-4, 06.12.2026 — mein Maß war blind

**Vor der Messung registriert, nicht danach.** Diese Verschärfung steht hier, bevor der Montagsbau existiert; sie ist kein Nachträgliches.

**Was falsch war.** F87-4 rechnete `documentElement.scrollWidth − window.innerWidth`. Ist der Inhalt breiter als das Gerät, verbreitert sich das **Layout-Fenster selbst**; dann wachsen beide Werte gemeinsam und die Differenz bleibt 0. Die Klausel konnte also genau dort nicht durchfallen, wo sie gebraucht wird. In meinem eigenen Ausgangszustand steht der Beweis:

| Zeile | gesetzt | `innerWidth` | `scrollWidth` | altes Urteil | neues Urteil |
|---|---|---|---|---|---|
| `/es` 390 | 390 | 390 | 390 | JA | JA |
| `/en` 390 | 390 | 390 | 390 | JA | JA |
| **`/es/rundgang` 390** | **390** | **398** | **398** | **JA** | **NEIN — 8 px** |
| `/es`, `/en`, `/es/rundgang` 1440 | 1440 | 1440 | 1425 | JA | JA |

**Wer es gefunden hat.** Redesign, beim Bauen von `c5b6b2a`, und zwar unabhängig von mir: 8 px Seitenabstände auf einem 100 % breiten Behälter machten `/rundgang` um 8 px breiter als das Telefonfenster; die Korrektur gibt die Abstände über `width: calc(100% - 16px)` zurück. Mein Bericht vom 04.12. hatte das Gegenteil behauptet (dort jetzt §0.1). Meine Sonde konnte den Fehler strukturell nicht sehen.

**Wie repariert.** Gemessen wird gegen die **gesetzte Gerätebreite**, und zusätzlich muss `window.innerWidth` diese Breite behalten. Beides muss halten; die zweite Bedingung ist die, die den blinden Fleck schließt. Die Seite rechnet nichts mehr selbst aus — sie liefert nur Rohwerte (`scrollWidth`, `innerWidth`, `sollBreite`), das Urteil steht in `checks/f87_4.mjs`. **Damit prüft der Trockenlauf denselben Code, den die Sonde am Montag aufruft, und nicht eine Kopie davon.**

**Trockenlauf** (`checks/f87-4-trockenlauf.mjs` → `checks/f87-4-trockenlauf-rundgang-398.json`), vier Bedingungen, alle erfüllt:

1. Die bekannte Fehlzeile `/es/rundgang` 390 fällt neu durch, mit genau 8 px — **JA**
2. Die anderen fünf Zeilen bestehen weiter; die Reparatur erfindet keine Befunde — **JA**
3. Die alte Fassung ließ die Fehlzeile durch; der blinde Fleck ist damit belegt, nicht behauptet — **JA**
4. Alle vier Abbruchwege (keine Messung, fehlender Rohwert, falsche Sollbreite im Wert, unbrauchbare Sollbreite) bestehen **nicht** — **JA**

**Folge für das Montagsurteil.** F87-4 war in der Tabelle in §3 als „heute schon bestanden" geführt. Das gilt für `/es` und `/en`; für `/es/rundgang` bei 390 px ist es durch die Reparatur jetzt ein **NEIN auf dem Ausgangszustand**. Besteht die Zeile am Montag, ist das also eine echte Verbesserung und kein unverändertes Weiterbestehen.

**Instrumentenlehre.** Überlauf nie gegen `window.innerWidth` messen — das Fenster ist kein fester Bezug, es ist selbst Messgröße. Und: eine Klausel, die auf dem Ausgangszustand besteht, ist nicht dadurch in Ordnung; sie kann auch nur blind sein. Prüfen, ob eine Klausel überhaupt durchfallen **kann**, gehört zum Trockenlauf.

---

## 3 · Der Trockenlauf: die Sonde unterscheidet

Eine Prüfung, die den bekannten Fehlzustand nicht durchfallen lässt, ist wertlos. Die Sonde lief deshalb heute gegen `3446b18` selbst:

> **Berichtigung 06.12.:** Die Spalte F87-4 dieser Tabelle gilt nur für die **alte, blinde** Fassung der Klausel. Mit der reparierten Fassung (§2.1) lautet F87-4 in der Zeile `/es/rundgang` 390 **NEIN** (8 px zu breit), nicht JA. Die übrigen fünf Zeilen bleiben JA.

| Route | Breite | Urteil | F87-1 | F87-2 | F87-3 | F87-4 | F87-5 | F87-6 | F87-7 |
|---|---|---|---|---|---|---|---|---|---|
| `/es` | 390 | **NEIN** | JA | **NEIN** | JA | JA | **NEIN** | – | JA |
| `/en` | 390 | **NEIN** | JA | **NEIN** | JA | JA | **NEIN** | – | JA |
| `/es/rundgang` | 390 | **NEIN** | JA | **NEIN** | JA | JA | **NEIN** | – | JA |
| `/es` | 1440 | JA | JA | – | JA | JA | – | JA | JA |
| `/en` | 1440 | JA | JA | – | JA | JA | – | JA | JA |
| `/es/rundgang` | 1440 | JA | JA | – | JA | JA | – | JA | JA |

**Gesamturteil auf dem heutigen Stand: NEIN** — und zwar an genau den zwei Klauseln, die den Befund beschreiben (F87-2: 1 von 6 im Kasten, `maxScrollLeft` 1463; F87-5: `overflow-x: auto`, `scroll-snap-type: x mandatory`). Der Schreibtisch besteht, es gibt dort also keinen Fehlalarm. F87-1, F87-3, F87-4 und F87-7 bestehen heute schon — sie sind Wächter gegen Rückschritte, nicht Beschreibung des Fehlers.

---

## 4 · Ein Punkt im Ablauf, den ich ansprechen muss

Audits letzter Satz lautet: *„Du prüfst den Mo-Bau daran, nach Redesigns Meldung, **vor dem Push**."*

Das geht so nicht, und ich sage es jetzt statt am Montag:

- **Vor dem Push gibt es keine Deployment-Kennung.** Mein stehendes Verfahren — und das, auf dem heute Thema 16 geschlossen wurde — ist: Maßstab vor dem Bau → Owner-Zeile → Push → **RV6 misst genau einmal auf der Kennung**. Eine Messung am lokalen Bau hat RV6 noch nie getragen, aus genau einem Grund: ich kann nicht belegen, dass der Stand, den der Owner später sieht, der Stand ist, den ich gemessen habe.
- Prüfe ich **vor** dem Push und sage JA, dann wird gepusht und der veröffentlichte Bau ist nie unabhängig gemessen. Genau dieses Loch schließt die Regel.

**Mein Vorschlag, der beides erfüllt:**

1. **Vor dem Push:** ich lese Redesigns Änderung in der Quelle — ob `.at-strip` dieselbe Behandlung bekommt wie die vier Reihen in `globals.css:1881–1885` — und sage, ob das F87-2 und F87-5 überhaupt erfüllen kann. Kostet nichts, blockiert nichts, braucht kein Deployment. So habe ich es heute bei der V-1-Vorabprüfung gemacht.
2. **Nach dem Push, auf der Kennung:** der eine Lauf mit `f87check.mjs`, der F87 schließt oder nicht.

Will Audit es trotzdem vor dem Push abschließen, dann bitte mit dem Vermerk, dass F87 auf einem **lokalen** Bau geschlossen wurde — das wäre das erste Mal, und es gehört in die Akte, nicht in eine Fußnote. Ich hänge daran keine Bedingung; die Entscheidung ist Audits. Ich sage nur, was der Unterschied ist.

---

*RV6 (`nuovasolution-d6`), 04.12.2026 abends. Maßstab geschlossen vor dem Bau. Ausgangszustand gemessen und gebunden auf `3446b18` / `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z`. Kein Anwendungscode berührt, kein Push.*

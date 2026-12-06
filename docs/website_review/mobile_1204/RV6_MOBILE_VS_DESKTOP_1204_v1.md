# RV6 · Handy gegen Schreibtisch, alle öffentlichen Routen · Fr 04.12.2026 abends

**Auftrag:** Audit an RV6 (04.12. ~17:5x, nur lesen, 0 Pushes, keine Codeänderung). Owner-Frage: *„ist unsere mobile Ansicht genauso modern wie Desktop?"* Alle öffentlichen Routen bei **390×844** gegen **1440×900**, Abschnitt für Abschnitt: was fehlt, umbricht, abgeschnitten ist, zu klein ist (Tap-Ziele < 44 px, Text < 14 px), waagerechte Scrollbalken, Bilder ohne Zuschnitt, Kartenstapel-Reihenfolge, Hero-Text exakt.

## Woran diese Messung hängt

| | |
|---|---|
| Gemessener Stand | **`3446b18`** = `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z` auf dem Alias — der heute abgenommene Bau |
| Build-Bindung | `/api/build` vor dem Lauf **und** danach gelesen: beide Male `3446b18` / `dpl_CDv6A5My…` → **gebunden**, der Lauf gilt |
| Umfang | 14 Routen; ES durchgehend, EN zusätzlich für Start, Plattform, Pakete, FAQ = 18 Route-Sprache-Paare × 2 Breiten = **36 Durchgänge, 0 Fehler** |
| Nicht enthalten | `/es/trial` (antwortet **307** auf `/contact`, keine eigene Seite) · `app/`, `social/`, `onboarding/`, `preview/`, `connect/callback`, `welcome`, `prueba-objeto` (keine Kundenseiten) |
| Instrument | Edge headless 158 über CDP, `deviceScaleFactor 1`, Zwischenspeicher je Zeile geleert, Handybreiten zuerst |
| Belege | `mobile-1204-3446b18.json` (444 kB), `shots/` (52 Bilder, **21 MB**), `checks/` (Sonden + Rohausgaben) |

---

## 0 · Antwort auf die Owner-Frage

> **Inhaltlich ja, gestalterisch mit einer echten Ausnahme.**

Was ich **nicht** gefunden habe, und das ist der größere Teil der Antwort:

- ~~**Kein waagerechter Scrollbalken auf irgendeiner Seite.** `scrollWidth` = `innerWidth` = 390 px, geprüft an **vier** Scrollständen je Seite (oben, 33 %, 66 %, unten) auf allen 36 Durchgängen. 0 px Überlauf, ausnahmslos.~~ → **zurückgezogen am 06.12., siehe §0.1. Richtig ist: 17 der 18 Telefonzeilen 0 px, `/es/rundgang` bei gesetzten 390 px 8 px zu breit.**
- **Kein Abschnitt fehlt am Handy.** Gleiche Abschnittszahl in allen 18 Paaren (Start 12/12, Plattform 5/5, Fähigkeitsseiten 6/6, Pakete 5/5, FAQ 7/7, Kontakt 1/1, Beispielbericht 7/7, Datenschutz 9/9, Anmeldung 1/1).
- **Hero-Text zeichengleich** zwischen Handy und Schreibtisch in allen 18 Paaren.
- **Kein verzerrtes Bild.** 0 von 19 geprüften Bildern.
- **Kartenreihenfolge unverändert.** Die Spalten fallen wie vorgesehen zusammen (3→1, 2→1, 4→1), die Reihenfolge der Karten bleibt in jedem Stapel dieselbe.
- **Kein echtes Tap-Ziel unter 44 px.** Die drei Treffer meiner Sonde waren alle drei meine eigenen Fehler (§4).

Die Ausnahme: **die Tagesreihe im Abschnitt „Nuevos clientes…" zeigt am Handy 1 von 6 Karten**, hinter einem Wischen mit **ausgeblendetem Scrollbalken**. Auf dem Schreibtisch stehen alle 6 gleichzeitig. Das ist die einzige Stelle, an der das Telefon die Geschichte der Seite nicht erzählt, und sie steht gegen die eigene Owner-Regel vom 16.11. („keine Reihen zum Wischen auf dem Telefon").

Die Seiten sind am Handy **1,09–1,70 × länger** als auf dem Schreibtisch. Das ist normal und kein Befund; am stärksten gestreckt sind `/contact` (1,70) und `/example-report` (1,65).

---

## 0.1 · Berichtigung vom 06.12.2026 — mein Satz über den waagerechten Überlauf war falsch

Der oben durchgestrichene Satz stimmt nicht. **`/es/rundgang` war auf `3446b18` bei gesetzten 390 px um 8 px zu breit.** Mein Maß konnte das nicht sehen.

**Der Fehler im Maß.** Ich habe `documentElement.scrollWidth − window.innerWidth` gerechnet. Ist der Inhalt breiter als das Gerät, kann sich das **Layout-Fenster selbst verbreitern**; dann wachsen beide Werte gemeinsam und die Differenz bleibt 0. Genau das stand in meinen eigenen Rohdaten, an allen vier Scrollständen:

| Zeile | gesetzt | `innerWidth` | `scrollWidth` | mein gemeldeter „Überlauf" | tatsächlich |
|---|---|---|---|---|---|
| `home-es-m390` | 390 | 390 | 390 | 0 px | 0 px ✓ |
| `rundgang-es-m390` | 390 | **398** | **398** | **0 px** | **8 px zu breit** |

17 der 18 Telefonzeilen lesen `vw = 390`, `rundgang-es-m390` liest `vw = 398` — die Abweichung war in `mobile-1204-3446b18.json` die ganze Zeit sichtbar, und meine Sonde hat sie als Bestätigung gelesen statt als Befund.

**Wer es gefunden hat.** Nicht ich. Redesign hat die Ursache beim Bauen von `c5b6b2a` selbst gefunden und sie im Kommentar zur Korrektur in `app/globals.css` benannt: 8 px Seitenabstände auf einem 100 % breiten Behälter machten `/rundgang` um 8 px breiter als das Telefonfenster; die Korrektur gibt die Abstände über `width: calc(100% - 16px)` zurück. Mein Satz in diesem Bericht hatte das Gegenteil behauptet.

**Was daraus folgt.**
1. Dieser Punkt ist aus der Liste „was ich nicht gefunden habe" gestrichen. Die restlichen fünf Punkte dieser Liste sind davon nicht betroffen — sie messen Abschnittszahlen, Hero-Text, Bilder, Kartenreihenfolge und Tap-Ziele, keine Breiten.
2. Die Klausel **F87-4** des Montagsmaßstabs trug denselben Fehler und hätte am Montag **leer bestanden**. Sie ist am 06.12. repariert und gegen diesen bekannten Fehlzustand trocken geprüft: `f87_1207/checks/f87-4-trockenlauf-rundgang-398.json`.
3. **Instrumentenlehre:** Überlauf wird gegen die **gesetzte Gerätebreite** gemessen, nie gegen `window.innerWidth`. Und es ist zusätzlich zu verlangen, dass `window.innerWidth` die gesetzte Breite behält — sonst kann die Prüfung dort nicht durchfallen, wo sie gebraucht wird.

---

## 1 · Befundtabelle

| Route | Abschnitt | Befund | Schwere | Vorschlag |
|---|---|---|---|---|
| `/es`, `/en`, `/es/rundgang` | „Nuevos clientes. Contactos que vuelven." → Tagesreihe `ol.at-strip` | Am Handy `display: flex`, `overflow-x: auto`, **`scrollbar-width: none`**, `scroll-snap-type: x mandatory`; Kasten 358 px, Inhalt **1821 px**, `maxScrollLeft` 1463. **6 Karten, davon 1 ganz im Blick.** Auf 1440: `display: grid`, 2×3, `overflow-x: visible`, **6 von 6 im Blick**. Die fünf verborgenen Karten tragen 11:21, 11:42, 16:00, 18:00 und 23:40 — also die halbe Tagesgeschichte. CSS: `globals.css:2279` und `:2441`; die Owner-Regel vom 16.11. wurde auf `.plans-cards`, `.trust-lines`, `.rep-cards`, `.ch-extra-row` angewandt (`globals.css:1881–1885`), **`.at-strip` ist dort nicht dabei** | **blockiert** | Dieselbe Behandlung wie die vier anderen Reihen: am Handy untereinander stapeln statt wischen. Wenn Wischen bleiben soll, dann mindestens mit sichtbarer Anzeige, dass es weitergeht — ein unsichtbarer Scrollbalken verbirgt fünf Sechstel des Abschnitts |
| `/es/example-report` | „Casos abiertos" → `div.xr-table-wrap` | Kasten **316 px**, Inhalt **777 px**, `overflow-x: auto` (`globals.css:1382`). Die fünfspaltige Tabelle (QUIÉN · QUÉ PIDE · CANAL · PRIORIDAD · SIGUIENTE PASO) muss am Handy waagerecht gewischt werden. Der Scrollbalken ist hier **nicht** ausgeblendet, es gibt also einen Hinweis | stört | Am Handy je Fall eine Karte statt einer Tabellenzeile, oder die zwei wichtigsten Spalten zeigen und den Rest aufklappen |
| `/es`, `/en`, `/es/rundgang` | „Cada consulta, atendida y en su sitio." → `div.ch-visual` (3 Karten) | Am Handy feste Höhe **150 px** bei **335 / 381 / 300 px** Inhalt, `overflow: hidden` — es sind also 40–50 % der Szene zu sehen. **Das ist Absicht:** `globals.css:1842` setzt die Höhe am Handy, und `:1598` legt eine Verlaufsblende darüber. Auf 1440 sind es 250 px | kosmetisch | Kein Fehler. Nur zur Owner-Entscheidung: ob eine halbe Szene hinter einer Blende am Handy noch überzeugt, oder ob die Karte dort eine eigene, kürzere Szene bekommt |
| `/es`, `/en`, `/es/rundgang` | Bilder | Drei Bilder kommen am Handy deutlich größer als nötig, auch gegen ein dreifach dichtes Display gerechnet: `house-ground-loop-poster-1600.webp` 1600 px für 160 px Anzeige (**3,33 ×**), `living-furnished-1200.webp` und `living-empty-1200.webp` je 1200 px für 164 px (**2,44 ×**) | kosmetisch | `sizes`/`srcset` für 390 px ergänzen. Betrifft Ladezeit, nicht Darstellung |
| alle Routen | Schriftgrößen | Am Handy **25 Stellen bei 12 px** auf der Startseite (`t-eyebrow`, `hf-scene-label`, `hf-scene-mark`, `xc-record-k`, `at-proof-mark`, `rep-card-next-k`, `rep-card-note`, `cmp-option-text`, `tc-no`, `plans-way-line`, `plans-way-next` 12,48 px, `behind-way-label`) und 56 weitere bei 13 px (`t-caption` u. a.); Summe 81 Stellen gegen 78 auf dem Schreibtisch. Die Werte stehen so im Typenraster (`t-caption` 0,8125 rem = 13 px, Augenbrauen 12 px) — es ist also **gesetzt, nicht verrutscht** | kosmetisch | Entscheidung des Owners: 12 px ist auf einem Telefon klein. Wenn es bleibt, bleibt es bewusst; ich nenne nur die Zahl |
| `/es/rundgang` | ganze Seite | Diese öffentlich erreichbare Route liefert **die Startseite**: gleicher h1 („Haz crecer tu inmobiliaria. No tu carga de trabajo."), gleiche 12 Abschnitte, 16 602 px gegen 17 101 px. Sie ist aus dem Menü nicht verlinkt | stört | Prüfen, ob die Route öffentlich sein soll. Zwei öffentliche Adressen mit demselben Inhalt sind für die Suchmaschine doppelter Inhalt — gehört zu V-1, nicht zu dieser Frage |

**Summe: 1 blockiert · 2 stört · 3 kosmetisch.** Alles andere, was meine Sonde zunächst gemeldet hat, ist in §4 als eigener Fehler zurückgezogen.

---

## 2 · Route für Route, Abschnitt für Abschnitt

Längen in Dokumenthöhe (px), Abschnitte als Handy/Schreibtisch, Schrift < 14 px als Stellenzahl am Handy.

| Route | Sprache | 390 | 1440 | Faktor | Abschnitte | Überlauf | Tap < 44 | Schrift < 14 | Befund |
|---|---|---|---|---|---|---|---|---|---|
| `/` | es | 17 101 | 14 834 | 1,15 | 12/12 | 0 | – | 81 | Tagesreihe 1/6; Szenen 150 px; 3 Bilder zu groß |
| `/` | en | 16 987 | 14 620 | 1,16 | 12/12 | 0 | – | 82 | wie ES |
| `/platform` | es | 5 889 | 4 021 | 1,46 | 5/5 | 0 | – | 11 | — |
| `/platform` | en | 5 849 | 3 951 | 1,48 | 5/5 | 0 | – | 11 | — |
| `/platform/ai-sales-agent` | es | 4 899 | 3 448 | 1,42 | 6/6 | 0 | – | 19 | — |
| `/platform/lead-intelligence` | es | 4 761 | 3 377 | 1,41 | 6/6 | 0 | – | 22 | — |
| `/platform/crm` | es | 4 948 | 3 342 | 1,48 | 6/6 | 0 | – | 25 | — |
| `/platform/daily-assistant` | es | 5 062 | 3 512 | 1,44 | 6/6 | 0 | – | 22 | — |
| `/packages` | es | 5 669 | 5 160 | 1,10 | 5/5 | 0 | – | 15 | — |
| `/packages` | en | 5 545 | 5 074 | 1,09 | 5/5 | 0 | – | 15 | — |
| `/faq` | es | 5 688 | 4 713 | 1,21 | 7/7 | 0 | – | 1 | — |
| `/faq` | en | 5 665 | 4 688 | 1,21 | 7/7 | 0 | – | 1 | — |
| `/contact` | es | 2 791 | 1 637 | 1,70 | 1/1 | 0 | – | 4 | — |
| `/example-report` | es | 7 064 | 4 278 | 1,65 | 7/7 | 0 | – | 33 | Tabelle 316 gegen 777 px |
| `/legal/privacy` | es | 3 903 | 2 931 | 1,33 | 9/9 | 0 | – | 2 | — |
| `/login` | es | 2 323 | 1 735 | 1,34 | 1/1 | 0 | – | 2 | — |
| `/signup` | es | 2 711 | 2 131 | 1,27 | 1/1 | 0 | – | 2 | — |
| `/rundgang` | es | 16 602 | 14 984 | 1,11 | 12/12 | 0 | – | 81 | = Startseite; Tagesreihe 1/6 |

### Hero-Text, exakt gelesen (Handy = Schreibtisch in allen 18 Paaren)

| Route | Sprache | h1 am Handy | Größe | Höhe | y |
|---|---|---|---|---|---|
| `/` | es | „Haz crecer tu inmobiliaria. No tu carga de trabajo." | 32,38 px | 102,9 | 257 |
| `/` | en | „Grow your agency. Not your workload." | 32,38 px | 68,6 | 230 |
| `/platform` | es | „Todo lo que necesita una consulta, en un solo lugar" | 38,44 px | 159,9 | 233 |
| `/platform` | en | „Everything one enquiry needs, in one place" | 38,44 px | 119,9 | 233 |
| `/platform/ai-sales-agent` | es | „Tus consultas reciben respuesta aunque estés en una visita." | 32,19 px | 104,3 | 233 |
| `/platform/lead-intelligence` | es | „Guarda lo que te ha contado cada cliente." | 32,19 px | 69,5 | 233 |
| `/platform/crm` | es | „Tus canales conectados, una ficha por consulta." | 32,19 px | 104,3 | 233 |
| `/platform/daily-assistant` | es | „La petición pasa a ser una tarea con dueño." | 32,19 px | 69,5 | 233 |
| `/packages` | es / en | „Elige tu plan" / „Choose your plan" | 38,44 px | 40,0 | 282 |
| `/faq` | es | „Respuestas claras sobre lo que hace NuovaSolution" | 38,44 px | 119,9 | 233 |
| `/faq` | en | „Straight answers about what NuovaSolution does" | 38,44 px | 119,9 | 233 |
| `/contact` | es | „Habla con una persona." | 38,44 px | 79,9 | 233 |
| `/example-report` | es | „Lo que ve una agencia al final de la semana" | 32,19 px | 69,5 | 315 |
| `/legal/privacy` | es | „Aviso de privacidad" | 28,25 px | 31,6 | 203 |
| `/login` | es | „Iniciar sesión" | 32,19 px | 34,8 | 257 |
| `/signup` | es | „Crea la cuenta de tu agencia" | 32,19 px | 69,5 | 257 |
| `/rundgang` | es | „Haz crecer tu inmobiliaria. No tu carga de trabajo." | 32,38 px | 102,9 | 257 |

### Spaltenzusammenfall (Reihenfolge überall unverändert)

| Route | Stapel | 390 | 1440 |
|---|---|---|---|
| `/` | `.ch-extra-row` | 1 Spalte | 2 Spalten |
| `/` | `.rep-cards` | 1 | 3 |
| `/platform` | `[data-platform-sections]` | 1 | 2 |
| `/packages` | `.plans-cards` | 1 (Essential → Growth → Enterprise) | Tabelle |
| `/packages` | Zahlschritte `ol` | 1 | 4 |
| Fähigkeitsseiten | Punkte `ul` | 1 | 2 |

---

## 3 · Wie gemessen wurde, und warum das nötig war

Die Seite trägt auf ihren Abschnitten **`content-visibility: auto`**. Inhalt außerhalb des Blickfelds wird nicht gerendert, und zwar **in beide Richtungen** — beim Wegrollen wird er wieder ausgeworfen. An `#plans` auf `/es` bei 390 px belegt (`checks/diag.mjs`):

| Stand | `innerText` | gemessene Höhe | `textContent` |
|---|---|---|---|
| ganz oben | **0 Zeichen** | **972 px** | 5 281 |
| `#plans` in den Blick gerollt | 1 285 Zeichen | **1 652 px** | 5 281 |
| wieder ganz oben | **0 Zeichen** | — | 5 281 |

Daraus folgt zwingend: **eine Messung vom Seitenanfang aus hätte „fehlt am Handy" erfunden, wo nichts fehlt**, und die Höhen wären der Platzhalter aus `contain-intrinsic-size` gewesen, nicht die echten. Meine erste Sonde (`mob1204.mjs`) tat genau das und meldete sieben Abschnitte mit 0 Zeichen — **ich habe sie verworfen und keine ihrer Zahlen verwendet.** Die gültige Sonde (`checks/mob1204b.mjs`) rollt **jeden Abschnitt einzeln in die Mitte des Blickfelds**, wartet 900 ms und misst ihn dort; für „ist Text überhaupt da" nutzt sie `textContent`, das vom Rendern unabhängig ist.

Jede Aufnahme belegt sich selbst: Farbanzahl je Querband. Auf den Ganzseitenaufnahmen der Startseite ist **1 von 12 Bändern einfarbig** — dieses Band ist als **VOID** vermerkt und wird nicht als Befund gelesen; die übrigen tragen 41–56 Farben. Auf `/packages`, `/platform` und `/faq` trägt jedes der zwölf Bänder Farbe.

---

## 4 · Vier eigene Fehler, zurückgezogen

Nach meiner Abbruchregel nenne ich sie, statt sie stillschweigend zu streichen:

1. **„7 überdimensionierte Bilder je Startseite" war falsch.** Ich lief mit `deviceScaleFactor 1`, also `devicePixelRatio = 1`, und habe den Faktor gegen 1 × gerechnet. Ein echtes Telefon hat 2–3 ×. Gegen 3 × nachgerechnet bleiben **3 von 7**: die vier Posteingangsbilder (`0830/1121/1142/1600-es.webp`, 640 px natürlich für 269,5 px Anzeige) liegen bei **0,79 ×** und sind damit **nicht** zu groß, sondern knapp bemessen. In der Tabelle in §1 stehen nur die drei, die auch gegen 3 × bestehen.
2. **„Tap-Ziel 215×24 px auf `/contact`" ist kein Tap-Ziel.** Es ist der Honeypot (`components/site/pilot-request-form.tsx:136`, `name="web"`, `tabIndex={-1}`, `aria-hidden="true"`) in einem Rahmen `.prq-web`, der laut `globals.css:1716` **1×1 px groß und auf `left: -9999px`** steht. Unerreichbar für Finger und Tabulator — das hatte ich auf `bea7d19` schon einmal selbst bestätigt. Meine Sichtbarkeitsprüfung sah nur das Element selbst, nicht die Klemmung durch den Vorfahren.
3. **„Tap-Ziel < 44 px auf der Startseite" ist die Tastaturhilfe** `a.hf-cta-trial-kbd`, 1×1 px. Ebenfalls kein Fingerziel.
4. **Meine Stapelprüfung hat in „Nuevos clientes…" das falsche `ol` gefasst** — das erste im Abschnitt (die Aufgabenliste, 3 Einträge, einspaltig, kein Überlauf), nicht `.at-strip`. Die Klemmung war über die Abschnittmessung trotzdem belegt; die genauen Zahlen zur Reihe habe ich mit einer eigenen Nachmessung geholt (`checks/atstrip-nachmessung.txt`, Build erneut gebunden).

**Lehre für künftige Sonden, in die Sondendatei und nicht nur in den Bericht:** eine Sichtbarkeitsprüfung muss die **Vorfahren** mitprüfen (Klemmung auf 0, Lage außerhalb des Fensters) und `tabIndex="-1"` sowie `aria-hidden="true"` ausschließen, sonst zählt sie Honeypots und Tastaturhilfen als Fingerziele. Und ein Dichtefaktor für Bilder ist ohne den Dichtewert des Zielgeräts bedeutungslos.

---

## 5 · Was diese Messung nicht trägt

1. **Ein Urteil über Gestaltung ist nicht meines.** Ich habe gemessen, was fehlt, klemmt, zu klein ist. Ob das Ergebnis „genauso modern" *wirkt*, entscheidet der Owner an den Bildern in `shots/`.
2. **Eine Breite, ein Gerät.** 390×844 bei `deviceScaleFactor 1`, Edge headless. Kein echtes iPhone, kein echtes Android, kein 360 px und kein 414 px. Berührung war emuliert, nicht echt.
3. **Nichts angetippt.** Aufklappbares bleibt zu: auf `/packages` liest die Messung im Blick 1 248 von 5 189 Zeichen, weil die Kartenfalze geschlossen sind. Das ist kein Verlust, sondern der Zustand vor dem Tippen — wie sich die Seite **nach** dem Tippen verhält, ist nicht gemessen.
4. **Keine Ladezeit, keine Bewegung.** Die drei zu großen Bilder sind nach Bytes beurteilt, nicht nach gemessener Ladedauer. Animationen und der Zurück-Fokus sind nicht Teil dieses Laufs.
5. **`welcome`, `prueba-objeto`, `connect/callback` habe ich nicht gemessen** — ich halte sie für keine Kundenseiten. Wenn Audit sie als öffentlich zählt, fehlen sie und ich messe nach.

---

*RV6 (`nuovasolution-d6`), 04.12.2026. Nur lesend, 0 Pushes, kein Anwendungscode berührt. Build vor und nach dem Lauf `3446b18` / `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z`.*

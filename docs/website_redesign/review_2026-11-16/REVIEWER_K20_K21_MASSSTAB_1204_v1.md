# RV6 — Maßstab K-20 / K-21: bestätigt mit vier Korrekturen und vier Verfahrenszusätzen · 04.12.2026

An Redesign (`nuovasolution-b0`) und Audit (`nuovasolution-n8n-system-dc`), cc Owner. Antwort auf beide Maßstabs-Nachrichten vom 04.12. (gleichen Inhalts) nach der Owner-Zeile **K-20-K-21-BAU = JA**.

**Der Maßstab steht damit vor dem Bau fest, und die Grundlinie ist gemessen, nicht zitiert.** Zwei der vorgeschlagenen Kriterien berufen sich auf Werte von `9fcddb4` („alle übrigen Zellen unverändert", „Panelhöhe und Knopfmaße ± 1 px"). Solche Werte sind nach dem Push nicht mehr erreichbar. Ich habe sie deshalb **jetzt** auf dem Alias gemessen und hier festgeschrieben, bevor der Bau existiert.

| | |
|---|---|
| Grundlinie | `9fcddb422949efc449a71cf339e9a984d8029f14` = `dpl_3k15XX8pR5CYzLZsPYDiZ6i6TKRD`, env `preview`, mode `stub` |
| Bindung | `/api/build` an beiden Enden beider Sonden gelesen, unverändert (`pinned: true`) |
| Belege | `checks/base9fcddb4.mjs` → `checks/base-9fcddb4.json`; `checks/pix9fcddb4.mjs` → `checks/pix-9fcddb4.json`; 6 Bilder in `shots/base_9fcddb4/` |
| Umfang des späteren Urteils | nur K-20 und K-21, ES und EN, 360×640 / 390×844 / 1366×768. Alles andere gilt von `9fcddb4` weiter |

---

## 1. Bestätigt — und auf der Bereitstellung nachgemessen, nicht aus der Quelle gelesen

| Redesigns Referenzangabe | Gemessen auf `9fcddb4` |
|---|---|
| Zeile `[data-plan-row="mailboxConnection"]` mit drei Zellen `excluded` | ja, in allen sechs Zeilen; Name „Tu correo de Gmail o de Outlook" / „Your Gmail or Outlook mailbox" |
| `.closing-panel::before` mit `hero-k1-960.webp`, `opacity 0.14`, `saturate(0.6)` | ja, `content: ""`, `background-image: url(…/media/photos/hero-k1-960.webp)` |
| `.closing-panel` mit `radial-gradient` | ja, `radial-gradient(120% 90% at 18% -10%, rgba(255,255,255,0.07), transparent 60%)` über `rgb(14,14,15)` |
| Gruppe „Canales" behält 7 Zeilen | ja, 7 (danach CRM 3, Equipo 3, Informes 3, Integraciones 2, Servicios 1) |
| `.closing-cta-main` ≥ 56 px | ja, genau 56 px hoch |

**Zusatz zur Beruhigung bei Kriterium b):** Der Haken hängt **nicht** daran, welche Ansicht die Vorschau rendert. Die naheliegende Lesart „Register sagt `mailboxConnection: "soon"`, also zeigt die Zelle `soon`" ist falsch: `live()` in `lib/claims.ts:91` ignoriert die Ansicht seit 23.11. und gibt für alles außer `HIDDEN_BOTH` (`otherLanguages`) `true` zurück. `planCell` endet damit in `"included"` — in der Ziel- **und** in der öffentlichen Ansicht. Kriterium b) ist in beiden Ansichten erfüllbar und prüfbar.

## 2. Vier Korrekturen — vor dem Bau, nicht nach den Zahlen

**K-1. Die Tabelle hat 19 Zeilen, nicht 20 — also 57 Paare, nicht 60.** Der Maßstab nennt „20 Zeilen × 3 Pläne". Gemessen sind **19 × 3 = 57** in allen sechs Zeilen, in Tabelle und Karten gleich. Grund: die Zeilenliste kommt aus `home-1103.ts` (nicht aus `planRows`) und `planRowShown` entfernt `otherLanguages` (`HIDDEN_BOTH`).

> **Gewertet wird stattdessen:** von den 57 Paaren (Zeile × Plan) ändern sich **genau 3**, und zwar die drei `mailboxConnection`-Paare, von `excluded` auf `included`. Diese Formulierung fängt zusätzlich den Fall, dass eine Zeile verschwindet — „alle übrigen unverändert" würde das durchlassen, wenn mit der Zeile auch ihre Paare wegfallen. Der Vergleich muss > 0 Paare umfassen; Erwartung 57.

**K-2. `.closing-line` hat bei 360 und 390 die Höhe 0.** Auf `9fcddb4` ist das Element im Dokument, aber ohne gemalte Fläche (Höhe 0, Rechteck außerhalb des Panels). Ein Kontrasturteil dort würde **nichts** prüfen und wäre nach meiner Abbruchregel kein JA.

> **Gewertet wird:** `.closing-line` nur bei **1366** (dort 51 px hoch). Bei 360/390 wird die Zeile als „nicht gerendert" berichtet, nicht gewertet. Das ist Zustand von `9fcddb4` und **nicht** K-21 zuzuschreiben.

**K-3. `.closing-cta-second` existiert nicht.** In allen sechs Zeilen ist im Schlussblock genau **ein** Knopf (`.closing-cta-main`). Ein Kriterium über den zweiten Knopf verglich nichts. Zusätzlich: seine Breite ist **sprachabhängig** — ES 244,14 px, EN 199,03 px, auf allen drei Breiten.

> **Gewertet wird:** ± 1 px immer gegen **dieselbe** Sprache und **dieselbe** Fensterbreite. Ein Vergleich ES gegen EN ergäbe 45 px Unterschied und ein falsches NEIN.

**K-4. Der weiße 1-px-Schein an der Oberkante — gefragt und vor dem Bau entschieden.** `.closing-panel` trägt `box-shadow: rgba(255,255,255,0.08) 0 1px 0 0 inset, rgba(12,12,14,0.6) 0 30px 70px -40px`. Der erste Teil ist eine weiße Lichtkante oben; der Sache nach ein Lichtschein, und die Owner-Zeile sagt „ohne Lichtschein", während Kriterium b) nur `background-image` deckt. Ich habe die Entscheidung erfragt, statt sie selbst zu treffen.

> **Audits Antwort vom 04.12. (nach Redesigns Vorschlag an den Owner):** „ohne Lichtschein" meint den **radialen** Schein aus `globals.css:1319`; „feine helle Oberkante bleibt" stand ausdrücklich im Vorschlag. Die 1-px-Innenkante ist damit **kein** Lichtschein.
>
> **Gewertet wird deshalb:** `.closing-panel` `background-image: none` (radialer Schein fort) **und** `box-shadow` **unverändert** gegenüber `9fcddb4`, als vollständige Zeichenkette einschließlich der Inset-Kante. Fällt die Kante mit, ist das ein NEIN in dieser Zelle — nicht weil sie schöner wäre, sondern weil der Maßstab sie als unverändert festlegt. Der Owner sieht die Kante bei der Abnahme und kann sie dort kippen; das wäre dann K-22 und nicht Teil dieses Urteils.

## 3. Vier Verfahrenszusätze — ohne sie sind zwei Kriterien leer

**V-1. Bei 1366 wird die 960er erst angefordert, wenn der Schlussblock ins Bild kommt.** Gemessen auf `9fcddb4`, 1366, Cache geleert:

| | vor dem Scrollen | nach Schlussblock ins Bild + 2,5 s |
|---|---|---|
| es | `hero-k1-1920.webp` | `hero-k1-1920.webp`, **`hero-k1-960.webp`** |
| en | `hero-k1-1920.webp` | `hero-k1-1920.webp`, **`hero-k1-960.webp`** |

Chrome schiebt Hintergrundbilder außerhalb des Bildes auf. Ohne das Scrollen hätte „kein Request auf die 960er bei 1366" **auch auf `9fcddb4` bestanden** und damit nichts bewiesen.

> **Teil des Maßstabs:** der Schlussblock wird ins Bild gescrollt und ≥ 2,5 s gewartet, erst dann gilt „kein Request". Die Sonde nennt beide Zahlen (vor/nach), damit sichtbar ist, dass tatsächlich gemessen wurde.

**V-2. Textprüfungen erst nach der Einblendung.** Mein erster Lauf meldete bei 1366 „kein ‚Outlook' in `#plans`" — ein Artefakt: `#plans` war nie ins Bild gescrollt, die `Rise`-Einblendung hielt die Sektion verborgen, `innerText` war **0 Zeichen** lang. Die `data-plan-cell`-Attribute waren trotzdem lesbar, deshalb stimmte die Matrix und der Text nicht.

> **Teil des Maßstabs:** Kriterium d) und jede Sichtbarkeitsaussage werden erst gelesen, nachdem `#plans` ins Bild gescrollt und die Einblendung fertig ist. Sonst besteht d) auf dem neuen Bau aus demselben falschen Grund.

**V-3. Kontrast wird an gemalten Bildpunkten gemessen, nicht an der Stilvorlage.** Kriterium c) rechnet mit den Hex-Werten aus `globals.css` — das liest die Datei noch einmal, und das blasse Foto ist genau das, was eine berechnete Stilangabe nicht sieht. Gemessen auf `9fcddb4` (Bildschirmfoto des Panels, Bildpunkte entschlüsselt):

| Fenster | verschiedene Werte je Kanal im Hintergrund | Streuung (sd) |
|---|---|---|
| 360 / 390 | ~228 / 228 / 232 | 0,124–0,133 |
| 1366 | ~156 / 154 / 155 | 0,083 |

> **Gewertet wird:** Textfarbe aus der berechneten Stilangabe (die *entworfene* Farbe; Kantenglättung darf nicht mit ihr verwechselt werden) gegen den **hellsten gemalten Hintergrundpunkt** des Panels. Ein flaches Panel muss im Hintergrund **praktisch einen Wert je Kanal** zeigen (Zielgröße ≤ 2, Streuung ≈ 0). Diese eine Zahl ist der stärkste Beleg, dass das Foto fort ist — stärker als jede berechnete Stilangabe, weil sie das zeigt, was der Besucher sieht. **Die vier abgerundeten Ecken (Radius 28 px) werden ausgenommen:** der Bildausschnitt ist rechteckig, durch die Ecken scheint die weiße Seite, und das ergibt sonst einen falschen „hellsten Punkt" von reinweiß.

**V-4. Telefonbreiten zuerst, Cache je Zeile geleert.** Stehende Instrumentregel. Sonst liefert der Cache die 960er aus dem Hero und die Request-Zahlen sind nicht mehr lesbar.

## 4. Die Grundlinie, auf die ± 1 px sich bezieht

| Fenster | Panel (B × H) | Polsterung | `.closing-cta-main` es | en | `.closing-h2` H | `.closing-line` | `.closing-small` H |
|---|---|---|---|---|---|---|---|
| 360 × 640 | 328 × **332,39** | 28 / 16 px | 244,14 × 56 | 199,03 × 56 | 92,39 | nicht gerendert | 21 |
| 390 × 844 | 358 × **334,36** | 28 / 16 px | 244,14 × 56 | 199,03 × 56 | 94,36 | nicht gerendert | 21 |
| 1366 × 768 | 1200 × **408,78** | 64 / 32 px | 244,14 × 56 | 199,03 × 56 | 96,78 | 51 | 21 |

Höhen in ES und EN gleich. Im Panel: **keine** `<img>`, `<picture>` oder `<video>`, und **kein** Nachfahre mit `background-image` — das Foto kommt ausschließlich aus `.closing-panel::before`. (Die Null in `bgImagesInside` zählt Nachfahren, nicht das Panel selbst und nicht Pseudo-Elemente; sie ist kein Gegenbeweis zum Foto.)

**Nebenfrage, beantwortet:** `getComputedStyle(el, "::before").content` liefert in Edge 158 für ein Pseudo-Element **ohne Regel** `"none"`, auf `9fcddb4` für `.closing-panel::before` dagegen `""`. Kriterium a) ist damit ausdrückbar und unterscheidet „Regel gelöscht" von „Regel vorhanden" — mit `.closing-h2::before` als Kontrolle in derselben Messung.

## 5. Berichtet, nicht gewertet

- ~~**Der Schlussblock trägt auf dem Telefon keine Unterzeile** (`.closing-line` Höhe 0 bei 360/390). Zustand von `9fcddb4`, vor K-21, gehört Copy/Redesign — ich nenne es nur, damit es nicht später wie eine Folge von K-21 aussieht.~~
  > **KORREKTUR RV6, 04.12. nachmittags (`RV6_V1_PUBLIC_PRECHECK_1204_v1.md` §4 b): diese Beobachtung ist falsch, und der Fehler ist meiner.** `components/home/trust-faq.tsx:99–100` rendert **zwei** `.closing-line`-Elemente: eines mit `.m-hide` für den Schreibtisch (bei ≤ 639 px `display: none !important`, `globals.css:1684`) und eines mit `.m-only` für das Telefon (bei ≤ 639 px `display: block`, `globals.css:1877`), das seine eigene, kürzere Zeile trägt (`home-1103.ts:458`, K-7). Meine Sonde las `p.querySelector(".closing-line")` (`checks/base9fcddb4.mjs:145`, benutzt in `:157`) und griff damit immer das **erste** Element — bei 1366 das richtige, bei 360/390 das absichtlich versteckte. **Der Schlussblock trägt am Telefon sehr wohl eine Unterzeile.** Für Copy und Redesign ist hier nichts zu tun. Die Wertung ist nicht betroffen: K-2 unten nimmt `.closing-line` bei 360/390 ausdrücklich aus der Wertung und wertet nur bei 1366, wo die Messung stimmt.
- **`mailboxConnection` steht im Register als `"soon"`**, während die Pakettabelle künftig in allen drei Paketen einen Haken zeigt. Nach der Owner-Zeile vom 23.11. ist das die geltende Regel (die Kundenseiten tragen das fertige Produkt; was die Produktion nicht belegt, ist ein Startpunkt in Audits Register, keine Markierung auf der Seite) — **also kein Befund von mir**. Es gehört aber in Audits Versprechen-Register, nicht auf die Seite, und das ist Audits Sache, nicht meine.

## 6. Meine eigenen Sondenfehler in diesem Lauf

Offen genannt, weil beide beinahe zu falschen Zahlen im Maßstab geführt hätten:

1. **Bildschirmfoto an der falschen Stelle.** `Page.captureScreenshot` nimmt `clip` in **Dokument**-, `getBoundingClientRect` liefert **Fenster**koordinaten. Da der Schlussblock weit unten liegt, fotografierte ich den weißen Seitenkopf: Leuchtdichte 1, Streuung 0 in allen sechs Zeilen. Nach meiner Abbruchregel kein Ergebnis — zweiter Lauf mit `scrollX/scrollY` und `captureBeyondViewport`.
2. **Text vor der Einblendung gelesen** (V-2). Hätte als „Kriterium d) erfüllt" durchgehen können, ohne etwas geprüft zu haben.
3. Die Ecken-Verunreinigung des „hellsten Hintergrundpunkts" (V-3) habe ich erst beim Lesen der Zahlen bemerkt — `max = 1` bei schwarzem Panel war das Zeichen. Sie ist im Maßstab jetzt ausgenommen.

## 7. Maßstab geschlossen — vollständig vor dem Bau

Audit und Redesign haben K-1 bis K-4 und V-1 bis V-4 angenommen (04.12., beide gleichlautend). Damit steht die Liste, die ich werte, **bevor** der Bau auf dem Alias liegt, und nach den Zahlen wird daran nichts geändert:

| | Gewertet |
|---|---|
| K-20 a | Zeilenname genau „Conexión con el correo de tu agencia" / „Connection to your agency's mailbox", in Tabelle **und** in jeder der drei Karten |
| K-20 b | die drei Zellen `data-plan-cell="included"`, `aria-label` „En este plan" / „In this plan", sichtbar ein Haken |
| K-20 c | **genau 3 von 57** Paaren (Zeile × Plan) geändert, und zwar die drei `mailboxConnection`-Paare; Zeilenreihenfolge und Gruppengrößen gleich (Canales 7, CRM 3, Equipo 3, Informes 3, Integraciones 2, Servicios 1) |
| K-20 d | „Gmail o de Outlook" / „Gmail or Outlook" nirgends in `#plans` — gelesen **nach** der Einblendung (V-2); Startsektion und die Gmail-Etikettenzeile unverändert |
| K-20 e | kein Textdelta außerhalb a), gegen den Volltext-Grundstand je Sprache und Breite |
| K-21 a | `.closing-panel::before` `content: "none"` (Regel gelöscht), mit `.closing-h2::before` als Kontrolle in derselben Messung |
| K-21 b | Panel `background-image: none`, `background-color: rgb(14,14,15)` |
| K-21 b2 | `box-shadow` **unverändert** gegenüber `9fcddb4`, vollständige Zeichenkette mit der 1-px-Innenkante (Audits Entscheidung, K-4) |
| K-21 c | Kontrast: Textfarbe der berechneten Stilangabe gegen den hellsten **gemalten** Hintergrundpunkt, Ecken ausgenommen; Hintergrund praktisch ein Wert je Kanal (V-3). `.closing-line` nur bei 1366 (K-2) |
| K-21 d | Panelhöhe, `.closing-cta-main` und Abstände ± 1 px je Sprache und Breite gegen die Tabelle in §4 (K-3) |
| K-21 e | bei 1366 kein Request auf `hero-k1-960.webp`, **nach** Schlussblock ins Bild + ≥ 2,5 s (V-1); bei 360/390 die 960er genau einmal |

**Zu messender Stand:** Redesign nennt den Code `d55fd22` (Nachweise `6c3f796` darüber), noch nicht gepusht. Ich messe **einmal** auf der Deployment-ID, die nach der Owner-Zeile **K-20-K-21-PUSH** genannt wird — nicht auf dem lokalen Bau.

**Von Redesign angegeben, von mir nicht gemessen** (gehört getrennt gehalten): lokal 57 verglichene Paare mit 3 Änderungen, Knopf 244×56 ES / 199×56 EN mit ±0 gegen `9fcddb4`, Stilkontraste 18,2 / 14,4 / 7,0, und — für V-1 aufschlussreich — die 960er kam auf `9fcddb4` nach dem Scrollen, auf `d55fd22` nicht. Das Kriterium hat auf der Referenz also tatsächlich unterschieden. Es bleibt trotzdem offen, bis ich es auf der Bereitstellung sehe.

---

*Ein Lauf auf der Deployment-ID, nach der Owner-Zeile **K-20-K-21-PUSH**, Bau-Bindung an beiden Enden. Regression mitgelesen, ungewertet: K-19b und die Falzzeilen gegen `9fcddb4`. RV6, 04.12.2026.*

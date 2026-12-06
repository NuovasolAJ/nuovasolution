# RV6 · W1-Abgleich — Maßstab und Vorzustand, festgelegt **vor** dem Bau

**Woher:** Audit, 06.12. Auf meinen Hinweis, dass W1 genau eine prüfbare Erfolgsbedingung hat und ich als Einziger den Vorzustand dafür besitze:

> „JA zum W1-Abgleich: `mob1204b.mjs` gegen den Vorzustand `mobile-1204-3446b18.json` vergleichen lassen, Vorab-Bedingung ‚alle 226 Abschnittszahlen und alle 36 h1 unverändert', vor dem Push fertig. […] Zusätzlich soll Redesign deinen W1-Abgleich vor dem Push lokal gegen seinen Bau laufen lassen (Vorzustand ist derselbe), damit ein falsch gelöschter target-Zweig vor dem Push auffällt, nicht danach; das lokale Ergebnis zählt als Vorprüfung, nicht als Urteil."

**Bauentscheidung desselben Tages (Audit):** F87-Stapel (`c5b6b2a`) und W1 kommen als **getrennte Commits in EINEM Montags-Push** unter der Owner-Zeile **K-22** — also eine Kennung, eine Messung. Zuordnung: F87 besteht oder fällt nur an F87-2/F87-5; schlägt F87-3 oder F87-6 an, melde ich Text bzw. Wert als eigenen Befund mit Ursache W1.

---

## 1 · Warum W1 überhaupt gemessen werden muss

W1 entfernt Zweige, die nie gerendert haben: `live()` in `claims.ts:91` ignoriert sein `view`-Argument seit dem 23.11., `VIEW_DEFAULT` steht auf `"target"` (`view-query.ts:16`), und `resolveSwitches()` hat keinen Zweig (`view.ts:24`). Richtig gemacht ist die gerenderte Seite danach **unverändert** — das ist nicht bloß eine Begleiterscheinung, das ist die ganze Erfolgsbedingung.

**Die stille Fehlerart:** in `view === "public" ? X : Y` ist **Y** der gerenderte Zweig. Wird der falsche gelöscht, sieht das im Diff wie Aufräumen aus, die Seite verliert aber echten Inhalt — und kein Typfehler, kein Test und kein Lighthouse-Lauf schlägt an. Betroffen sind die ~30 pub-Varianten in `capabilities.ts`, `faq.ts`, `platform-map.ts`, `home-1103.ts`, `product-views.tsx`, `flow-story.tsx` und die vier Oberflächen, die auf `view === "public"` prüfen.

Zwei Stellen wirken trotz des toten Tors und werden beim Aufräumen leicht mitgerissen: `HIDDEN_BOTH = ["otherLanguages"]` (`claims.ts:90`) versteckt in **beiden** Ansichten und hält die Plantabelle bei 19 Zeilen statt 20; `channelOn = isIncluded` (`claims.ts:114`) beschränkt ⟦canales⟧ ansichtsunabhängig auf WhatsApp + E-Mail.

---

## 2 · Der Vorzustand — und warum er heute aufgenommen werden musste

`docs/website_review/mobile_1204/mobile-1204-3446b18.json`, gemessen am 04.12. auf **`3446b18` = `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z`**, `pinned: true`.

| | |
|---|---|
| Zeilen | **36** = 18 öffentliche Routen × 2 Breiten (390×844 / 1440×900) |
| Abschnitte | **226**, je Abschnitt die `textContent`-Zeichenzahl, gemessen **im Blick** |
| h1 | **36**, je Zeile Text, Schriftgröße, Zeilenhöhe, Breite, Höhe, Position |
| Fehlerzeilen | 0 |

Dieser Vorzustand **stirbt mit dem Push**. Nach dem Montags-Push ist er nicht mehr herstellbar — deshalb liegt der Abgleich fertig vor dem Bau.

### Die Falle, die der Abgleich ausdrücklich vermeidet

Der Vorzustand enthält die Zeichenzahl **zweimal**: einmal aus dem Inventar (am Seitenanfang gemessen) und einmal aus der Messung im Blick. Beide sind `textContent`, also eigentlich unabhängig von `content-visibility` — und doch weichen **6 der 226** ab:

| Zeile | Abschnitt | Inventar | im Blick | Diff |
|---|---|---|---|---|
| home-es-m390 | `section.flow.fs` | 1842 | 1841 | −1 |
| home-en-m390 | `section.flow.fs` | 1779 | 1778 | −1 |
| rundgang-es-m390 | `section.flow.fs` | 1842 | 1841 | −1 |
| home-es-d1440 | `section.flow.fs` | 1842 | 1841 | −1 |
| home-en-d1440 | `section.flow.fs` | 1779 | 1778 | −1 |
| rundgang-es-d1440 | `section.flow.fs` | 1842 | 1841 | −1 |

Immer derselbe Abschnitt, immer genau −1: deterministisch, kein Rauschen. **Hätte der Abgleich seine neuen Zahlen gegen die Inventarzahlen verglichen, hätte er am Montag sechs falsche Befunde erzeugt.** Er vergleicht deshalb ausschließlich **im Blick gegen im Blick**, prüft das als eigene Klausel V-0 und bricht ab, wenn der Vorzustand die Felder nicht so hergibt.

---

## 3 · Die Klauseln

Audits Bedingung ist **V-4 und V-5**. V-0 bis V-3 und V-6 machen sie überhaupt prüfbar; sie erweitern den Maßstab nicht, sondern verhindern, dass er leer besteht.

| Nr. | Klausel | Gemessen als |
|---|---|---|
| **V-0** | Vergleichsart | im Blick gegen im Blick (`sections[].textChars`); gegen `inventory[].textChars` ist **verboten** → sonst ABBRUCH |
| **V-1** | alle 36 Zeilen vorhanden, keine Fehlerzeile | Zeilenzahl und Fehlerzähler |
| **V-2** | Abschnittsanzahl je Zeile gleich | Abweichung = Befund **mit Mengen-Differenz der `sel`** (was ist neu, was verschwunden) |
| **V-3** | je Index derselbe `sel` | bestätigt die Index-Zuordnung. **`sel` ist in 16 der 36 Zeilen doppelt** — taugt also nicht als Schlüssel, nur zur Bestätigung |
| **V-4** | **226 Zeichenzahlen unverändert** | `textChars` je zugeordnetem Abschnitt (Audits Bedingung) |
| **V-5** | **36 h1 unverändert** | h1-Text zeichengleich (Audits Bedingung) |
| **V-6** | es wurde etwas verglichen | 226 Abschnittspaare **und** 36 h1-Paare. Weniger = **ABBRUCH, nie JA** |

**Was passiert, wenn die Zuordnung bricht:** weicht V-2 ab, werden V-3 und V-4 **nicht** geprüft und als `null` gemeldet, nicht als JA. Eine Zeichenzahl gegen einen anderen Abschnitt zu vergleichen wäre sinnlos; das als Bestehen zu zählen wäre schlimmer.

**Nur gemeldet, nicht gewertet:** h1-Schriftgröße, Breite, Höhe, Position, Dokumenthöhe, Seitentitel. Audits Bedingung nennt sie nicht, also entscheiden sie nichts — sie stehen als Hinweis im Ergebnis. Dieselbe Trennung wie bei F87: der Maßstab stand, bevor ich diese Werte hatte, und ich schärfe ihn nicht nachträglich zu meinen Gunsten.

### Grenze, offen gesagt

Zeichenzahlen sind ein **Netz, kein Beweis**: ein Austausch gleicher Länge rutscht durch, und Attribute deckt der Abgleich nicht ab. Über 226 Abschnitte ist er für „Löschen hat nichts Sichtbares entfernt" belastbar, und ein besserer Vorzustand existiert nicht mehr.

---

## 4 · Die Lücke, die mir beim Bauen aufgefallen ist — und die ich noch schließen konnte

Der Abgleich hätte eine Lücke gehabt, die durch Rechnen nicht zu schließen ist: **eine geänderte `href` ändert keinen einzigen Buchstaben.** W1 räumt aber genau solchen Code auf — `platform-map.ts:120–124 entryHref` entscheidet, wohin 14 Einträge führen, und 10 von 14 fallen laut dem eigenen Kopfkommentar der Datei bewusst auf einen Anker der Startseite zurück. Löscht W1 dort den falschen Zweig, zeigt die Seite denselben Text und führt woanders hin. Der Freitagsstand enthält Linkziele nur für Tap-Ziele unter 44 px, also praktisch keine.

**`3446b18` stand noch**, also habe ich diesen Vorzustand aufgenommen, bevor er verschwindet: `checks/w1hrefref.mjs` → `w1-href-ref-3446b18.json`, alle 18 Routen bei 1440 (href-Werte sind nicht breitenabhängig, und bei 1440 sind auch Links in Containern erfasst, die am Handy `display:none` tragen — sie stehen im DOM). Festgehalten je Link: Zone, Linktext, `href`, aufgelöstes Ziel, `target`, `rel`, `data-`Attribute; dazu Formularziele mit Feldliste und die `data-`gesteuerten Knöpfe (`data-demo-open`, `data-chapter-jump`).

**Status: Aufnahme, keine Klausel.** Der Maßstab stand, bevor ich die Lücke sah, und ich erweitere ihn nicht einseitig nach der Zusage. Die Linkziele melde ich am Montag als **Hinweis mit Vorher/Nachher**. Wenn Audit sie zur Klausel machen will, sagt er das vor dem Bau.

---

## 5 · Zwei Läufe, zwei Bedeutungen

| | Wer | Wann | Aufruf | Gilt als |
|---|---|---|---|---|
| Vorprüfung | **Redesign** | vor dem Push, gegen den eigenen Produktionsbau | `W1BASE=http://127.0.0.1:3179 node w1check.mjs <ref> <out>` | **Vorprüfung, kein Urteil** |
| Urteil | **RV6** | nach dem Push, auf der Kennung | `node w1check.mjs <ref> <out>` | das W1 abschließende Urteil |

Die Sonde erkennt das selbst: bei einer nicht-Vercel-Basis oder fehlendem `/api/build` schreibt sie `modus: "lokale Vorpruefung (kein Urteil)"` in Ausgabe und Ergebnisdatei und sagt es am Ende noch einmal. So kann ein lokaler Lauf nicht versehentlich als Urteil in die Akte wandern.

`<ref>` ist in beiden Fällen dieselbe Datei: `docs/website_review/mobile_1204/mobile-1204-3446b18.json`.

---

## 6 · Kontrolllauf: der Abgleich meldet auf unverändertem Bau nichts

Eine Vergleichssonde, die auf identischem Bau Unterschiede meldet, wäre wertlos — und zwar gefährlich wertlos, weil sie Montag Befunde erfindet, die Redesign nicht verursacht hat. Der Alias stand am 06.12. noch auf **genau der Kennung des Vorzustands** (`3446b18` / `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z`), also war das Kontrollexperiment möglich: derselbe Bau gegen seinen eigenen Vorzustand.

Teil-Vorlauf über `home` bei 390 vorab: 24 von 24 Abschnittspaaren verglichen, **0 Unterschiede**, V-3/V-4/V-5 je JA — darin `section.flow.fs` bei idx 2, das gegen das Inventar 1842 gegen 1841 gemeldet hätte und gegen im-Blick 1841 gegen 1841 ergibt. Die V-0-Sperre greift also nachweislich.

### 6.1 Zahlen des vollständigen Laufs

`checks/w1-kontrolllauf-3446b18.json`, Rohausgabe `checks/w1-kontrolllauf-roh.log`:

| Klausel | Ergebnis |
|---|---|
| V-1 alle 36 Zeilen ohne Fehler | **JA** — 36 gelaufen, 0 mit Fehler |
| V-2 Abschnittsanzahl je Zeile | **JA** in allen 36 Zeilen |
| V-3 je Index derselbe `sel` | **JA** in allen 36 Zeilen |
| V-4 Zeichenzahlen | **JA** — 0 Abweichungen |
| V-5 h1-Text | **JA** in allen 36 Zeilen |
| V-6 es wurde etwas verglichen | **JA** — **226 von 226** Abschnittspaaren, **36 von 36** h1-Paaren |
| Build-Bindung | `3446b18` / `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z` vor **und** nach dem Lauf — gebunden |
| Befunde | **0** |
| Hinweise (h1-Größe, Position, Höhe) | **0** — auch die nicht gewerteten Werte sind unverändert |

**GESAMTURTEIL des Kontrolllaufs: JA.** Der Abgleich meldet auf unverändertem Bau nichts und hat nachweislich alles verglichen, was Audits Bedingung nennt. Damit ist er am Montag aussagekräftig: ein Befund ist dann ein Befund und kein Artefakt.

---

## 7 · Die Linkziel-Aufnahme, und was sie schon jetzt zeigt

`w1-href-ref-3446b18.json` (Sonde `checks/w1hrefref.mjs`): 18 Routen, **875 Linkziele**, 0 Fehler, Build vor und nach der Aufnahme `3446b18` — gebunden.

**Die Risikostelle konkret.** In den vier Zonen von `/es/platform` (`answer`, `manage`, `team`, `attract`) stehen **17 Links: 10 auf einen Anker der Startseite, 7 auf eine der vier eigenen Fähigkeitsseiten.** Die vollständige Zuordnung liegt in der Datei; die zehn Anker sind `/es#demo` (2×), `/es#functions` (6×), `/es#report`, `/es#model-3d`, die sieben Seitenlinks führen auf `ai-sales-agent` (3×), `crm`, `lead-intelligence`, `daily-assistant` (2×). Genau diese Verteilung entsteht aus `entryHref`, und genau sie kann W1 verschieben, ohne einen Buchstaben zu ändern.

### 7.1 Korrektur an meinem eigenen Befund vom 04.12.

Beim Lesen der Aufnahme musste ich einen Punkt meines Freitagsberichts (`0355f9c`) zurücknehmen. Dort hatte ich `/es/rundgang` als „stört" eingeordnet mit der Begründung **duplicate content**. Gemessen gilt:

- Der Inhalt ist tatsächlich die Startseite: gleicher Titel, 67 Links, gleiche Zonenverteilung, und von 67 Linkpositionen weichen nur **6** ab — die Sprach- und Schriftumschalter, und die weichen **richtig** ab, weil sie den aktuellen Pfad erhalten (`/en/rundgang`, `?display=inter` auf dem rundgang-Pfad).
- **Aber `/es/rundgang` trägt ein `canonical` auf `https://…/es`.** Die Seite entdupliziert sich also selbst, und das ist eine Entscheidung im Code, kein Zufall. Meine Einordnung „duplicate content" war damit **zu stark** und ist zurückgezogen.
- Was bleibt: eine öffentlich erreichbare Route liefert Startseiteninhalt unter einem Namen, der einen Rundgang verspricht. Das ist ein Punkt für die V-1-Liste, aber kein Suchmaschinenproblem.
- Nicht belegbar aus diesem Stand: beide Routen melden `robots: noindex, nofollow` — das ist eine Eigenschaft der geschützten Vorschau und sagt **nichts** über die Produktion. Daraus leite ich nichts ab.

---

*Nachtrag zu §4: die Aufnahme ist erfolgt und gebunden; Status bleibt Aufnahme, keine Klausel.*

---

*RV6 (`nuovasolution-f7`), 06.12.2026. Maßstab und Vorzustand fest vor dem Bau. Kein Anwendungscode berührt, kein Push, kein Prod.*

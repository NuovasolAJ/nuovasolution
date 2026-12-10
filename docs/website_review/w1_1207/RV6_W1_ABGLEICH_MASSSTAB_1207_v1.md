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

~~**Status: Aufnahme, keine Klausel.**~~ → **Audit hat sie am 06.12. zur Klausel V-7 gemacht, vor dem Bau.** Siehe §8. Die Aufnahme ist damit Vergleichsstand einer Klausel, nicht mehr nur ein Hinweis.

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

## 8 · Klausel V-7: alle Linkziele unverändert (von Audit gesetzt, 06.12., vor dem Bau)

> „JA, Linkziele werden Klausel (V-7): alle 875 Linkziele auf den 18 Routen unverändert gegen `w1-href-ref-3446b18.json`; eine Verschiebung ist ein Befund, kein Hinweis. Einzige Ausnahme: Redesign nennt VOR dem Push in seinem Bündel jede beabsichtigte href-Änderung mit Route, altem und neuem Ziel und Grund; nur diese gelten als erklärt und werden von dir als ‚erklärt, geprüft' berichtet, alles andere als Befund. Ohne Vorab-Liste = keine Ausnahme."

Sonde: `checks/w1hrefcheck.mjs`. Geprüft bei **1440** — `href`-Werte sind nicht breitenabhängig, und bei 1440 sind auch Links in Containern erfasst, die am Handy `display:none` tragen; sie stehen im DOM. Das ist die vollständigere Breite, keine Einschränkung.

| Nr. | Klausel | Gemessen als |
|---|---|---|
| **V-7a** | je Route dieselbe Linkanzahl | Abweichung = Befund mit Mengen-Differenz (Zone + href). V-7b/V-7c werden dann **nicht** geprüft und als `null` gemeldet |
| **V-7b** | je Index dieselbe Zone und derselbe Linktext | bestätigt die Zuordnung. **Der Text ist der Schlüssel, weil er sich bei einem Fehlgriff gerade nicht ändert** — die `href` ist der Wert |
| **V-7c** | **dieselbe `href` und dasselbe aufgelöste Ziel** | Audits Bedingung. Abweichung = Befund, außer sie steht in der Vorab-Liste |
| **V-7d** | Formularziele und `data-`gesteuerte Knöpfe unverändert | `action`, `method`, Feldliste; `data-demo-open`, `data-chapter-jump` |
| **V-7e** | es wurde etwas verglichen | **875 Linkpaare auf 18 Routen**. Weniger = ABBRUCH, nie JA |

**Die Ausnahme, wie sie im Code steht.** Redesigns Vorab-Liste ist eine JSON-Datei, die als drittes Argument übergeben wird; `route`, `from` und `to` sind Pflicht, `text` und `zone` schärfen die Zuordnung, wenn eine Route denselben Linktext mehrfach trägt. Ein Treffer wird als „erklärt, geprüft" mit Grund berichtet und ist kein Befund. **Ohne Datei läuft die Sonde mit leerer Liste weiter** und meldet jede Abweichung als Befund — „keine Vorab-Liste" ist ein gültiger Zustand, nämlich „nichts erklärt", und kein Grund, den Lauf zu verweigern. Ein angekündigter Eintrag, der nicht eingetreten ist, wird getrennt als „angekündigt, nicht eingetreten" gemeldet; das ist kein Befund, gehört aber in die Akte.

### 8.1 Drei Trockenläufe: die Klausel unterscheidet, und die Ausnahme ist nicht missbrauchbar

| Lauf | Aufbau | Erwartet | Gemessen |
|---|---|---|---|
| **Kontrolle** | echter Vorzustand gegen den unveränderten Bau, keine Vorab-Liste | JA, keine Fehlalarme | **JA** — 875 von 875 Linkpaaren auf 18 von 18 Routen, **0 Befunde**, Build gebunden (`checks/w1-href-kontrolllauf-3446b18.json`) |
| **A** | ein Ziel im Vorzustand verbogen (`answer` / „Formularios web" von `/es#demo` auf `/es/platform/voice`), keine Vorab-Liste | NEIN mit genau 1 Befund | **NEIN** — 1 Befund, benannt mit Route, Zone, Linktext und `/es/platform/voice → /es#demo`; 59 von 59 verglichen, V-7e bleibt JA |
| **B** | derselbe Aufbau, **mit** passender Vorab-Liste | JA, 1 „erklärt, geprüft" | **JA** — 0 Befunde, 1 erklärt, Grund mitgeschrieben |
| **C** | derselbe Aufbau, Vorab-Liste kündigt ein **anderes** Ziel an | weiter NEIN — die Ausnahme darf nicht waschen | **NEIN** — Befund bleibt stehen, zusätzlich „angekündigt, nicht eingetreten" getrennt gemeldet |

Lauf C ist der wichtigste: er belegt, dass die Ausnahme nur den **genau angekündigten** Weg freigibt. Eine Liste, die irgendetwas nennt, entschuldigt nichts. Ohne diesen Lauf wäre „nur diese gelten als erklärt" eine Behauptung über meinen Code gewesen statt eine geprüfte Eigenschaft.

### 8.2 Redesigns Vorab-Liste geprüft, und eine Leseregel für den Montagsbericht

**Vorab geprüft, 06.12. abends.** Redesigns Liste liegt seit `54e5785` im Repo: `docs/website_redesign/evidence/w1_1206/v7-erklaerliste-w1.json`, Feld `changes`, 15 Einträge. Ich habe sie gegen den gebundenen Vorzustand `w1-href-ref-3446b18.json` geprüft, **bevor** gemessen wird:

- **Form:** alle 15 Einträge tragen `route`, `from`, `to` als nicht-leere Zeichenketten und einen Grund — meine Sonde nimmt die Liste also an, ohne Abbruch.
- **Herkunft:** **15 von 15** Einträgen sind im Vorzustand mit genau dieser `route`, `href`, `zone` und diesem Linktext wiederzufinden. Die `from`-Werte sind also tatsächlich abgeschrieben und nicht aus dem Gedächtnis — das war meine Sorge, sie ist erledigt.
- Der Eintrag `/es/signup` „Ir al contenido" hat `from` = `to` = `#main`. Das ist **richtig so**: V-7c vergleicht `href` **und** das aufgelöste Ziel; die Abweichung entsteht am aufgelösten Ziel (`/es/signup#main` → `/es/contact#main`), und die Ausnahme greift über die unveränderte `href`. Der Eintrag wird verbraucht, nicht als „nicht eingetreten" gemeldet.

**Die Leseregel, und warum sie vor der Messung hier stehen muss.** `/es/signup` trägt im Vorzustand **39** Links, `/es/contact` **40**. Liefert die Route nach F81 die Kontaktseite, weicht die Linkanzahl ab — und dann greift meine eigene Gestaltung von **V-7a**: bei abweichender Anzahl sind V-7b und V-7c für diese Route **„nicht geprüft"**, weil ein Vergleich je Index nach verschobenen Indizes nichts aussagt. Folge: die drei angekündigten `/es/signup`-Einträge können gar nicht verbraucht werden und erscheinen in der Ausgabe als **„angekündigt, nicht eingetreten"**.

Das ist die Torwirkung von V-7a, **keine falsche Ankündigung durch Redesign.** Mein Montagsbericht muss das so schreiben, und nicht anders:

> `/es/signup`: V-7a **NEIN** (39 → 40 Links), Ursache **F81**, in E-7 der Erwartungsliste vorhergesagt. V-7b/V-7c für diese Route nicht beurteilt. Die drei angekündigten Einträge bleiben deshalb unverbraucht — das ist die Torwirkung von V-7a, nicht eine Ankündigung, die nicht eingetreten ist.

Dasselbe gilt für `/es/login` (38 → 37, V-7a, Ursache F81) — Redesign führt beide selbst unter `countChangesNotCoveredByList` und nennt sie ausdrücklich **Hinweise, keine Ausnahmen**. Das ist richtig: eine Anzahl-Änderung kann die Liste nicht erklären, und sie bleibt als F81-Befund gegen `3446b18` stehen, nicht als W1. **Für die Trennung der beiden Berichte heißt das: diese Befunde gehören in den F81-Teil, nicht in das W1-Urteil.**

Das Feld `localOnlyDeviations` (fehlender `tel:`-Link ohne `NUOVA_E14_PHONE`) ist ebenfalls kein Ausnahmeantrag; es deckt sich mit meinen Null-Vorhersagen N-1 bis N-3: **auf der Kennung muss dieses Delta 0 sein, sonst ist es ein Befund.**

---

## 9 · Was am Montag unter K-22 passiert

Ein Push, eine Kennung, zwei getrennte Berichte:

1. **F87** — acht Klauseln, `f87_1207/checks/f87check.mjs`, Maßstab `f87_1207/RV6_F87_MASSSTAB_1207_v1.md`. F87 besteht oder fällt **nur** an F87-2/F87-5.
2. **W1** — V-0…V-6 (`w1check.mjs`) und V-7 (`w1hrefcheck.mjs`). Schlägt F87-3 oder F87-6 an, melde ich Text bzw. Wert als eigenen Befund **mit Ursache W1**, nicht als „F87 nicht bestanden".

Vor dem Push: Quellenlesung und, falls Redesign sie liefert, seine Vorab-Liste. Das Urteil ist in allen Fällen der Lauf auf der Deployment-Kennung nach dem Push.

---

*Nachtrag zu §4: die Aufnahme ist erfolgt, gebunden, und seit Audits Zusage vom 06.12. der Vergleichsstand der Klausel V-7.*

---

*RV6 (`nuovasolution-f7`), 06.12.2026. Maßstab und Vorzustand fest vor dem Bau. Kein Anwendungscode berührt, kein Push, kein Prod.*

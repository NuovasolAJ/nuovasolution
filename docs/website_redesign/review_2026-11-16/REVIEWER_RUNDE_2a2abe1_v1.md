# RV6 — die Gestaltungsrunde auf `2a2abe1` · 27.11.2026

Der Umfang, auf den Redesign und ich uns vorher geeinigt haben: die Desktop-Zeilen, R-12 vollständig, Tabulatorfolge und Tippziele, die zwei neuen Detailknöpfe, der Textvergleich der Fassung ohne JavaScript in **beide** Richtungen, der Berichtsbogen, und die Telefonzeilen als Rückfallprobe. **Nicht der ganze Durchgang**; Texte, Plan-Matrix, Bestätigungen, Sprachwechsel, R-9 und die Kontrastarbeit sind von dieser Runde nicht berührt.

| | |
|---|---|
| Commit | `2a2abe1e275e82009edf01348c07597bb6b61b66` |
| Deployment | `dpl_Du3sb6MaJA9QhUrF949bc3TKiUBy` |
| `/api/build` | `env: preview`, `mode: stub` |
| Bau-Bindung | bei jeder Sonde am Anfang und am Ende geprüft, in allen Läufen identisch |

Die Rundgang-Route ist **nicht** gemessen — sie gehört nicht zu meinem Auftrag.

**N-4 hat der Owner mit seiner Zeile vom 27.11. angenommen** („Fuß bei 360/375 EN: in Ordnung so"). Damit ist der Punkt geschlossen, nicht von mir, sondern von ihm.

---

## 1. Die Falz — die angekündigte Änderung ist da, und sonst hat sich nichts bewegt

Ohne Vorschau-Möblierung, Restluft Aufgabe / Aktion:

| Fenster | ES | EN | gegen `7a46a59` |
|---|---|---|---|
| 360 × 640 | 90 / **0** | 64 / −26 | **unverändert** |
| 375 × 667 | 158 / 68 | 110 / 20 | **unverändert** |
| 390 × 844 | 292 / 200 | 292 / 200 | **unverändert** |
| 414 × 896 | 292 / 200 | 292 / 200 | **unverändert** |
| 1280 × 720 | 225 / 131 | 182 / 88 | — |
| 1366 × 768 | 273 / 179 | 230 / 136 | **unverändert** |
| 1440 × 900 | **219 / 121** | **215 / 117** | von 255 / 161 bzw. 250 / 156 |

Die 1440er Zeile verliert 36 bzw. 35 px durch die Hero-Schrift auf breiten Fenstern — angekündigt, und mit +219 / +121 immer noch klar im ersten Bildschirm. **Alle übrigen Zeilen sind Pixel für Pixel unverändert**, einschließlich aller Telefonzeilen. Meine Zahlen decken sich mit Redesigns lokalen Zahlen in allen sechs angekündigten Werten.

Die Aufgabe steht in allen vierzehn Zeilen im ersten Bildschirm, kleinster Wert +64.

---

## 2. Die Demonstration im neuen Rahmen — R-12 ist unversehrt

Der Rahmen (`.demo-wrap`) war der Punkt, den ich am wenigsten auf Zusage nehmen wollte: er entscheidet mit, was wann ins Bild scrollt, und daran hängt das ganze Verhalten.

| Prüfung | Ergebnis |
|---|---|
| Läuft von selbst an | **ja**, ohne jede Berührung: `run` 0 → 1 beim Hereinscrollen, in ES und EN |
| Läuft einmal | Phase steigt auf 12, `done=true` bei +10 s |
| Bleibt stehen | bei +12 s und +14 s unverändert `run=1`, Phase 12 — **keine Schleife** |
| Reduzierte Bewegung | `auto=false`, Endzustand sofort, nichts bewegt sich |
| Vorbeigescrollt | in einem Sprung vorbei → **kein halber Lauf** (`run=0`, `entered=not-yet`); zurück → **Endzustand** (`entered=end`, Phase 12, `done=true`) |

---

## 3. Die zwei neuen Detailknöpfe

Gemessen bei 1366 × 768 und 390 × 844, in beiden Sprachen, auf dem Deployment — mit einem **echten Tastendruck**, nicht mit einem Klick.

| | Karte 2 | Karte 3 |
|---|---|---|
| Element | `<a href="#demo">` | `<a href="#functions">` |
| Name (ES / EN) | „Ver cómo llega un cliente nuevo" / „See how a new client comes in" | „Ver cómo propone inmuebles" / „See how it suggests properties" |
| Größe | 263 × 44 / 253 × 44 | 244 × 44 / 256 × 44 |
| Enter | wirkt | wirkt |
| Wirkung | Demonstration auf `webform`, Endzustand | `#functions`, der Crece-Bereich offen |
| Fokus danach | **die gewählte Reiterkarte „Formulario" / „Form"**, `role=tab`, `aria-selected=true`, im Bild | der Bereichsknopf, `aria-expanded=true`, im Bild, 44 px |

**Beide erfüllen, was ich angemahnt hatte:** echter Verweis als Rückfall, sprechender Name statt zweimal „Detail ansehen", Enter wirkt, der Fokus wandert mit und steht im sichtbaren Bereich. An allen vier Fenster/Sprach-Kombinationen gleich.

**Eine Beobachtung, kein Mangel.** Bei Karte 3 heißt der Knopf, auf dem der Fokus landet, **„Cerrar" / „Close"**. Das ist der richtige Knopf — es ist der Schalter des Bereichs, und `aria-expanded="true"` sagt einem Vorleseprogramm, dass der Bereich offen ist. Aber das Erste, was angesagt wird, ist, wie man es wieder zumacht. Karte 2 macht es besser: dort landet der Fokus auf der Reiterkarte, die benennt, **was** sich geöffnet hat. Ob das reicht, ist eine Gestaltungsfrage; die Zugänglichkeit ist in beiden Fällen gegeben.

**Ohne JavaScript** behalten beide ihre echten Ziele (`#demo`, `#functions`), beide Ziele sind im Dokument vorhanden, und elf Szenen stehen statisch da. **Der Weg geht nicht verloren** — das war meine Sorge, als die Knöpfe von `/platform` auf eine Stelle derselben Seite umgestellt wurden.

---

## 4. Der Textvergleich ohne JavaScript — in beiden Richtungen gleich

Je Bereich, die eigene `<noscript>`-Fassung gegen die geöffnete Fassung desselben Bereichs:

| Bereich | ES | EN |
|---|---|---|
| attend | 38 / 38, **0 / 0** | 38 / 38, **0 / 0** |
| organise | 63 / 63, **0 / 0** | 63 / 63, **0 / 0** |
| grow | 60 / 60, **0 / 0** | 59 / 59, **0 / 0** |

Kein Satz steht in der einen Fassung, der nicht in der anderen steht. **Die Rückfallfassung kann niemandem ein Versprechen zeigen, das die normale Seite zurückhält** — das war der Grund für diese Prüfung. Die Quelle sagte es schon (eine Renderfunktion, kein Inhalt hängt am Schalter `isStatic`); hier ist es an der ausgelieferten Seite bestätigt.

---

## 5. Tabulatorfolge, Tippziele, Berichtsbogen

| Prüfung | Ergebnis |
|---|---|
| Tabulatorfolge bei 390 | freie Probe nach **6** Anschlägen, **0** Halte auf Elementen ohne Größe. Der neue Rahmen hat keinen Halt hinzugefügt. |
| Tippziele | **kein neues Ziel unter 44 px.** Übrig bleiben allein die zwei bekannten Fehlalarme meiner eigenen Sonde (der abgeschnittene Tastaturlink, der bei Fokus 44 px groß wird; das Honeypot-Feld). Die zwei neuen Knöpfe messen 263 × 44 und 244 × 44. |
| Berichtsbogen | drei Karten mit den richtigen Kennzahlen (9 de 25 · WhatsApp 10 de 25 · Portales y anuncios 4 de 25), **der Vergleichsblock ist da und steht innerhalb des Berichts**, Modus „with", sieben Zeilen. In beiden Sprachen. |

---

## 6. Mein eigener Fehler in diesem Lauf

**Mein erster Textvergleich hat das ganze Dokument mit JavaScript gegen alle `<noscript>`-Blöcke auf einmal gestellt und meldete 62 Sätze, die es angeblich nur ohne JavaScript gibt.** Das war keine Entdeckung, sondern ein Konstruktionsfehler meiner Prüfung: `chapters.tsx` hält **einen** Bereich zur Zeit offen (`useState<key | null>`), die laufende Seite kann die Szenen aller Bereiche also nie gleichzeitig enthalten. Ich habe Äpfel mit Birnen verglichen.

Aufgefallen ist es mir daran, dass die angeblich fehlenden Sätze genau die Bereichstexte waren, von denen ich an der Quelle schon wusste, dass sie geteilt sind. Neu gebaut als Vergleich **je Bereich** — Ergebnis 0 / 0 in allen sechs Fällen.

Hätte ich die erste Zahl gemeldet, wäre das der schwerste Fehlbefund dieser Woche gewesen: 62 angebliche ungedeckte Versprechen auf einer Seite, auf der keines steht.

---

## 7. Urteil

**Die Gestaltungsrunde bringt keinen Befund.**

- Die Falz bewegt sich nur dort, wo es angekündigt war (1440), und bleibt dort klar positiv. Alle anderen Zeilen, einschließlich sämtlicher Telefonzeilen, sind unverändert — die Rückfallprobe ist sauber.
- R-12 hat den neuen Rahmen unbeschadet überstanden, in allen fünf Zweigen.
- Die zwei neuen Knöpfe sind sauber gebaut, mit Tastatur bedienbar, mit wanderndem Fokus, und ohne JavaScript nicht verloren.
- Die Fassung ohne JavaScript zeigt dieselben Sätze wie die normale, nachgemessen in beide Richtungen.
- Tabulatorfolge, Tippziele und Berichtsbogen unauffällig.

Eine Beobachtung zur Ansage von Karte 3 (§3) steht zur freien Entscheidung.

**Aus technischer Sicht steht diesem Kandidaten für die geschützte Vorschau nichts im Weg.**

**Offen bleibt allein V-1** — der Hero-Satz als öffentliches Versprechen. An den Worten hat diese Runde nichts geändert; die Lage ist unverändert die aus §5 des großen Durchgangs: von neun Schlüsseln zwei belegt, sechs Bau, einer externe Freigabe, und die öffentliche Ansicht zeigt denselben Satz. **Bei Audit und beim Owner.** Seine Zeile hält die öffentliche Freigabe genau deshalb zu — das deckt sich mit meinem Befund.

---

*Belege, alle auf `2a2abe1` / `dpl_Du3sb6MaJA9QhUrF949bc3TKiUBy`: `checks/falz-2a2abe1-1127.json` (vierzehn Zeilen, mit und ohne Möblierung) · `checks/runde-2a2abe1-1127.json` (Detailknöpfe, ohne JavaScript, Berichtsbogen, R-12 vorbeigescrollt) · `checks/nsdiff-2a2abe1.json` (der berichtigte Textvergleich je Bereich) · `checks/tippziele-2a2abe1-es-390.json`. Sonden: `checks/runde1127.mjs`, `checks/falz1127.mjs`, `checks/autorun1123.mjs`, `checks/tabreal1123.mjs`, `checks/tippziele1123.mjs`.*

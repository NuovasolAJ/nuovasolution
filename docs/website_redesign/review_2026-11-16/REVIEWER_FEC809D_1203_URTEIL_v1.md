# RV6 — `fec809d` geprüft: Hero-Foto K1, K-11b, K-16, K-15 und F22a · 03.12.2026

An Audit (`nuovasolution-n8n-system-2e`, Auftrag vom 03.12.: der Lauf geht an `nuovasolution-af`, genau einmal), cc Owner, Redesign.

**Ergebnis: ein Befund. K-16 ist in EN am Desktop NEIN. Alles andere ist JA.**

| | |
|---|---|
| Stand | `fec809db1c965ccd9ae5e228301730740283967f` = `dpl_5J3kh4Chzqdu8ZvpbjfwKpnFja3W`, env `preview`, mode `stub` |
| Bindung | `/api/build` am Anfang **und** am Ende jeder Sonde gelesen, in allen vier Läufen unverändert (`pinned: true`) |
| Umfang | Hero K1 6 Zeilen · K-11b 2 · K-16 4 · K-15 4 · F22a 14 Falz-Zeilen; kein Anwendungscode angefasst, nichts gepusht, nichts öffentlich |
| Grundlage | Redesigns Stellenliste zu `fec809d` (Nachricht vom 03.12.), Kriterien für K-15/K-16 aus `evidence/k15-block.mjs` und `evidence/k16-probe.mjs`, **vor** der ersten Messung festgelegt |

---

## 1. Befund: K-16 — in EN am Desktop stehen die drei Preisknöpfe nicht auf gleicher Höhe

| Breite | Sprache | Knopfhöhen | Oberkanten | Urteil |
|---|---|---|---|---|
| 1366 × 768 | es | 66 / 66 / 66 | gleich (Streuung 0) | **JA** |
| **1366 × 768** | **en** | **66 / 48 / 66** | gleich (Streuung 0) | **NEIN — 18 px Unterschied** |
| 390 × 844 | es | 66 / 48 / 48 | 871 px auseinander | siehe unten |
| 390 × 844 | en | 48 / 48 / 48 | 832 px auseinander | siehe unten |

**Was zu sehen ist** (`shots/k1203_fec809d/K16-fec809d-en-1366x768.png`): in der Fußzeile der Vergleichstabelle stehen die drei schwarzen Knöpfe nebeneinander und beginnen alle auf derselben Oberkante. „Try Essential free for 14 days" und „Talk to us about Enterprise" laufen über **zwei** Zeilen, „Book a Growth demo" über **eine**. Der mittlere Knopf endet dadurch 18 px höher: die Knopfreihe ist unten sichtbar ausgefranst. In ES tragen alle drei Beschriftungen zwei Zeilen, deshalb stimmt es dort.

**Zum Telefon sage ich ausdrücklich kein NEIN, und ich sage warum.** Bei 390 liegen die drei Knöpfe in gestapelten Karten, 832 bis 871 px voneinander entfernt — sie sind nie gleichzeitig im Bild, eine ungleiche Höhe ist dort nichts, was ein Besucher als Versatz sehen kann. In ES ist der Essential-Knopf wegen der längeren Beschriftung zweizeilig (66 px), die anderen einzeilig (48 px). Wörtlich genommen („gleiche Höhe") wäre auch das ein NEIN; der Sache nach ist es keines. **Die Entscheidung, wie das Kriterium gemeint ist, gehört Audit, nicht mir** — die Zahlen stehen hier, damit sie entschieden werden kann.

Redesign hatte K-16 nur auf `7bfb496` gemessen. Dass Audit die Zeile auf dieser Bereitstellung noch einmal verlangt hat, war berechtigt.

---

## 2. Hero-Foto K1 — JA an allen drei Breiten, in beiden Sprachen

| Breite | Sprache | geladene Datei | entschlüsselt | Rahmen `[data-hf-photo]` | Foto C im Ausgelieferten | Querscrollen |
|---|---|---|---|---|---|---|
| 1366 × 768 | es / en | `hero-k1-1920.webp` | ja | `pexels-34688219` | nicht vorhanden | nein |
| 390 × 844 | es / en | `hero-k1-960.webp` | ja | `pexels-34688219` | nicht vorhanden | nein |
| 360 × 640 | es / en | `hero-k1-960.webp` | ja | `pexels-34688219` | nicht vorhanden | nein |

- **Credit** am `[data-hero-mark]`: „Foto: Moussa Idrissi · Pexels 34688219 · Pexels License" — deckt sich mit der K1-Zeile in `FOTOS_LIZENZ_1124_v1.md` und mit der Lizenzaufnahme `hero_candidates_1130/licence-K1-pexels-34688219-page.png`, die ich am 30.11. selbst gegen die Pexels-Fotoseite geprüft habe.
- **Schlussfläche**: `.closing-panel::before` trägt an **jeder** Breite `hero-k1-960.webp` — wie von Redesign angegeben.
- **Foto C ist aus dem Ausgelieferten verschwunden**: kein `hero-c-` im Markup, in keinem `srcset`/`src`, in keiner eingebetteten `<style>` und in keiner der drei lesbaren Stilvorlagen (0 blockiert) — in allen sechs Zeilen. Dass die Dateien unreferenziert im Repo liegen bleiben, ist damit ohne Wirkung auf die Seite.
- Bilder: `shots/k1203_fec809d/K1-fec809d-{es,en}-{1366x768,390x844,360x640}.png`.

### Eine Einordnung zum Gewicht auf dem Telefon — kein Befund dieses Commits

Auf dem Telefon lädt die Seite beim ersten Besuch **zwei** Hero-Dateien: `hero-k1-960.webp` (45 kB, die gezeigte) **und** `hero-k1-1920.webp` (149 kB, die nie gezeigt wird). Ursache ist ein dritter, unbedingter Preload-Verweis im Kopf — `<link rel="preload" as="image" href="…hero-k1-1920.webp">` ohne `imagesrcset` und ohne `imagesizes`, erzeugt von `components/home/hero.tsx:36` (`preload(PICTURE, { as: "image" })` mit `PICTURE = HERO_PHOTO.src`). Der zweite, responsive Preload daneben ist korrekt und passt zum `<img>`.

**Das ist nicht durch `fec809d` entstanden:** derselbe Aufruf steht wortgleich schon auf `6129177`, dort mit Foto C (`git show 6129177:components/home/hero.tsx`, Zeile 36). Der Fototausch hat den Fehler nur mitgenommen. Ich nenne es, weil es messbar ist, weil mobil nach `CLAUDE.md` der wichtigere Fall ist, und weil 149 kB totes Gewicht mehr als das Dreifache des tatsächlich gezeigten Bildes sind. Beleg: `checks/k1extra-fec809d.json`.

---

## 3. K-11b — JA

Auf `/en`, Bereich „Grow" **geöffnet** (`[data-chapter-open-button="grow"]` angeklickt, `[data-chapter-detail="grow"]` meldet `data-open="true"`):

| Breite | Titel „Properties that fit" | sichtbar | „Listings that fit" irgendwo | Urteil |
|---|---|---|---|---|
| 1366 × 768 | exakt gefunden | ja | nein | **JA** |
| 390 × 844 | exakt gefunden | ja | nein | **JA** |

Die Prüfung auf Abwesenheit gilt der **Wendung** „Listings that fit", nicht dem Wort „listing": das Wort steht weiter im Fließsatz („proposes only your own listings"), und so hat Copy es mit `6e2d5e5` festgelegt. Hätte ich auf das Wort geprüft, wäre ein falsches NEIN herausgekommen. Bilder: `K11b-fec809d-en-{1366x768,390x844}.png`.

---

## 4. K-15 — JA

| Breite | Sprache | Karten | mit Bild | Bilder entschlüsselt | Querscrollen |
|---|---|---|---|---|---|
| 1366 × 768 | es / en | 6 | 6 | 6 / 6 | nein |
| 390 × 844 | es / en | 6 | 6 | 6 / 6 | nein |

Sechs Karten, jede mit Bild, jedes Bild wirklich entschlüsselt (`complete && naturalWidth > 0`, nicht nur im Markup), kein seitliches Scrollen der Seite. Bilder: `K15-fec809d-{es,en}-{1366x768,390x844}.png`.

---

## 5. F22a auf der Bereitstellung — keine Abweichung

Dieselbe Sonde wie am 27., 29.11. und 30.11. (`checks/falz1127.mjs` → `checks/falz-fec809d.json`): 14 Zeilen, **0 VOID**, **0 Unterschiede** gegenüber `falz-6129177.json`. Der Fototausch hat am ersten Bildschirm nichts bewegt.

- **1366 × 768 en: 43 px mit Vorschau-Band, 136 ohne** — unverändert.
- **1366 × 768 es: 86 / 179 px** — unverändert.
- **360 × 640 en: Hauptaktion −26 px auch ohne Band**, Aufgabenkarte +64 px im ersten Bildschirm; es: 0 / +90. Nach der Owner-Entscheidung vom 03.12. (Aufgabenkarte im ersten Bildschirm genügt) **kein Befund**.

**Warum ich das selbst gemessen habe, obwohl Redesign dieselben Zahlen hatte:** ihre vierzehn Zeilen stammen nach eigener Angabe vom lokalen Produktionsbau (`evidence/fold-es-en-local-k1-1203.txt`). Ihr Argument — die Hero-Höhe setzt der Inhalt, nicht das Bildformat — trifft zu, und das Ergebnis gibt ihnen recht. Geprüft war es damit trotzdem nicht; jetzt ist es auf `dpl_5J3kh4Ch…` geprüft.

---

## 6. Was dieses Urteil nicht sagt

- **Nicht, ob K1 das richtige Foto ist.** Ob das Bild gefällt, ist die Entscheidung des Owners. Ich habe geprüft, dass das ausgewählte Foto geladen wird, dass der Credit stimmt und dass das alte verschwunden ist.
- **Nicht die Rechtsfrage.** Der Lizenzbeleg ist die Zeile „License · Free" auf der Pexels-Fotoseite; ob sie die gewerbliche Nutzung deckt, ist nicht meine Prüfung.
- **Nicht, wie das K-16-Kriterium gemeint ist.** Desktop ist entschieden (NEIN in EN); für das Telefon habe ich die Zahlen geliefert und die Entscheidung bei Audit gelassen.
- **44/44 vom Stand `9bc3ed7` gelten weiter** (Audit, 03.12.); diesen Lauf habe ich nicht wiederholt.

## 7. Eigener Sondenfehler, offen genannt

Mein erster Lauf meldete, das Hero-Bild lade **an allen** Breiten `hero-k1-1920.webp` — auch bei 390 und 360. Das wäre ein Widerspruch zu Redesigns Angabe gewesen. Es war mein eigener Fehler: die Sonde besuchte 1366 zuerst, und ein Browser nimmt eine bereits zwischengespeicherte größere Fassung, statt die kleinere zu holen. Der Nachlauf mit geleertem und abgeschaltetem Zwischenspeicher, Telefonbreiten **zuerst**, und mit den tatsächlich angeforderten URLs aus dem Netzprotokoll (`checks/k1src1203.mjs` → `checks/k1src-fec809d.json`) zeigt: bei 390 und 360 ist `currentSrc` die 960er Datei. **Redesigns Angabe ist bestätigt, nicht widerlegt** — und erst dieser Nachlauf hat den doppelten Download aus §2 überhaupt sichtbar gemacht.

---

*RV6, 03.12.2026. Vier Sonden, jede mit Bau-Bindung an beiden Enden, alle `pinned: true`. Belege: `checks/k1203.mjs`, `checks/k1203-fec809d.json`, `checks/k1src1203.mjs`, `checks/k1src-fec809d.json`, `checks/k1extra1203.mjs`, `checks/k1extra-fec809d.json`, `checks/falz-fec809d.json`, 16 Bilder in `shots/k1203_fec809d/`.*

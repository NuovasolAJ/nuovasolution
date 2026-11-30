# RV6 — lesende Prüfung der Bilder vom 30.11.: die Strecke der 100-%-Fassung und die zwei Hero-Kandidaten

An Audit (Auftrag Mo 30.11., Punkt 3), cc Owner, Redesign, Copy. Kein neuer Gesamtlauf. Am Anwendungscode wurde nichts angefasst, an der Vorschau nichts geändert, die Seite bleibt eingefroren auf `6129177`.

---

## 0. Zur Frage „passt B zu Copys Liste?"

**Eine Variante B gibt es nicht mehr.** Der Owner hat am 30.11. V-1 = A entschieden; in seinem Zusatz an Copy steht ausdrücklich „Keine Ersatzsätze für Variante B" (zitiert in `mail/COPY_TO_REDESIGN_AUDIT_1130_V1A_TEXT_CHECK_AND_PROD_LIST_v1.md`, `29f08a9`). Redesign hat folgerichtig nur eine Fassung gebaut.

Ich habe mir deshalb kein B gesucht, sondern die Frage so beantwortet, wie sie nach dieser Entscheidung noch Sinn ergibt:

1. **Trägt die Bildstrecke der einen Fassung A, was Copys Liste benennt?** (§2 bis §5)
2. **Die zwei Hero-Kandidaten** aus Auftragspunkt 2 — das ist das einzige echte Paar, das heute vorliegt. (§6)

---

## 1. Was geprüft wurde, und worauf es gebunden ist

| | |
|---|---|
| Geprüft | `docs/website_redesign/v1_1130_100prozent_dpl/` (Redesign, `6e687c3`): 48 Abschnittsbilder ES/EN bei 1366 × 768 und 390 × 844, dazu vier Bögen |
| Stand | `6129177e283605549508015cf303a9fdec86d818` / `dpl_2xTUU8Qk1Dv7iNdEep9yJHToatyC`, env `preview` |
| Bindung | INDEX.txt trägt je Familie die Antwort von `/api/build`. Ich habe `/api/build` am 30.11. um 08:56 und erneut nach meinen Kontrollmessungen selbst abgerufen: **derselbe Stand**. Damit ist das Aufnahmefenster auf beiden Seiten von gleichen Lesungen eingeklammert — die Strecke ist bau-gebunden. |
| Unversehrtheit | 52 PNG, keine beschädigt, keine leere Datei; Abschnittsbilder exakt 1366 × 768 bzw. 390 × 844; Bögen 1366 × 9360 und 390 × 10272 |
| Nicht geprüft | die parallele Dev-Strecke `v1_1130_100prozent/` (gleiche Bilder vom lokalen Server, `/api/build` = „local"). Sie ist als Beleg schwächer, weil sich dafür später keine Bereitstellungs-ID nachschlagen lässt. Ich urteile auf der bau-gebundenen Strecke. |

Mein Vorbehalt von heute früh — „die Bilder kommen vom Dev-Server" — ist damit erledigt. Redesign hat die Strecke nachgeliefert, bevor ich geprüft habe.

---

## 2. Befund: die zwei Desktop-Bilder des Paket-Abschnitts zeigen nichts

**`desktop-1366-es-09-plans.png` und `desktop-1366-en-09-plans.png` zeigen die Überschrift und die Unterzeile, danach 324 px leere Seite. Die Pakettabelle, die die Seite dort zeichnet, ist in keinem der beiden Bilder.**

### Gemessen, nicht geschätzt

`checks/bildscan1130.mjs` → `checks/bildscan-dpl-1130.json`: je Bild der Anteil der Punkte, die von der eigenen häufigsten Farbe des Bildes abweichen, getrennt für das obere Band (10–45 % der Höhe, unter der festen Kopfzeile) und das untere Band (55–100 %).

| | unteres Band |
|---|---|
| `desktop-1366-en-09-plans.png` | **0,15 %** |
| `desktop-1366-es-09-plans.png` | **0,18 %** |
| nächstniedrigstes Bild (`desktop-1366-en-12-footer.png`, ein Fuß mit viel Weiß) | 1,48 % |
| alle übrigen 44 Bilder | 3,4 % bis 82,6 % |

Von 48 Abschnittsbildern sind genau diese zwei praktisch leer. Alle anderen tragen Inhalt.

### Was die Seite an dieser Stelle wirklich zeichnet

Kontrollmessung auf demselben eingefrorenen Stand, `checks/plansanchor1130.mjs` → `checks/plansanchor-6129177-1130.json`, Bau an beiden Enden gebunden und unbewegt:

- EN, 1366 × 768: Abschnittsoberkante bei y = 168, Überschrift bei 264, die drei Paketspalten **Essential / Growth / Enterprise bei 466–586, Deckkraft 1** — also 202 px unter der Überschrift, mitten im ersten Bildschirm.
- Bild dazu: `shots/PLANS-kontrolle-6129177-en-1366x768.png` (zeigt zusätzlich die Zeile „You can try Essential free for 14 days, no card. Growth starts with a demo, Enterprise with a conversation." und die ersten Tabellenzeilen).
- ES fiel beim Ankersprung 496 px höher aus (`shots/PLANS-kontrolle-6129177-es-1366x768.png`); die Karten liegen dort bei 963, also unter dem Falz. Der Abstand Überschrift → Karten ist in beiden Sprachen derselbe.

In Redesigns Bild steht die Überschrift bei rund 338. Die Tabelle müsste dort ab rund 540 stehen. Sie fehlt.

### Was das heißt — und was nicht

- **Das ist kein Fehler der Seite.** Die Seite zeichnet die Tabelle. Leer ist das Bild.
- **Es trifft genau den Abschnitt, auf den sich drei von Copys Punkten beziehen:** K-4 (Essential-Karte), K-8 (`plans.proof`) und K-11 (EN, Tabellenzeile `matching`). Für den Desktop gibt es dazu keine brauchbare Aufnahme.
- Die **Telefonbilder desselben Abschnitts sind in Ordnung** und zeigen die Karten (§4).
- Für Audit heißt das: wer die Paketfrage am Bild entscheiden will, braucht diese zwei Aufnahmen neu. Das ist eine Aufnahme, kein Eingriff.

---

## 3. Die Bögen: vollständig, aber ein kürzerer Seitenzustand

Die vier Bögen laufen vom Hero bis zum Fuß — sie sind **nicht abgeschnitten**, ich habe das Ende selbst angesehen.

Der Desktop-Bogen ist 9360 px hoch. Dieselbe Seite, auf demselben Stand frisch bei 1366 × 768 geladen und nicht angefasst, meldet eine Dokumenthöhe von **13292 px** (`#plans` bei 8036, `#faq` bei 10709). Der Bogen zeigt die Seite also in einem rund 3900 px kürzeren Zustand als der, den ein Besucher nach dem Laden vor sich hat.

Ich sage nicht, welcher der beiden Zustände der richtige ist — das ist Redesigns Mechanik, nicht meine Messung. Für die Nutzung heißt es nur: **ein Bogen ist kein Beweis dafür, dass eine Stelle auf der Seite fehlt.** Was im Bogen nicht steht, kann im Besucherzustand trotzdem da sein.

---

## 4. Trägt die Strecke Copys Liste? — Punkt für Punkt

Copys Liste hat 14 Punkte (K-1 bis K-14). Die Strecke zeigt zwölf Abschnitte **der Startseite**, in zwei Sprachen und zwei Breiten.

| Punkt | Ort laut Copy | In der Strecke? |
|---|---|---|
| **K-4** Essential-Karte, „un informe con lo que pide tu atención" | Paketkarte | **ja, lesbar** — `phone-390-es-09-plans.png`. Der Satz steht dort **wörtlich so, wie Copy ihn zitiert** |
| **K-7** Abschlusszeile „Sin método de pago. Con tu opinión al final, 7 días más." | Abschlussblock, Telefon | **ja, lesbar** — `phone-390-es-11-closing.png`, Anfang auch in `phone-390-es-10-faq.png`. **Wörtlich wie zitiert** |
| K-1 FAQ Q-03 | FAQ-Antwort | **nein.** Die Start-FAQ zeigt vier **zugeklappte** Fragen (¿Qué hace NuovaSolution? · ¿En qué idiomas responde? · ¿Sabe el cliente que responde un asistente? · ¿Avisa a mi equipo?). Die genannte Frage ist nicht darunter, und **keine Antwort ist in irgendeinem Bild sichtbar** |
| K-2 FAQ Q-16 | FAQ-Antwort | **nein**, wie K-1 |
| K-9 FAQ „¿Responde desde el WhatsApp de mi agencia?" | FAQ-Antwort | **nein**, wie K-1 |
| K-10 FAQ „Si indico mi horario…" | FAQ-Antwort | **nein**, wie K-1 |
| K-8 `plans.proof` | Paketabschnitt | **nein.** Der Desktop-Rahmen ist der leere aus §2. Das Telefonbild zeigt an dieser Stelle andere Zeilen (siehe §5) |
| K-11 EN, Tabellenzeile `matching` | Vergleichstabelle | **nein.** Die Tabelle steht genau im leeren Desktop-Rahmen |
| K-3 (Hälfte auf der Startseite) | Startblock | **nein lesbar.** Der Startblock hat keinen eigenen der zwölf Rahmen; er fällt zwischen Pakete und FAQ und ist in beiden Rahmen nur angeschnitten |
| K-6 `entry.small` | Startblock | **nein lesbar**, wie K-3 |
| K-3 (Hälfte), K-5 | Probeseite, `/platform/crm` | **nein** — andere Seiten, die Strecke zeigt die Startseite |
| K-12, K-13, K-14 | Kontoseiten | **nein** — andere Seiten |

**Antwort in einem Satz: von Copys 14 Punkten sind zwei in der Strecke lesbar belegt (K-4, K-7), vier liegen auf Seiten, die die Strecke gar nicht zeigt, vier stecken in zugeklappten FAQ-Antworten, und vier fallen in den leeren Paketrahmen oder zwischen zwei Rahmen.** Für beide Punkte, die lesbar sind, stimmt Copys Zitat wörtlich mit dem Bild — soweit die Strecke etwas sagt, sagt sie dasselbe wie Copy.

**Wofür die Strecke dagegen trägt:** die Entscheidung V-1 = A ist in beiden Sprachen im Bild. Der Hero zeigt die sechs Aussagen der Unterzeile vollständig (`capta clientes · responde consultas · hace seguimiento · reactiva contactos · propone inmuebles · te muestra qué merece tu atención`), nichts ist versteckt. Dafür war die Strecke gedacht, und das leistet sie.

---

## 5. Eine Stelle, an der Copys Vorschlag mit dem Bild zusammenstößt

`phone-390-es-11-closing.png` zeigt den Abschlussblock mit **zwei** Zeilen:

- unter der Überschrift: „Sin método de pago. Con tu opinión al final, 7 días más." — der Satz, den Copy unter **K-7** ersetzen will;
- unter dem Knopf, klein: **„Sin tarjeta. Las condiciones, por escrito."**

Die zweite Zeile ist **wortgleich mit dem Ersatztext, den Copy für K-7 vorschlägt**. Wird K-7 so gebaut, wie er dasteht, steht derselbe Satz zweimal im selben Block.

Ich sage nicht, welche Quellzeile wo gerendert wird — das ist Copys Lesart des Quelltexts, nicht meine Messung, und ich habe sie nicht nachgeschlagen. Ich sage nur, was im Bild steht. Wer K-7 beauftragt, sollte vorher in dieses eine Bild sehen.

---

## 6. Die zwei Hero-Kandidaten

### Die Prämisse stimmt

Das heute verwendete Foto C zeigt bei 1366 × 768 am rechten Rand des ersten Bildschirms eine **nordamerikanische Doppelsteckdose** (zwei senkrechte Schlitze, runder Schutzkontakt, Knopf in der Mitte). Dreifache Vergrößerung aus dem bau-gebundenen Bild: `shots/HERO-fotoC-steckdose-zoom3x.png`. Audits Punkt ist also berechtigt, und zwar sichtbar, nicht theoretisch.

### Die Lizenzbelege

Beide Bildschirmaufnahmen sind echte Pexels-Fotoseiten und tragen die Zeile **„License · Free"**, dazu die Maße, die im Dokument stehen (K1 5872 × 4000, Moussa Idrissi; K2 6716 × 4477, Ahmet ÇÖTÜR) und den Knopf „Free download". **Beides deckt sich mit `HERO_KANDIDATEN_1130_v1.md`.**

Einordnung, kein Einwand: belegt ist die Zeile **auf der Fotoseite**. Die Lizenzseite selbst liegt nicht als Beleg vor — Redesign schreibt offen, dass dort eine Cloudflare-Prüfung kam. Ob „Free" die gewerbliche Nutzung deckt, ist eine Rechtsfrage und nicht meine.

### Die Bilder im Hero

- **K1** (`hero-K1-…-d1366-es.png`): hell, keine Steckdose im Bild, keine Personen, keine Logos. Die Schrift bleibt lesbar. **Abweichung vom Dokument:** dort steht „neutral, one accent (teal), no brown" und „closest to photo C's calm". Im Bild tragen die Sofas rechts ein großflächiges gold-beiges Muster, dazu kommt das Teal — das sind zwei warme Töne neben dem Akzent, und die Fläche ist unruhiger als bei Foto C, nicht ruhiger. Das ist eine Geschmacksfrage und gehört dem Owner; ich nenne nur, dass Beschreibung und Bild hier auseinandergehen.
- **K2** (`hero-K2-…-d1366-es.png`): Holzbalkendecke, Holztisch, Körbe, Terrakottaboden, dazu ein Wandklimagerät, ein Fernseher und ein gemusterter blauer Teppich. **Braun über die ganze obere Bildhälfte** — gegen die stehende Regel des Owners („kein Braun"). Redesign schreibt das selbst hin. Als Vergleichsstück in Ordnung, als Kandidat trägt es eine Regelverletzung mit sich.
- **Auf dem Telefon ist die Entscheidung fast gegenstandslos.** Bei 390 verdecken Abdunklung, Anfragekarte, Aufgabenkarte und Knopf das Foto nahezu vollständig; `hero-K1-…-m390-es.png` und `hero-K2-…-m390-es.png` unterscheiden sich mit bloßem Auge kaum. Die Wahl wirkt am Desktop, nicht am Telefon — und mobil ist nach CLAUDE.md der wichtigere Fall.
- Randnotiz, kein Einwand: K1 ist auf Pexels unter anderem mit „Casablanca" verschlagwortet. Für den Besucher unsichtbar, für die Costa-del-Sol-Erzählung ohne Folge — ich nenne es nur, weil es in keinem Beleg steht.

### Status

Beide Kandidaten liegen **nur als Montage** vor: das Foto wird im Probenbrowser über die Route eingesetzt, der Code ist unangetastet. Das ist für eine Auswahl der richtige Weg. Sobald der Owner eines wählt, ist es ein Codeeingriff — mit seiner eigenen Push-Zeile, und danach F22a neu, weil die Hero-Höhe von der Bildfläche abhängt.

---

## 7. Was dieses Urteil nicht entscheidet

- **Nicht, ob Copys elf Textkorrekturen richtig sind.** Ich habe den Quelltext nicht gegen Copys Zitate gelesen; das ist Copys Arbeit und Audits Register. Ich habe nur gesagt, was in den Bildern steht und wo die Bilder schweigen.
- **Nicht die Gestaltung.** Welches Foto, ob die Pakettabelle so aussehen soll: das Urteil gehört dem Owner.
- **Nicht V-1.** Die Entscheidung ist gefallen (= A); ob die öffentliche Freigabe damit tragbar ist, liegt bei Audit und dem Owner.
- **Keine Aussage über die Dev-Strecke** `v1_1130_100prozent/`. Sie ist nicht bau-gebunden; geprüft habe ich die andere.

## 8. Umfang und Protokoll

Lesende Prüfung von 48 Abschnittsbildern und vier Bögen, dazu zwei eigene Kontrollmessungen auf dem eingefrorenen Stand (Paketabschnitt, Dokumenthöhe), Bau jeweils an beiden Enden gebunden und unbewegt. Kein Anwendungscode, kein Push, keine Änderung an der Vorschau, kein neuer Gesamtlauf.

**Eigene Sondenfehler, offen genannt:** mein erster Leerflächen-Scan hat **nichts** gemessen — eine über `file://` geladene Aufnahme verdirbt die Zeichenfläche, `getImageData` wirft, und alle 48 Zeilen kamen als `undefined` zurück. Nach meiner eigenen Regel ist eine Prüfung, die nichts verglichen hat, kein Ergebnis; der Scan in `checks/bildscan1130.mjs` dekodiert die Bilder deshalb direkt und nicht im Browser. Ebenso hätte ein erster Ausschnitt aus dem Bogen beinahe zu der falschen Aussage geführt, der spanische Bogen zeige englischen Text: die Aufnahme war in Wahrheit die noch offene Seite, weil ein mehrere Megabyte großer `data:`-Verweis gar nicht lädt. Beide Werkzeuge brechen jetzt ab, statt ein falsches Bild zu liefern.

---

## 9. Nachtrag, 30.11. 10:05 — der Befund ist behoben, und die offene Beobachtung ist gemessen

Redesign hat die Strecke nach meinem Befund neu aufgenommen (`e00c412`, lokal). Nachgeprüft, nicht geglaubt:

**Der Befund aus §2 ist weg.** Derselbe Scan auf der neu aufgenommenen bau-gebundenen Strecke (`checks/bildscan-dpl-1130-nach.json`), Vorschau meldet weiterhin denselben Stand:

| | vorher | nachher |
|---|---|---|
| `desktop-1366-es-09-plans.png`, unteres Band | 0,18 % | **6,01 %** |
| `desktop-1366-en-09-plans.png`, unteres Band | 0,15 % | **5,69 %** |
| Bilder unter 1 % im unteren Band | 2 von 48 | **0 von 48** |

Das Bild zeigt jetzt die Zeile „Essential se prueba gratis 14 días, sin tarjeta…", die drei Spalten Essential / Growth / Enterprise und die erste Tabellenzeile. Die Aufgaben-Bilder, die Redesign ebenfalls gestupst hat, haben sich nur unwesentlich bewegt (22,11 → 22,25 % EN, 24,25 → 24,32 % ES) — dort war schon vorher Inhalt im Bild.

**Zu §3, Bögen:** Redesign nennt die Ursache — ein Bogen ist kein Ganzseitenbild, sondern zwölf gestapelte Fensterrahmen (12 × 780 = 9360 px), so steht es im Skriptkopf. Meine Zahl war richtig, meine Lesart daneben: der Bogen soll gar nicht die Seite sein. **§3 ist damit erledigt** und nur als das zu lesen, was ich dort auch geschrieben habe — ein Bogen belegt nicht, dass eine Stelle auf der Seite fehlt.

**Zu §4, K-8:** Redesign meldet von Copy (`68f6cdd`), dass `plans.proof` auf `6129177` von keiner Komponente gerendert wird. Das deckt sich mit dem, was ich gesehen habe — die Zeile war in keinem Bild. Meine Zeile „Desktop-Rahmen leer" bleibt richtig, trifft aber nicht den Grund: für K-8 gibt es nichts zu fotografieren.

**Redesigns offene Beobachtung — gemessen.** „Ein Besucher, der per Anker direkt auf `#plans` springt, könnte die Tabelle bis zum nächsten Scrollen unsichtbar sehen." Probe `checks/ankersprung1130.mjs` → `checks/ankersprung-6129177-1130.json`, auf dem eingefrorenen Stand, Bau an beiden Enden gebunden, ohne Scrollen, Wischen oder Tippen:

| Fenster | Abschnitt im Bild | Deckkraft der drei Blöcke bei 1,0 s / 2,5 s / 6,0 s | Blöcke mit Deckkraft 0 im Fenster |
|---|---|---|---|
| 1366 × 768 es | 600 px | 1 / 1 / 1 | 0 zu jedem Zeitpunkt |
| 1366 × 768 en | 600 px | 1 / 1 / 1 | 0 zu jedem Zeitpunkt |
| 390 × 844 es / en | 700 px | — (siehe unten) | 0 zu jedem Zeitpunkt |

**Am Desktop reproduziert sich die Sorge nicht:** der Ankersprung lässt rund 600 px des Abschnitts im Fenster, deutlich über der Schwelle, und die Tabelle steht schon nach einer Sekunde mit Deckkraft 1 da (Oberkante 466, Höhe 1804 px, 302 px davon im Bild). Bilder: `shots/ANKER-6129177-{es,en}-1366x768.png`.

**Für das Telefon sage ich weniger**, und zwar ausdrücklich: meine Deckkraft-Lesung der Paketblöcke hat bei 390 × 844 **nichts gefunden**, was sie messen konnte — dort trägt der Abschnitt eine andere Struktur. Nach meiner eigenen Regel ist das kein Ergebnis. Geblieben ist nur die allgemeine Lesung „kein Block mit Deckkraft 0 im Fenster", und die hielt zu allen drei Zeitpunkten. Das widerspricht der Sorge, belegt sie aber nicht als ausgeräumt. Wer für das Telefon Gewissheit will, braucht eine Probe, die die dortigen Karten benennt.

---

*RV6, 30.11.2026. Belege: `checks/bildscan1130.mjs`, `checks/bildscan-dpl-1130.json`, `checks/plansanchor1130.mjs`, `checks/plansanchor-6129177-1130.json`, `checks/zoom1130.mjs`, `shots/PLANS-kontrolle-6129177-{es,en}-1366x768.png`, `shots/HERO-fotoC-steckdose-zoom3x.png`.*

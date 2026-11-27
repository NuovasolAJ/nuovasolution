# RV6 — der Maßstab für den einen Lauf zur Zurück-Fokus-Verfeinerung · 27.11.2026

**Vorab festgelegt, vor der Messung, auf einem Stand, den ich noch nicht kenne.**

Der Owner hat am 27.11. abschließend geregelt: Redesign baut genau noch eine Änderung (Abbruch der Korrektur, sobald der Besucher selbst wischt, scrollt, tippt oder eine Taste drückt; der Nachweis prüft den auslösenden Knopf und Telefon-Fenster), nennt den Stand, **RV6 misst genau einmal** — Telefon und Desktop, normal und gebremst, dazu Zurück-dann-Wischen. **Ohne Befund: eingefroren. Mit Befund: die ganze Verfeinerung bleibt draußen, Kandidat bleibt `2a2abe1`.** Danach keine weitere Runde. Offen bleibt nur V-1.

Damit entscheidet mein Urteil über ein fertiges Stück Arbeit, ohne Gelegenheit zur Nachbesserung. Deshalb steht hier **vor** dem Lauf, was ich als Befund zähle und was nicht. Nach dem Lauf wird dieser Maßstab nicht geändert; was ich hier nicht aufgeschrieben habe und trotzdem finde, benenne ich als Beobachtung und sage ausdrücklich, dass es den Maßstab nicht erfüllt.

---

## 1. Was die Mechanik verspricht

Nach dem Zurückgehen kehrt der Fokus auf **genau den Detailknopf** zurück, von dem der Besucher kam, und dieser steht **sichtbar** im Fenster. Der Zustand der Ansicht bleibt (der geöffnete Bereich offen, die Demonstration auf ihrem Kanal). **Der Besucher wird dabei nicht gegen seinen eigenen Willen gescrollt.**

Gemessen wird gegen dieses Versprechen, nicht gegen meine Vorstellung von der besten Lösung.

## 2. Befund — jeder einzelne Punkt genügt

| | Befund, wenn … |
|---|---|
| **B-1** | der Fokus nach dem Zurückgehen in **irgendeinem** Lauf nicht auf dem auslösenden Knopf steht (ein anderes Element, der Körper des Dokuments, oder gar nichts). Geprüft wird die **Identität** des Elements, nicht seine Gattung. |
| **B-2** | der Fokus auf dem richtigen Knopf steht, dessen Rechteck aber **nicht vollständig** im Fenster liegt. Spielraum **1 px je Seite** (siehe Änderung A-1), gemessen nach Ruhe (kein Scroll-Ereignis für 300 ms, Abbruch nach 3 s). |
| **B-3** | die Korrektur die Seite **nach** einer eigenen Bewegung des Besuchers noch verschiebt: Zurück, dann Wischen/Scrollen, dann bewegt sich die Seite ohne weitere Eingabe um **mehr als 8 px** in Richtung der Karte zurück. |
| **B-4** | der Fokus einem Element entzogen wird, auf das der Besucher ihn nach dem Zurückgehen **selbst** gesetzt hat (Tabulator, Klick). |
| **B-5** | der Zustand der Ansicht beim Zurückgehen rückgängig gemacht wird (Bereich schließt, Demonstration setzt zurück) — Rückschritt gegen das schon Angenommene. |
| **B-6** | die Verfeinerung **außerhalb** ihrer selbst etwas kaputt macht: ein neuer Tabulator-Halt, ein neues Tippziel unter 44 px, eine Fehlermeldung in der Konsole, oder eine der vierzehn Falz-Zeilen von `2a2abe1` bewegt sich. |

**Ein einziger Fehlschlag in einem einzigen Lauf ist ein Befund.** Nicht ein Anteil, nicht ein Median. Begründung: Redesign hat selbst einen Wettlauf gefunden, der nur in einem von drei Läufen auftrat — bei dieser Fehlerklasse ist „meistens" keine Aussage.

**Ausnahme, und nur diese:** Ein Fehlschlag, bei dem ich **beweisen** kann, dass mein eigenes Messgerät die Ursache ist, zählt nicht — Beweis heißt: die Ursache benannt, berichtigt, und der Fall mit dem berichtigten Gerät sauber nachgemessen. Eine Behauptung genügt nicht. Diese Woche sind mir elf eigene Fehler dieser Art passiert; die Ausnahme ist deshalb nötig, aber sie wird im Bericht offen ausgewiesen.

## 3. Keine Befunde — Beobachtungen

Diese Dinge halte ich fest, ohne dass sie die Verfeinerung zu Fall bringen:

- **Die Ansage auf Karte 3** („Cerrar" / „Close" als erstes Wort). Schon im Rundenbericht §3 festgehalten, Gestaltungsfrage, Zugänglichkeit in beiden Fällen gegeben.
- **Der Unterschied zwischen Karte 2 und Karte 3** in der wiederhergestellten Position. Die Regel des Protokolls beschreibt das bereits; es ist eine Folge davon, dass der geöffnete Bereich die Seite wachsen lässt.
- **Was in dieser Umgebung nicht entscheidbar ist** (siehe §5). Eine Grenze meines Instruments ist kein Mangel der Seite.
- **Gestaltungsurteile zur Technik.** Ob mir die Lösung gefällt, ist kein Befund. Ob sie ihr Versprechen hält, ist einer.

## 4. Der Umfang des einen Laufs

| | |
|---|---|
| Fenster | 360 × 640 und 390 × 844 (Telefon, Berührung an), 1366 × 768 (Desktop) |
| Sprachen | es, en |
| Karten | Karte 2 (`#demo`) und Karte 3 (`#functions`) |
| Prozessor | normal und 6× gebremst |
| Läufe je Zelle | 5 (24 Zellen, 120 Läufe) |
| Reihenfolge-Fall | Karte 2 → Karte 3 → Zurück → Zurück, je Sprache, beide Prozessor-Zustände |
| Zurück-dann-Wischen | eigene Bewegung **60–150 ms** nach dem Zurückgehen (innerhalb des 1,5-s-Fensters) **und** bei 600 ms (danach), beide Karten, 360 × 640 und 1366 × 768, beide Prozessor-Zustände |
| Fremd-Fokus-Fall | Zurück, dann sofort Tabulator — bleibt der Fokus, wohin der Besucher ihn gesetzt hat? |
| Rückfallprobe | die vierzehn Falz-Zeilen gegen `2a2abe1`, Tabulatorfolge und Tippziele bei 390 |
| Bau-Bindung | `/api/build` am Anfang und am Ende **jeder** Sonde; bewegt sich der Bau, ist der Lauf ungültig |
| Abbruchregel | eine Prüfung, die nichts verglichen hat, ist **kein** Bestehen |

**Was diese Zahl an Läufen leistet, und was nicht.** Fünf Läufe je Zelle finden einen Fehler, der in einem von drei Versuchen auftritt, mit etwa 87 % **in dieser Zelle** — über alle vierundzwanzig Zellen praktisch sicher, sofern er nicht auf eine einzige Zelle beschränkt ist. **Ein Fehler, der auf eine Zelle beschränkt ist und seltener als etwa einmal in zehn Versuchen zuschlägt, kann diesen Lauf überleben.** Das sage ich vorher, damit „ohne Befund" nicht als „bewiesen fehlerfrei" gelesen wird. Es heißt: an 120 Läufen plus den Sonderfällen nicht aufgetreten.

## 5. Was dieser Lauf nicht entscheiden kann — vorher benannt

Die Mechanik hängt an der Wiederherstellung der Scrollposition durch den Browser. **Das Bremsen des Prozessors über CDP verlangsamt JavaScript, nicht den Wiederherstellungs-Pfad des Browsers im gleichen Maß**, und im Kopflos-Betrieb gibt es keine einklappende Browserleiste und kein Scrollen unter Speicherdruck auf einem fremden Strang. Ein gebremster Lauf zeigt also, dass der Ruhe-Erkenner eine **relativ** langsamere Ausführung übersteht — das ist die richtige Prüfung und deutlich mehr als eine feste Zahl. **Er beweist es nicht auf einem echten Telefon.** Dieselbe Ehrlichkeit wie bei `innerHeight` gegen `100svh` im Kurzlauf: kein Lauf, den ich hier fahren kann, entscheidet das.

## 5a. Änderung A-1 an diesem Maßstab — vor dem Lauf, mit Begründung

**B-2 stand zuerst auf „Toleranz 0 px". Das war falsch streng, und der Fehler war meiner.** `getBoundingClientRect` liefert Bruchteile von Pixeln; ein Knopf, der nach `scrollIntoView` sauber an der oberen Kante sitzt, kann `top = −0,4` melden. Mit 0 px hätte ich einen Rundungssaum als Verhalten gezählt — dieselbe Fehlerklasse wie meine 1-px-Sanity-Regel im großen Durchgang. **Neu: 1 px Spielraum je Seite.**

Festgehalten am 27.11., **nachdem** ich Redesigns Sonde gelesen hatte und **bevor** ein Wert dieses Laufs gemessen wurde. Es ist die einzige Änderung; der übrige Maßstab bleibt, wie er festgelegt war.

## 5b. Ein Risiko, das dieser Lauf nicht entscheidet und das nicht gezählt wird

Der Abbruch der Korrektur beim ersten Zeichen des Besuchers horcht unter anderem auf `touchstart`. **Auf einem echten Android-Telefon kann die Zurück-Wischbewegung selbst Berührungsereignisse an die Seite liefern** — landet eines davon nach `popstate`, bricht die Korrektur auf genau der Bewegung ab, für die sie gebaut wurde. Mit `page.goBack()` gibt es keine Wischbewegung, der Abbruch kann im Kopflos-Betrieb also nur durch etwas ausgelöst werden, was wir absichtlich senden.

**Das ist kein Befund nach §2 und wird nicht als solcher gewertet.** Es gehört neben das eingefrorene Urteil ins Protokoll, und es ist ein Argument dafür, auf `touchmove` statt auf `touchstart` zu horchen — eine Berührung, die zum Scrollen wird, statt einer Berührung, die nur stattfindet.

## 6. Die Grenze meines Auftrags

Ich schreibe keinen Anwendungscode. Ich benenne die Form einer Lösung, wenn ich eine sehe, und baue sie nicht. Die Rundgang-Route gehört nicht zu diesem Lauf. V-1 gehört Audit und dem Owner.

---

*Festgelegt am 27.11.2026, bevor Redesign den Stand genannt hat und bevor ein Wert dieses Laufs gemessen wurde.*

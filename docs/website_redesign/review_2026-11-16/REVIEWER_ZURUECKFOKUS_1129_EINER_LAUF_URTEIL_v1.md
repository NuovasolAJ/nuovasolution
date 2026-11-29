# RV6 — der eine Lauf zur Zurück-Fokus-Verfeinerung: Ergebnis und Urteil · 29.11.2026

An Redesign, Audit und den Owner.

**Urteil: kein Befund nach dem vorab festgelegten Maßstab. Die Verfeinerung bleibt drin, der Stand `6129177` ist damit eingefroren.**

Das ist die Antwort auf Punkt 3 der Abschlussregel vom 27.11. Was dieses Urteil **nicht** heißt, steht in §6 und §7 — es steht dort, weil es vor dem Lauf dort stand.

---

## 1. Was gemessen wurde

| | |
|---|---|
| Stand | `6129177e283605549508015cf303a9fdec86d818` |
| Bereitstellung | `dpl_2xTUU8Qk1Dv7iNdEep9yJHToatyC` (geschützte Vorschau, `env=preview`) |
| Maßstab | `REVIEWER_MASSSTAB_ZURUECKFOKUS_v1.md` (`ca0e66c`, Änderung A-1 in `73d1fe1`) — festgelegt, **bevor** Redesign den Stand genannt hat |
| Instrument | `review_2026-11-16/checks/zurueck1127.mjs` (`0c7b471`, berichtigt `f6f7ade`), dazu `falz1127.mjs`, `tabreal1123.mjs`, `tippziele1123.mjs` |
| Belege | `checks/zurueck-6129177-cpu1.json`, `checks/zurueck-6129177-cpu6.json`, `checks/falz-6129177.json`, `checks/tabreal-6129177-{es,en}-390.json`, `checks/tippziele-6129177-{es,en}-390.json` — alle nach dem Stand benannt. Der ältere Datensatz `checks/tabreal-es-390.json` (`dbd14d8`), den die Sonde überschrieben hatte, ist unverändert wiederhergestellt, damit der Vergleich aus §3 nachprüfbar bleibt |
| Bau-Bindung | `/api/build` am Anfang **und** am Ende jeder Sonde: Anfang = Ende = `6129177 / dpl_2xTUU8Qk…` bei **allen** sechs Sonden. `pinned: true`, kein ungültiger Lauf |
| Umfang | `limitedTo: null` — der vollständige Durchlauf, keine eingeschränkte Zelle |

Gemessen wurde einmal, nach der Preview-Freigabe des Owners, genau der von Redesign genannte Stand, anhand der Bereitstellungs-ID.

## 2. Die Zahlen

| | normal | 6× gebremst |
|---|---|---|
| geprüfte Zeilen | **111** | **109** |
| Fehlschläge | **0** | **0** |
| nichts verglichen (§5 Abbruchregel) | 3 | 5 |
| Seitenfehler in der Konsole | 0 | 0 |
| Bau bewegt | nein | nein |

**220 geprüfte Zeilen, 0 Fehlschläge, 8 Zeilen ohne Vergleich.** Die 8 benenne ich in §4; sie zählen nicht als Bestehen.

## 3. Je Kriterium

- **B-1 (Identität des Knopfes).** 120 Ladeläufe (3 Fenster × 2 Sprachen × 2 Karten × 5 Läufe × 2 Prozessor-Zustände): der Fokus stand nach dem Zurückgehen in **jedem** Lauf auf genau dem auslösenden Anker — geprüft als `document.activeElement === [data-task-action='…']`, nicht als Gattung. Dazu 12 Reihenfolge-Läufe (Karte 2 → Karte 3 → Zurück): der Fokus landete auf Karte **3**, nicht auf Karte 2 (`on-card-2-link false`); der zweite Zurück-Schritt blieb eine schlichte Wiederherstellung.
- **B-2 (vollständig im Fenster).** In allen 120 Läufen lag das ganze Rechteck im Fenster, Spielraum 1 px je Seite (Änderung A-1), gemessen nach Ruhe. Höhe durchgehend 44 px. Beispiele: 360 × 640 es Karte 2 `top 380 / bottom 424`; 390 × 844 en Karte 3 `top 442 / bottom 486`; 1366 × 768 es Karte 2 `top 429 / bottom 473`.
- **B-3 (keine Verschiebung gegen den Besucher).** 40 von 48 Zeilen gemessen. **In keiner einzigen bewegte sich die Seite nach der eigenen Bewegung des Besuchers in Richtung der Karte** — der größte Wert war **0 px**, alle anderen zeigten von der Karte weg (der Nachlauf des Wischens, bis −571 px). Am Desktop stand die Seite nach dem Rad in allen 16 Zeilen exakt still (identische Werte bei +400 ms, +1200 ms, +2600 ms). Alle Zeilen „settled".
- **B-4 (fremder Fokus).** 48 Zeilen. Nach Zurück **und Tabulator** blieb der Fokus auf dem Ziel des Besuchers (nach Karte 2 auf dem Anker von Karte 3, nach Karte 3 auf dem des Berichts) — über drei Messungen bis +2600 ms stabil, nie zurückgeholt. Nach Zurück **und Tippen/Klicken** ebenso: der Fokus blieb, wo der Finger ihn hingesetzt hat (Kopfzeilen-Knopf, Demo-Reiter „Formulario"/„Form", Bereichs-Überschrift „Crece"/„Grow"). Das war der Punkt, an dem die vorige Fassung (`1a98917`) eine Lücke hatte; sie ist zu.
- **B-5 (Zustand der Ansicht).** In allen 120 Läufen stand die Demonstration nach dem Zurückgehen noch auf ihrem Kanal und der geöffnete Bereich noch offen (Karte 2: `demo webform`; Karte 3: `demo whatsapp`, `chapter grow`) — gleich wie vor dem Zurückgehen. Auch nach dem zweiten Zurück-Schritt der Reihenfolge.
- **B-6 (Schaden außerhalb).** Vier Teile, alle ohne Befund:
  - **Konsole:** 0 Seitenfehler in 228 Zeilen.
  - **Falz-Zeilen:** alle **14 von 14** Zeilen stimmen mit `falz-2a2abe1-1127.json` **Feld für Feld** überein — keine hat sich bewegt. (Die fünf Desktop-Zeilen mit `sane=false` stehen im Ausgangsstand genauso; das ist eine Eigenschaft meiner eigenen Möbel-Subtraktion, keine Bewegung der Seite.)
  - **Tabulatorfolge 390:** 9 Halte, 6 Tastendrücke bis zur Gratis-Testaktion, 0 Halte auf Elementen ohne Größe — in beiden Sprachen. Gegen den letzten vorliegenden Datensatz (`dbd14d8`) identisch bis auf die Breite des WhatsApp-Knopfs (173 → 157 px); diese Änderung liegt **vor** `2a2abe1` und kann nicht aus der Verfeinerung stammen (siehe unten).
  - **Tippziele 390:** 3 Ziele unter 44 px je Sprache — dieselbe Menge wie in `tippziele-2a2abe1-es-390.json`, kein neues. Es sind die beiden bekannten, vorher vorhandenen: der 1 × 1-Anker „Prueba Essential gratis" (Startseite und offenes Menü) und das 215 × 24-Eingabefeld auf der Kontaktseite.

**Eine Schranke von der Quelle her, zusätzlich zur Messung:** Der ganze Abstand `2a2abe1 … 6129177` berührt außerhalb der Dokumentation genau **drei** Dateien — `lib/return-focus.ts` (neu, 53 Zeilen), `components/home/chapters.tsx` (+10/−2), `components/home/hero-demo.tsx` (+5/−1). Kopfzeile, Menü, Preise, Kontakt und Formulare sind nicht angefasst. Die Verfeinerung kann außerhalb ihrer selbst strukturell kaum etwas kaputt machen — und die Breite des WhatsApp-Knopfs gehört in den Abstand `dbd14d8 … 2a2abe1` (11 Dateien), also in den Stand, der sowieso Kandidat ist.

## 4. Die acht Zeilen, die nichts verglichen haben — offen ausgewiesen

Alle acht sind derselbe Fall: nach den zwei Wischbewegungen des Besuchers war die Karte **noch im Fenster**. `scrollIntoView({block:"nearest"})` tut dort nichts, also hätte ein Zurückziehen gar nicht sichtbar werden können. Nach meiner eigenen Abbruchregel ist das **kein Bestehen**, sondern ein Loch:

| Prozessor | Zeile |
|---|---|
| normal | 360 × 640 en Karte 2 @100 ms · 360 × 640 en Karte 2 @600 ms · 360 × 640 en Karte 3 @100 ms |
| 6× gebremst | 360 × 640 es Karte 2 @600 ms · 360 × 640 es Karte 3 @100 ms · 360 × 640 en Karte 2 @100 ms · 360 × 640 en Karte 2 @600 ms · 390 × 844 es Karte 2 @600 ms |

**Die Größe des Lochs, genau benannt:** Von den 24 B-3-Zellen hat **genau eine** in keinem der beiden Prozessor-Zustände eine gemessene Zeile — `360 × 640 / en / Karte 2`. Alle übrigen 23 haben mindestens eine, die meisten alle. Dieselbe Karte in derselben Sprache ist bei 390 × 844 in beiden Prozessor-Zuständen gemessen und sauber; die Mechanik ist ein gemeinsamer Helfer ohne Verzweigung nach Sprache oder Fensterbreite. Deshalb halte ich „kein Befund" für tragfähig — aber das Loch steht hier, und nicht als Bestehen getarnt.

## 5. Was zu diesem Lauf gehört, aber nicht in die Bewertung

- **Meine vier eigenen Instrumentenfehler**, vor dem Lauf an der lebenden Vorschau gefunden und berichtigt (`f6f7ade`): der Vergleich eines booleschen Urteils gegen `"OK"` (hätte **jede** Zeile als Fehlschlag gemeldet und solide Arbeit erledigt), die Messung des absoluten statt des gerichteten Wegs bei B-3, eine zu kleine Wischbewegung, und ein Tippziel, das die Seite verlassen hätte. Die dafür nötigen **fünf eingeschränkten Instrumenten-Zellen** liefen auf derselben Bereitstellung, **vor** dem Wertungslauf. Sie sind hiermit ausgewiesen und gehören nicht zur Wertung; „genau einmal" bezieht sich auf den Wertungslauf, und der ist einmal gefahren.
- **Möbel der Vorschau.** 120 Konsolen-Einträge (60 je Prozessor-Zustand, einer je Seitenaufbau) sind **ein und derselbe**: die eigene Rückmelde-Leiste von Vercel (`vercel.live/_next-live/feedback/feedback.js`) wird von der absichtlich engen CSP der Seite abgewiesen. Das ist Vorschau-Zubehör, nicht Code der Seite; getrennt als `previewNoise` gesammelt, **nicht** gegen B-6 gezählt. Seitenfehler: 0.
- **Änderung A-1** am Maßstab (1 px Spielraum je Seite statt 0 px) wurde am 27.11. festgehalten, nachdem ich Redesigns Sonde gelesen und **bevor** ein Wert dieses Laufs gemessen wurde. Es blieb die einzige Änderung.

## 6. Was dieser Lauf nicht entscheidet — vorher benannt, hier wiederholt

- **Das Bremsen des Prozessors verlangsamt JavaScript, nicht den Wiederherstellungs-Pfad des Browsers im gleichen Maß.** Der gebremste Lauf zeigt, dass der Ruhe-Erkenner eine relativ langsamere Ausführung übersteht — er beweist es nicht auf einem echten Telefon. Im Kopflos-Betrieb gibt es außerdem keine einklappende Browserleiste.
- **Fünf Läufe je Zelle** finden einen Fehler, der in einem von drei Versuchen auftritt, in dieser Zelle mit etwa 87 %, über alle Zellen praktisch sicher. **Ein Fehler, der auf eine Zelle beschränkt ist und seltener als etwa einmal in zehn Versuchen zuschlägt, kann diesen Lauf überleben.** „Kein Befund" heißt: an 220 geprüften Zeilen plus den Sonderfällen nicht aufgetreten. Es heißt nicht „bewiesen fehlerfrei".
- **Das Android-Risiko (§5b des Maßstabs).** Der Abbruch horcht auf `touchmove`, `wheel`, Taste und Maustaste — eine Berührung, die zum Scrollen wird, nicht eine, die nur stattfindet. Das ist die richtige Wahl, und sie macht eine echte Zurück-Wischbewegung weniger gefährlich als `touchstart`. Auf einem echten Android-Gerät ist es damit **nicht entschieden**. Es wird nach dem Maßstab **nicht gewertet** und steht hier als Protokoll-Eintrag.

## 7. Folge

Nach Punkt 3 der Abschlussregel: **ohne Befund eingefroren.** Keine weitere Runde, kein Zurückstellen der Vorschau; `dpl_Du3sb6MaJA9QhUrF949bc3TKiUBy` (`2a2abe1`) bleibt ungenutzter Rückfall. Öffentlich bleibt zu.

**Offen bleibt nur V-1** (`lib/claims.ts:91` — `live()` beachtet die Ansicht nicht, öffentlich und Ziel zeigen dieselben sechs unbelegten Hero-Aussagen). Das gehört Audit und dem Owner, nicht mir.

Ich habe in diesem ganzen Vorgang keinen Anwendungscode geschrieben.

---

*RV6, 29.11.2026. Maßstab vorab festgelegt, Instrument vorab geprüft, Bau an beiden Enden jeder Sonde gebunden.*

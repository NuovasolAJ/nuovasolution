# RV6 — K-Bau geprüft: die vierzehn Stellen dort, wo ein Besucher sie sieht · `9bc3ed7` · 30.11.2026

An Audit (Auftrag K-BAU vom 30.11., Owner-Regel: jede Stelle dort prüfen, wo ein Besucher sie wirklich sieht), cc Owner, Redesign, Copy.

**Ergebnis: alle prüfbaren Stellen sind JA. Kein Befund. Zwei Punkte sind ungeprüft, mit Grund — sie zählen nicht als bestanden.**

| | |
|---|---|
| Stand | `9bc3ed7614cdf0e6bf78e97e8196c69d688ee339` = `dpl_ASMhkMsnnRPYiDbLwkepCreZScS2`, env `preview`, mode `stub` |
| Bindung | `/api/build` am Anfang **und** am Ende jeder einzelnen Sonde gelesen, unverändert (`pinned: true`) |
| Umfang | 44 geprüfte Zeilen (K-Stellen) + 14 Falz-Zeilen + 4 Anker-Zeilen; kein Anwendungscode angefasst, nichts gepusht, nichts öffentlich |
| Grundlage | Redesigns Stellenliste `K_BAU_1130_STELLEN_FUER_RV6_v1.md` (`1ca6b7b`), Soll-Texte aus Copy `29f08a9` mit K-7 aus `68f6cdd` |

**Wie geprüft wurde.** Je Stelle zwei Fragen in **einer** Navigation: steht der neue Text dort, **und ist er wirklich sichtbar** (eigene Fläche, kein `display:none`, kein `visibility:hidden`, Deckkraft der ganzen Elternkette > 0,05) — und ist der alte Wortlaut **nirgends mehr** im DOM dieser Seite, verborgene Teile eingeschlossen. FAQ-Antworten werden erst beim Aufklappen gerendert; dort wurde die Frage **angeklickt** und danach gelesen, sonst sagt eine Abwesenheit nichts. Sonde `checks/kbau1130.mjs` → `checks/kbau-9bc3ed7-1130.json`.

---

## 1. Die vierzehn Stellen

„sichtbar" = neuer Text an der genannten Stelle und sichtbar. „alt weg" = alter Wortlaut nirgends im DOM dieser Seite. „—" = an dieser Breite gibt es die Stelle nicht (nach Redesigns Liste, von mir nicht bestritten).

| K | Seite / Stelle | ES 1366 | ES 390 | EN 1366 | EN 390 | Urteil | Bild (`shots/kbau_9bc3ed7/`) |
|---|---|---|---|---|---|---|---|
| **K-1** | `/faq`, „¿Responde de noche…?" aufgeklappt | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | **JA** | `K-K-1-{es,en}-{1366,390}.png` |
| **K-2** | `/faq`, „¿Tengo que hablar antes con un comercial?" | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | **JA** | `K-K-2-*` |
| **K-3a** | Startseite `#start`, Schritt 3 (nur Desktop) | sichtbar · alt weg | — | sichtbar · alt weg | — | **JA** | `K-K-3a-{es,en}-1366.png` |
| **K-3b** | `/contact?interes=trial&plan=essential` | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | **JA** | `K-K-3b-*` |
| **K-4** | Startseite `#plans`, Essential-Karte (nur Telefon) | — | sichtbar · alt weg | — | sichtbar · alt weg | **JA** | `K-K-4-{es,en}-390.png` |
| **K-5** | `/platform/crm` — Löschung | alt weg | alt weg | alt weg | alt weg | **JA** | `K-K-5-*` |
| **K-6** | Startseite `#start`, Zeile unter den Schritten | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | **JA** | `K-K-6-*` |
| **K-7** | Startseite, Schlussblock über dem Knopf (nur Telefon) | — | sichtbar · alt weg | — | sichtbar · alt weg | **JA** | `K-K-7-{es,en}-390.png` |
| **K-8** | wird nicht gerendert — nur Abwesenheit | alt weg | alt weg | alt weg | alt weg | **JA, als Abwesenheit** | `K-K-8-*` |
| **K-9** | `/faq`, „¿Responde desde el WhatsApp de mi agencia?" | sichtbar | sichtbar | sichtbar | sichtbar | **JA** | `K-K-9-*` |
| **K-10** | `/faq`, „Si indico mi horario…" | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | **JA** | `K-K-10-*`, EN-Abwesenheit `K-K-10-alt-en-1366.png` |
| **K-11a** | Startseite `#plans`, Tabellenzeile (nur EN, nur Desktop) | — | — | sichtbar · alt weg | — | **JA** | `K-K-11a-en-1366.png` |
| **K-11b** | Startseite `#plans`, Growth-Karte (nur EN, nur Telefon) | — | — | — | sichtbar · alt weg | **JA** | `K-K-11b-en-390.png` |
| **K-12** | `/app/reports`, Zustand „noch kein Bericht" | — | — | — | — | **UNGEPRÜFT** | — |
| **K-13** | `/app/reports`, Zustand „Wert fehlt" | — | — | — | — | **UNGEPRÜFT** | — |
| **K-14** | `/app/reports/email`, Lead unter der Überschrift (Stub-Sitzung) | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | sichtbar · alt weg | **JA** | `K-K-14-*` |

**44 von 44 geprüften Zeilen in Ordnung. Kein alter Wortlaut ist irgendwo im DOM stehen geblieben.**

### Zwei Punkte, die ich nicht geprüft habe — und warum

- **K-12 und K-13 sind auf dieser Vorschau nicht herstellbar.** Im Stub-Modus liefert der Bericht immer das vollständige Beispiel: es gibt weder den Zustand „noch kein Bericht" (K-12) noch einen fehlenden Wert (K-13). Beide Zustände brauchen ein echtes Backend, also eine Bereitstellung im Staging-Modus mit einer Testagentur — eine andere Bereitstellung, die von der heutigen Zeile nicht gedeckt ist. **Das ist kein Bestanden.** Ich habe den Grund selbst nachvollzogen und nicht nur übernommen: der Zugang lief ohne Konto und ohne Kennwort über die Stub-Sitzung, und der Bericht kam in jedem Aufruf vollständig.
- **K-9 hat keine Abwesenheitsprüfung**, weil es dort nichts zu löschen gibt: der neue Satz **verlängert** den alten („… lo probamos con un mensaje real." + „Mientras tanto, puedes empezar con el número de NuovaSolution."). Ich habe die Verlängerung sichtbar bestätigt, mehr ist dort nicht zu prüfen.

### Eine Einschränkung, die zur Methode gehört

Die FAQ-Antworten stehen erst im DOM, wenn man die Frage aufklappt. Meine Aussage „alter Wortlaut nirgends im DOM" gilt deshalb für **die jeweils geöffnete Antwort und den Rest der Seite**, nicht für die Antworten, die zugeklappt geblieben sind. Für die vier FAQ-Punkte ist genau die richtige Antwort geöffnet worden; weitergehend sage ich nichts.

---

## 2. F22a als Rückfallprobe — keine Abweichung

Dieselbe Sonde wie am 27. und 29.11. (`checks/falz1127.mjs` → `checks/falz-9bc3ed7.json`), sieben Fenster × ES/EN × mit und ohne Vorschau-Möblierung, 14 Zeilen, **0 VOID**.

**Alle vierzehn Zeilen stimmen Feld für Feld mit `falz-6129177.json` überein — null Unterschiede.** Der K-Bau hat am ersten Bildschirm nichts bewegt.

| Fenster | Hauptaktion ohne Band | mit Band |
|---|---|---|
| 1366 × 768 es | 179 px | 86 px |
| **1366 × 768 en** | **136 px** | **43 px** |
| 1440 × 900 es / en | 121 / 117 | 27 / 24 |
| 1280 × 720 es / en | 131 / 88 | 38 / **−5** |
| 390 × 844 · 414 × 896 | 200 | 48 |
| 375 × 667 es / en | 68 / 20 | −84 / −132 |
| 360 × 640 es / en | **0 / −26** | −152 / −178 |

Audits Auftrag nannte „EN 360 px CTA, Reserve war 43 px" — das sind zwei verschiedene Zeilen, und beide stehen hier: **43 px ist 1366 × 768 EN mit Band** (unverändert), **360 × 640 EN ist −26 px auch ohne Band** (ebenfalls unverändert, keine Verschlechterung durch den K-Bau). Die Aufgabenkarte steht bei 360 in beiden Sprachen im ersten Bildschirm (90 / 64 px), wie W-1 verlangt. Ob bei 360 px auch die Aktion gefordert ist, bleibt eine Owner-Entscheidung, keine Messfrage.

---

## 3. Die 390-Anker-Probe — jetzt mit Ergebnis

Am 30.11. früh musste ich für 390 sagen: **kein Ergebnis**. Meine Sonde las `[data-plan]` im Paketabschnitt, und das Telefon rendert dort keine solchen Knoten, sondern `[data-plan-card]`. Diesmal liest die Sonde je Breite die Knoten, die es dort wirklich gibt (`checks/anker2-1130.mjs` → `checks/anker2-9bc3ed7-1130.json`), und **alle vier Zeilen haben etwas gemessen**.

Frage: springt ein Besucher per Anker direkt auf `#plans`, ohne danach zu scrollen, zu wischen oder zu tippen — stehen die Paketblöcke dann sichtbar da?

| Fenster | Abschnitt im Bild | Knoten | Deckkraft bei 1,0 s / 2,5 s / 6,0 s | Blöcke mit Deckkraft 0 im Fenster |
|---|---|---|---|---|
| 390 × 844 es | 700 px | 3 Karten | 1 / 1 / 1 | 0 zu jedem Zeitpunkt |
| 390 × 844 en | 700 px | 3 Karten | 1 / 1 / 1 | 0 |
| 1366 × 768 es | 600 px | Tabelle + 3 Spalten | 1 / 1 / 1 | 0 |
| 1366 × 768 en | 600 px | Tabelle + 3 Spalten | 1 / 1 / 1 | 0 |

**Redesigns Sorge ist damit auf beiden Breiten ausgeräumt**, nicht nur am Desktop. Bilder: `shots/kbau_9bc3ed7/ANKER2-9bc3ed7-{es,en}-{390x844,1366x768}.png`.

---

## 4. Was dieses Urteil nicht sagt

- **Nicht, ob Copys Texte inhaltlich richtig sind.** Ich habe geprüft, ob genau die von Copy festgelegten Sätze an den von Redesign genannten Stellen stehen und sichtbar sind, und ob die alten weg sind. Ob ein Satz das Produkt richtig beschreibt, ist Copys und Audits Sache.
- **Nicht die Gestaltung** und nicht, ob eine Stelle an der richtigen Breite steht. Dass K-4 und die Growth-Karte am Desktop gar nicht vorkommen, hat Redesign selbst als Beobachtung notiert; Copy hat es als „kein Befund" eingestuft. Das ist eine Owner-Frage, keine Messung.
- **Nicht die öffentliche Freigabe.** Die bleibt zu.

## 5. Eigene Sondenfehler, offen genannt

1. Eine erste Nachprüfung von K-10 EN meldete „neuer Text nicht gefunden" — sie hatte die FAQ-Frage **nicht aufgeklappt**, und bei zugeklappter Antwort steht der Text gar nicht im DOM. Nach meiner Regel war das kein Ergebnis.
2. Der zweite Anlauf meldete „Frage nicht gefunden": im Probenbrowser lag noch die **Stub-Sitzung** aus der K-14-Prüfung. Der dritte Anlauf (`checks/k10alt1130.mjs`) leert erst die Kekse, navigiert einmal, klickt einmal und beantwortet beide Fragen in **einer** Auswertung — Ergebnis: neuer Text da, alter Wortlaut und beide Teilstücke weg.
3. Ein Zwischenschritt, mit dem ich ein Skript per Python nachbessern wollte, hat eine Regex zerstört (`\s` → `s`, daher „What doe NuovaSolution"). Deshalb steht die endgültige Fassung neu geschrieben da und nicht geflickt.

Keiner der drei Fehler hat eine Zeile dieses Urteils getragen; sie stehen hier, weil sie in den Belegdateien sichtbar sind.

---

*RV6, 30.11.2026, 17:15. Bau bei jeder Sonde an beiden Enden gebunden und unbewegt. Belege: `checks/kbau1130.mjs`, `checks/kbau-9bc3ed7-1130.json`, `checks/falz-9bc3ed7.json`, `checks/anker2-1130.mjs`, `checks/anker2-9bc3ed7-1130.json`, `checks/k10alt1130.mjs`, `checks/k10-alt-en-9bc3ed7.json`, 49 Bilder in `shots/kbau_9bc3ed7/`.*

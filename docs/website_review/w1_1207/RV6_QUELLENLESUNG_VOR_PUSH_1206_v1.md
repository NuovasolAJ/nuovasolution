# RV6 · Quellenlesung vor dem Push — `c5b6b2a` + `54e5785`

**Kein Urteil.** Audit, 06.12.: „Quellenlesung von `c5b6b2a` + `54e5785` vor dem Push, ohne Urteil; Urteil Mo nach ‚Commit + dpl_…'." Diese Datei beantwortet nur: **kann der Bau F87-2/F87-5 und die W1-Bedingung überhaupt erfüllen, und stimmen die angekündigten Abweichungen?** Gemessen wird Montag auf der Kennung.

---

## 1 · W1 (`c5b6b2a..54e5785`): kann „nichts Sichtbares entfernt" stimmen?

Geänderte Code-Dateien: 41, davon die Tore `middleware.ts`, `lib/view.ts`, `lib/view-query.ts`, `lib/claims.ts` und die Inhaltsdateien.

**Die Tore sind sauber entfernt.** `view` ist aus `SWITCHES` in `middleware.ts` heraus, `PreviewSwitches` hat kein `view`-Feld mehr, `ClaimView`, `VIEW_DEFAULT` und `publicShowsAll` sind gelöscht. Reste: keine (`git grep ClaimView|VIEW_DEFAULT|x-nuova-view` auf `54e5785` findet nur einen verwaisten **Kommentar**bezug in `lib/content/brief-1120.ts:15`, der noch „lib/view-query.ts VIEW_DEFAULT" nennt — kosmetisch, zeigt auf nichts mehr).

**`capabilityVisible` wurde NICHT zu `publish === "live"` vereinfacht** — das wäre der teure Fehler gewesen, denn nur 4 von 9 Fähigkeiten sind `publish: "live"`, und die Vereinfachung hätte fünf Seiten stillgelegt. Das Veröffentlichungs-Tor sitzt unverändert in `publishedCapabilities()` (`publish === "live" || "on_request"`); `capabilityVisible` behält `live(c.keys)`.

### 1.1 Die eine Stelle, an der W1 etwas verändern **könnte** — und warum sie es nicht tut

Das alte `platformTasksFor` trug ein Rückfallmuster:

```ts
const on = !e.keys || live(e.keys, view);
const line = on ? e.line[locale] : e.pub ? e.pub[locale] : null;   // ALT
```

War `on` falsch **und** gab es ein `pub`, wurde `pub` gerendert. Neu wird der Eintrag ganz weggelassen. Dasselbe Muster lag in `capabilityText` (`pub && !live(keys, view) ? pub : c[field]`) und `capabilityFits`.

`live()` ist genau dann falsch, wenn ein Schlüssel in `HIDDEN_BOTH` steht, und `HIDDEN_BOTH = ["otherLanguages"]`. Geprüft: **`otherLanguages` steht in keiner einzigen `keys`-Liste** (`git grep "keys:.*otherLanguages"` auf `54e5785` = leer); der Schlüssel erscheint nur im Register, in `HIDDEN_BOTH`, als `planRows`-Zeile und in Kommentaren. Also konnte kein `pub`-Zweig je rendern, und seine Entfernung ändert nichts. Weitere `pub`-Rückfälle gibt es nach W1 nicht mehr (`git grep "\.pub\b"` in `lib/content` = leer).

**Damit stützt die Quellenlesung Redesigns Byte-Gleichheit unabhängig** — nicht, weil sein Text-Dump es sagt, sondern weil der einzige Pfad, auf dem ein gelöschter Zweig sichtbar geworden wäre, nachweislich nie befahren wurde.

### 1.2 Eine Folge, die keiner gemeldet hat und die in die Akte gehört

**W1 nimmt der Spur die Fähigkeit, eine Aussage sanft zurückzuziehen.** Vorher hätte ein Schlüssel in `HIDDEN_BOTH` die betroffene Oberfläche auf ihre `pub`-Formulierung umgestellt; jetzt **verschwindet die Oberfläche ganz** (Eintrag, Punkt, Fähigkeitsseite samt Karte und Links). Das ist kein Fehler in W1 — „tote Zweige entfernen" heißt genau das. Aber es ist eine Architekturänderung: ab jetzt bedeutet „Schlüssel verstecken" löschen statt umformulieren. Wer künftig etwas zu `HIDDEN_BOTH` hinzufügt — und die Register-Logik lädt dazu ein, sobald ein Versprechen zurückgenommen werden muss —, löscht damit eine Oberfläche. Das sollte wissen, wer es tut.

---

## 2 · Die 12 Schalter-Links: Wirkung bestätigt, **Ursache anders als gemeldet**

Redesign nennt als Ursache „der `view`-Parameter wird von `middleware.ts` nicht mehr gelesen". Die Wirkung stimmt, die Ursache nicht.

Im **alten** `switchQuery` konnte `view` nie in eine Adresse geraten: `if (n.view !== VIEW_DEFAULT) q.set("view", n.view)` — und `n.view` war immer `"target"`, also gleich `VIEW_DEFAULT`. Die Links tragen `?view=target&display=inter` trotzdem, weil `components/site/preview-switch.tsx:26` die Adresse **von Hand** zusammensetzt:

```ts
return `${pathname}?view=${n.view}&display=${n.display}`;   // ALT
const link = (display) => `${pathname}?display=${display}`; // NEU
```

Die 12 Links ändern sich also, weil diese Zeichenkette geändert wurde — nicht, weil die Middleware etwas anders liest. Für V-7 ist das gleichwertig (angekündigt, erklärt), für die Akte nicht: eine falsche Ursache im Protokoll führt die nächste Suche in die Irre.

**Und eine Entlastung dazu:** `PreviewSwitch` rendert nur bei `!s.live` (`app/[locale]/page.tsx:49`, ebenso `packages`, `example-report`, `rundgang`). **In der Produktion existieren diese 12 Links überhaupt nicht.** 6 Routen × 2 Optionen = genau die 12 gemeldeten. Ebenfalls weg, aber von keiner Klausel erfasst: das Attribut `data-view` am `.pv`-Element — Vorschau-only, ohne Produktionswirkung; eine ältere Sonde, die darauf hängt, würde es aber merken.

---

## 3 · Die angekündigten Schritt-1-Abweichungen, in der Quelle nachgerechnet

Nicht übernommen, sondern aus `3446b18..c5b6b2a` selbst bestimmt (Zeichenzahl nach derselben Normalisierung, die meine Sonde benutzt: `\s+` → ein Leerzeichen, getrimmt).

| Ort | Ursache | alt → neu | Delta | Redesign kündigte an |
|---|---|---|---|---|
| `#start` ES (`home-1103.ts`) | Montag (a): „ o de Outlook" raus | 50 → 37 | **−13** | −13 ✓ |
| `#start` EN | Montag (a): „ or Outlook" raus | 50 → 39 | **−11** | −11 ✓ |
| FAQ Q-20 ES (`faq.ts:334`) | Montag (a): Antwort nennt Gmail, bietet das Gespräch an | 51 → 107 | **+56** | +56 ✓ |
| FAQ Q-20 EN | dieselbe | 55 → 115 | **+60** | +60 ✓ |

### 3.1 Die EN-Zahl: ich lag falsch, und wie es sich geklärt hat

Zuerst hatte ich hier **+65** registriert und Redesigns +60 als Abweichung gemeldet: die alte EN-Antwort ist als Zeichenkette 50 Zeichen lang, die neue 115. Redesign widersprach nicht mit einer Rechnung, sondern mit einer **Messung** — Alias 1254, lokal 1314.

Nachgeprüft, und er hat recht: `textChars` misst `textContent`, und `textContent` enthält das serialisierte Markup der `<noscript>`-Rückfallebene **als Text**. In der ausgelieferten `/en/faq` steht die alte Antwort dort als

```
Yes, with your agency&#x27;s mailbox, together with us.
```

Der Apostroph ist eine HTML-Entity und zählt **6 Zeichen statt 1** — die alte Antwort misst also 55, nicht 50. 115 − 55 = **+60**. Registriert ist +60 (Audit 21:2x bestätigt).

**Die Lehre, die über diesen Fall hinausgeht:** eine aus der **Quelle** berechnete Zeichenzahl ist nicht dasselbe wie die gemessene. Wer eine Erwartung aus dem Diff ableitet, muss die Entity-Kodierung mitrechnen. Für den Vergleich selbst ist das harmlos, solange Vorzustand und Messung dieselbe Methode benutzen — genau das erzwingt V-0. Betroffen sind nur vorab aus der Quelle berechnete Werte. Die anderen fünf Einträge enthalten keine zu kodierenden Zeichen, und Redesigns Messung bestätigt sie unabhängig — vier von fünf stimmten auf Anhieb überein, was beide Methoden gegenseitig stützt.

Hier ist eine Messung meiner Rechnung überlegen, und ich sage das deutlich: ich hatte eine Zahl registriert, die aus einer unvollständigen Modellvorstellung meines eigenen Messinstruments kam.

Die übrigen angekündigten Posten sind strukturell und nicht als Zeichenzahl prüfbar: `/es/login` V-7a (F81 nimmt „Crear cuenta", 37 statt 38 Links), `/es/signup` V-7b und V-7d (F81 liefert `/contact`). Ursache in der Quelle bestätigt: `claims.ts` `trialLive` hängt seit `c5b6b2a` am Register statt an der Ansicht, und `trial` wie `publicSignup` stehen auf `"soon"` — die Funktion ist also **tatsächlich falsch**, der Wegfall ist gewollt (F81, mein eigener V-1-Punkt vom 04.12.).

---

## 4 · Der Maßstabsfehler, der vor dem Push geklärt sein muss

Audits W1-Bedingung lautet: „alle 226 Abschnittszahlen und alle 36 h1 **unverändert**" — gegen `3446b18`. Der Montags-Push enthält aber **`c5b6b2a` und `54e5785`**. Gegen `3446b18` gemessen *muss* es Unterschiede geben, nämlich die aus F81, F87 und Montag (a)/(c). **Die Bedingung ist in dieser Form nicht erfüllbar, und das liegt nicht an W1.**

Meine Sonde würde Montag folgerichtig NEIN melden und wegen der zwei nicht zuordenbaren `signup`-Paare zusätzlich V-6 NEIN → Gesamturteil ABBRUCH. Formal richtig, inhaltlich nutzlos: es verschweigt, dass 224 Paare stimmen.

**Vorschlag, der die Absicht erhält** („W1 hat nichts Sichtbares entfernt"), vor der Messung zu entscheiden:

1. **W1s eigener Anteil ist auf der Kennung nicht isoliert messbar.** `c5b6b2a` war nie deployt, also kann ich den Zustand vor W1 nicht auf einer Kennung messen. Das muss offen so stehen, nicht weggerechnet werden.
2. **Was ich messe:** jede Abweichung gegen `3446b18` muss in der **vorab registrierten Erwartungsliste** stehen (§3 dieser Datei, mit meinen nachgerechneten Zahlen). Eine Abweichung außerhalb der Liste ist ein Befund. Das ist ein anderes Kriterium als „unverändert" und muss von Audit vor der Messung so gesetzt werden — sonst entscheide ich nach der Messung, welche Unterschiede erlaubt waren, und genau das ist das leere Bestehen, gegen das der ganze Maßstab gebaut ist.
3. **W1s Isolation trage ich als zwei Belege, die nicht meine Messung sind:** Redesigns Text-Dump `c5b6b2a` vs `54e5785` = 74/74 byteidentisch (seine Messung auf lokalen Bauten) und meine Quellenlesung §1.1 (der einzige Pfad war nie befahren). Beides berichte ich als Belege mit Herkunft, nicht als RV6-Urteil.
4. **Lokal-only-Posten sind eine scharfe Vorhersage, keine Entschuldigung.** Redesign nennt `#behind −76/−71` und `contact −20` als Artefakte der lokalen Umgebung (kein `tel:`, keine Markenzeile ohne `NUOVA_E14_PHONE`). Vorab registriert: **auf der Kennung müssen diese Deltas 0 sein.** Erscheinen sie dort, ist das ein Befund.

---

## 5 · F87 und V-7: kann der Bau sie erfüllen?

- **F87:** `.at-strip` ist nicht umbenannt (Redesigns Meldung, und `globals.css` ist in `3446b18..c5b6b2a` mit 16 Zeilen geändert). Die Quellenlesung sagt: **nichts spricht dagegen**; ob `overflow-x: visible` und `scroll-snap-type: none` tatsächlich greifen und alle 6 Karten im Kasten stehen, ist eine Messung und keine Lesung. F87-6 (Schreibtisch ±2 px) und F87-7 (44 px / 12 px) bleiben die Klauseln, über die ein Bau stolpern kann, der nur die vier genannten erfüllt.
- **V-7:** die Erklärliste liegt vor dem Push (`docs/website_redesign/evidence/w1_1206/v7-erklaerliste-w1.json`). Die 12 Schalter-Links sind erklärbar und preview-only; die Login/Signup-Posten sind strukturell und per Liste **nicht** erklärbar, also werden sie Montag als Befund mit Ursache F81 stehen — vorab angekündigt und hier bestätigt.

---

*RV6 (`nuovasolution-f7`), 06.12.2026. Quellenlesung, kein Urteil. Kein Anwendungscode berührt, kein Push.*

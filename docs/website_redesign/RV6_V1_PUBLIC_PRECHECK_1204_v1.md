# RV6 · Vorabprüfung öffentliche Freigabe V-1 · Fr 04.12.2026

**Auftrag:** Audit an RV6 (04.12., nur lesend, kein Deployment, keine Sonde): (1) alle Schlüssel mit pub-Variante und wo sie erscheinen; (2) jede öffentliche Aussage gegen den Stand „live in Prod" laut `governance/ABSCHLUSSPLAN_ZENTRAL_1105_v1.md`; (3) die Montagspunkte a–d bestätigen oder entkräften. Urteil „V-1 freigabefähig JA/NEIN + Liste".

**Woran diese Prüfung hängt (Quellenbindung):**

| | |
|---|---|
| Gelesener Quellstand | Arbeitsbaum des Website-Repos, Zweig `website_enterprise_redesign` |
| Deckungsgleich mit dem abgenommenen Bau | `git diff 3446b18..HEAD -- lib app components` = **leer**; `git status -- lib app components` = **leer** |
| Heißt | Der Code, den ich hier zitiere, ist zeichengleich mit `3446b18` = `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z` (Seitencode `d55fd22`), der heute 15:0x abgenommenen Vorschau |
| Prod-Stand | Abschlussplan Z. 423–482: **13/35 Themen zu** (1, 2, 3, 4, 6, 7, 8, 12, 14, 16, 17, 19, 34), 22 offen |
| Nicht benutzt | Kein Browser, keine Sonde, kein Deployment-Zugriff — wie beauftragt |

---

## 0 · Urteil

> **V-1 freigabefähig: NEIN.**

Nicht wegen eines Baufehlers in `3446b18` — der Bau ist abgenommen und ich habe ihn heute mit 11/11 bestätigt. Sondern aus drei Gründen, die alle vor der Veröffentlichung liegen:

1. **Die öffentliche Fassung, auf die sich der Auftrag stützt, existiert im Code nicht.** Es gibt keinen Unterschied zwischen Vorschau und öffentlichem Bau. Alle 30+ pub-Varianten sind unerreichbar (§1, §2).
2. **Die Seite sagt öffentlich 17 Funktionen als fertig zu, die in Prod nicht belegt sind** — darunter Outlook, Telefon, Alarm, ein Datensatz je Person, Instagram, Anzeigen-Leads, externe CRMs, Wochenmail und Trend (§3).
3. **`/signup` ist öffentlich erreichbar und zeigt ein echtes Anmeldeformular**, obwohl `publicSignup` im Register „soon" ist, Thema 23 offen ist und `lib/claims.ts:178` selbst festhält, dass `/signup` auf `/contact` führen soll (§5).

Punkt 2 ist **keine Abweichung von einer Owner-Entscheidung**, sondern deren Umsetzung: die Klarstellung vom 20./23.11. verlangt ausdrücklich „keine ausgeblendeten Hauptfunktionen, kein Gate als Startmechanismus". Dieselbe Owner-Zeile (20.11. 16:18, Plan Z. 262) sagt aber auch: *„Fehlt am 04.12. eine wesentliche Funktion: Audit legt Lücke + Termin für den vollständigen Start vor; über einen Teilstart entscheidet nur der Owner."* Genau dieser Fall liegt vor. **Die Entscheidung ist deshalb seine, nicht unsere** — mein NEIN heißt: nicht ohne eine eigene Owner-Zeile, die die Liste aus §3 kennt.

Punkt 1 und Punkt 3 sind dagegen echte Befunde, die unabhängig von jeder Produktentscheidung behoben oder bewusst bestätigt werden müssen.

---

## 1 · Der tragende Befund: es gibt keine öffentliche Fassung

Audits Auftrag nimmt an: *„Die Vorschau zeigt die Zielansicht (ClaimView target); öffentlich erscheinen die pub-Varianten aus lib/claims.ts für alle Schlüssel, die nicht ‚included' sind."*

**Das trifft auf den Code nicht zu.** Vier Stellen schalten die öffentliche Fassung ab, jede für sich ausreichend:

| Stelle | Was dort steht | Folge |
|---|---|---|
| `lib/view-query.ts:16` | `export const VIEW_DEFAULT: ClaimView = "target"` | Die Vorgabe ist die Zielansicht |
| `lib/view.ts:24` | `resolveSwitches()` gibt `view: VIEW_DEFAULT` zurück — **ohne Zweig**, auch für `live === true` | `?view=public` ist stillgelegt; Vorschau und öffentlicher Bau rendern dieselbe Ansicht |
| `lib/claims.ts:91` | `live = (keys, _view) => !ks.some(k => HIDDEN_BOTH.includes(k))` — das `view`-Argument heißt `_view` und wird **nicht gelesen** | Jeder Schlüssel gilt als live, außer `otherLanguages` |
| `lib/claims.ts:80` | `publicShowsAll = () => true` | — |

Daran hängen `shows`, `offered` (:107), `planRowShown` (:170), `plansTableShown` (:172), `trialLive` (:195) und `capabilityVisible` (`capabilities.ts:462`) — alle sind heute konstant wahr.

`HIDDEN_BOTH = ["otherLanguages"]` ist die **einzige** wirksame Ausblendung, und sie wirkt in beiden Ansichten gleich. Zwei Mechanismen schränken außerdem noch echt ein, unabhängig von der Ansicht:

- `channelOn = (key, _view) => isIncluded(key)` (`claims.ts:114`): die Kanalliste ⟦canales⟧ nennt nur `replyWhatsapp` und `replyEmail`. **Webformular, Telefon, Portale/Anzeigen werden in ⟦canales⟧-Sätzen nicht genannt** — in keiner Ansicht. Das ist in Ordnung und bleibt es.
- `publish: "hidden"` (`capabilities.ts`): 5 der 9 Unterseiten werden nicht veröffentlicht (§4 d).

### Was daraus folgt — zwei Richtigstellungen

**(i) Die pub-Varianten sind toter Code.** Jede der in §2 gelisteten Varianten steht in einem Zweig, der nie genommen wird. Auch die vier Flächen, die direkt auf `view === "public"` prüfen, sind unerreichbar: `plans-table.tsx:66` (`repliesRowPublic`), `flow-story.tsx:59` (`answerPublic`), `home-1103.ts:303`, `platform/[slug]/page.tsx:52`.

**(ii) Eine Annahme im Abschlussplan muss korrigiert werden.** Plan Z. 472 hält fest:

> „Register mailboxConnection/oneRecordAcrossChannels bleiben ‚soon': öffentliche Fassung zeigt automatisch ‚Dos, hasta que algo las una'."

Dieser Automatismus existiert nicht. Die pub-Antwort steht in `faq.ts:144` und wird nie gerendert. Öffentlich steht dort die **Zielantwort** (`faq.ts:139–143`), also die Aussage, dass Kanäle zu einem Datensatz zusammenlaufen — während Lead am 03.12. (Plan Z. 419) belegt hat, dass Mail und WhatsApp in Prod **zwei** Leads ergeben. Das ist die direkteste Aussage-gegen-Prod-Abweichung dieser Prüfung und sie ist genau umgekehrt dokumentiert.

---

## 2 · Auftragsfrage (1): Schlüssel mit pub-Variante und ihre Flächen

Vollständige Liste. Spalte „erreichbar" ist überall **nein**, aus §1. ES und EN sind durchweg beide gepflegt (`Record<Locale, string>`), also gilt jede Zeile für beide Sprachen.

### 2.1 Unterseiten `/platform/<slug>` — `lib/content/capabilities.ts`

| Fundstelle | Feld | Schlüssel | Fläche | erreichbar |
|---|---|---|---|---|
| :99 | `leadPublic` | `whatsappOwnNumber` | `/platform/ai-sales-agent` | nein |
| :117 | `scenarioPublic` | `whatsappOwnNumber` | `/platform/ai-sales-agent` | nein |
| :160 | `scenarioPublic` | `whatsappOwnNumber` | `/platform/lead-intelligence` | nein |
| :166 | `fits[].pub` | `whatsappOwnNumber` | `/platform/lead-intelligence` („Gmail y WhatsApp" → „Gmail") | nein |
| :178 | `navLinePublic` | `taskList` | `/platform/crm`, Menü | nein |
| :184 | `h1Public` | `mailboxConnection` | `/platform/crm` (H1!) | nein |
| :206 | `scenarioPublic` | `taskList` | `/platform/crm` | nein |

### 2.2 FAQ — `lib/content/faq.ts`

8 pub-Antworten und 1 pub-Gruppentitel:

| Fundstelle | Schlüssel | erreichbar |
|---|---|---|
| :57 | `mailboxConnection`, `priorityWithReason` | nein |
| :109 | `taskList` | nein |
| :119 | `matching` | nein |
| :144 | `oneRecordAcrossChannels` | nein |
| :190 (`titlePub`) | `plans` | nein |
| :245 | `trial`, `publicSignup` | nein |
| :255 | `mailboxConnection`, `whatsappOwnNumber` | nein |
| :313 | `phoneAssistant` | nein |
| :369 | `adsLeads` | nein |

### 2.3 Plattformkarte — `lib/content/platform-map.ts`

| Fundstelle | Feld | Schlüssel | Fläche | erreichbar |
|---|---|---|---|---|
| :48 | `linePublic` | (Aufgabenzeile „Atender") | `/platform#answer`, Menü | nein |
| :51 | `pub` | `replyEmail`, `mailboxConnection` | `/platform` Eintrag „Email" | nein |
| :54 | `pub` | `crm`, `taskList`, `alert` | `/platform` Eintrag „Paso a una persona" | nein |
| :81 | `pub` | `reportInLogin`, `weeklyEmail` | `/platform` Eintrag „Informes" | nein |

### 2.4 Startseite — `lib/content/home-1103.ts`

| Fundstelle | Feld | Schlüssel | erreichbar |
|---|---|---|---|
| :275/:280 | pub-Liste des Berichtsblocks | `reportTrend`, `adsLeads` | nein |
| :469 | `leadPublic` (Pakete) | `plans` | nein |
| :531 | `repliesRowPublic` | `whatsappOwnNumber` | nein |
| :654 | `linePublic` (Kapitel) | — | nein |
| :657 | Kapitelpunkt `pub: "hide"` | `taskList`, `alert` | nein |
| :17/:25 | Helfer `V()` und `byKey()` | — | nein (jeder Aufruf gibt `target`) |

`:542 titlePublic` ist zeichengleich mit `:541 title`, und die Kapitelpunkte `pub: "same"` (:648, :649, :658, :666, :667) sind ohnehin unterschiedslos — dort geht nichts verloren.

### 2.5 Produktansichten — `components/site/product-views.tsx`

6 unerreichbare Varianten: `firstMessagePublic` (:29), `secondMessagePublic` (:30), `historyRowsPublic` (:51), `historyFootPublic` (:69), `priorityValuePublic` (:73), `channelPublic` (:84). Zusätzlich fällt der Filter `:267` `.filter((_, i) => alert || i !== 2)` nie, weil `alert` wahr ist — die Alarmzeile steht immer im Verlauf.

### 2.6 Die schärfere Teilmenge: gegatete Aussagen **ohne** pub-Ersatz

Diese Stellen hätten in einer wirksamen öffentlichen Fassung **ganz gefehlt**, weil Copy für sie keine öffentliche Fassung geschrieben hat. Heute stehen sie alle in der Zielfassung auf der Seite:

- **FAQ, 12 Fragen ohne pub:** `:72` (`replyOutOfHours`), `:153` (`alert`), `:162` (`taskList`), `:171` (`dailyVoice`), `:181` (`teamRoles`), `:216` (`whatsappOwnNumber`), `:231`/`:237` (`plans`, Abrechnung), `:312`/`:344` (`phoneAssistant`), `:329` (`integrations`), `:335` (`outlook`), `:353` (`instagram`), `:362` (`model3d`).
- **Punkte auf den Unterseiten** (`capabilities.ts:454` filtert `p.keys`): u. a. `:105` „Respuesta por WhatsApp" (`whatsappOwnNumber`), `:108` „Un aviso por email a la persona adecuada" (`alert`).
- **Plattformeinträge ohne pub:** `webform`, `phone` (:52, :53), `hot` (:66), `matching` (:67), `followups` (:68), `daily` (:78), `tasks` (:79), `posts`/`comments` (:91, :92), `ads` (:93), `model3d` (:94).
- **Ganze Flächen:** der Abrechnungsabschnitt auf `/packages` (`packages/page.tsx:58`, `live("plans")`), die erweiterte Berichtsstufe (`example-report-charts.tsx:59`, `live("reportTrend")`), die Anmeldeerstellung (`login/page.tsx:63`) und `/signup` (§5).

---

## 3 · Auftragsfrage (2): verspricht die öffentliche Ansicht etwas, das nicht in Prod belegt ist?

**Ja.** 21 Schlüssel stehen im Register auf „soon" und werden alle öffentlich als fertig dargestellt. Davon sind vier inzwischen gedeckt, 17 nicht. Zuordnung Schlüssel → Thema aus Plan Z. 208–216 und Z. 426–451.

### 3.1 Gedeckt — Register hinkt nur nach (kein Befund für V-1)

| Schlüssel | Thema | Prod-Stand |
|---|---|---|
| `webform` | 34 | **ZU 04.12. 14:16**, T34-PROD-FR, Läufe 246129/246121/246122 |
| `model3d` | 17 | **ZU**; wird als Dienst „por encargo" angeboten (`planCell` → `order`), Unterseite nicht veröffentlicht |
| `taskList` | 32 | In Prod **bestätigt** (F51, `d8090115`, Plan Z. 409) |
| `dailyVoice` | 32 | In Prod **bestätigt** (Morgenbrief 02./03.12., Plan Z. 409) |

→ Empfehlung an Audit/API: diese vier im Register auf „included" nachziehen, damit das Register wieder die Wahrheit sagt. Thema 32 bleibt als Thema offen (`teamRoles`).

### 3.2 Nicht gedeckt — 17 öffentliche Zusagen ohne Prod-Beleg

| Schlüssel | Öffentliche Aussage (Fundstelle, ES) | Thema | Prod-Stand laut Plan |
|---|---|---|---|
| `outlook` | FAQ Q-20: „¿Funciona con Outlook o Microsoft 365?" → **„Sí, con el buzón de tu agencia, junto con nosotros."** (`faq.ts:333–335`) · dazu `home-1103.ts:559` | **5** | Offen, **extern gesperrt**. 03.12.: NDR 550 5.7.708, Versand aus B blockiert; Owner-Entscheidung Mo 07.12. 12:00 |
| `phoneAssistant` | FAQ Q-27: **„Sí. El asistente telefónico atiende la llamada…"** (`faq.ts:339–344`) · Plattformeintrag „Asistente telefónico" (:53) · Paketzeilen Growth/Enterprise | **21** | Offen, **kein Termin**; Thema 18 (Staging) lief erst heute 16:00 |
| `alert` | „Un aviso por email a la persona adecuada cuando una consulta importa." (`capabilities.ts:108`) · Plattformeintrag „Avisos" (:66) · FAQ `:153` · Alarmzeile im Verlauf (`product-views.tsx:267`) | **29** | Offen; F67-STG heute, F67-PROD Mo 12:15 |
| `oneRecordAcrossChannels` | Zielantwort statt „Dos, hasta que algo las una" (`faq.ts:139–144`) · „Paso a una persona" (:54) | **30** | Offen. **Lead 03.12.: Mail + WhatsApp ergeben in Prod zwei Leads** (Z. 419) |
| `matching` | „Inmuebles de tu cartera que encajan con lo que busca el cliente." (`platform-map.ts:67`) · FAQ `:118` · Growth-Paketzeile | **31** | Offen; 04.12. 15:1x O-1/O-2 **NEIN** (F75), Neulauf Mo |
| `followup` | „Un mensaje útil cuando entra algo que encaja…" (`platform-map.ts:68`) · Growth-Paketzeile | **31** | Offen; Prod-Sender inaktiv, hängt an Anwaltstext |
| `whatsappOwnNumber` | „Respuesta por WhatsApp, con el número de tu agencia." (`platform-map.ts:50`) · `capabilities.ts:105` · FAQ `:216` | **20** | Offen, **extern (Meta/Alta)**, Status unbekannt |
| `mailboxConnection` | „Conectamos contigo tu buzón de Gmail o de Outlook." (`home-1103.ts:559`) · Tabellenzeile „Conexión con el correo de tu agencia" in **allen drei** Paketen · `/platform/crm` H1 | **23**/**24** | Offen; Selbsttest „fremde Agentur verbindet eigenes Postfach ohne Hilfe" (Z. 401) steht aus |
| `instagram` | FAQ Q-28 · „Publicaciones en Instagram", „Comentarios y mensajes" (`platform-map.ts:91, 92`) · Enterprise-Zeile | **25** | Offen; echter Beitrag erst Mi 09.12. |
| `adsLeads` | „Recoge los leads de los anuncios que ya tienes." (`platform-map.ts:93`) · Zielantwort FAQ `:367` statt pub `:369` · Berichtsliste | **26** | Offen, **kein Prod-Termin**; Google hat nie selbst einen Lead geliefert |
| `integrations` | FAQ Q-19: „…vemos contigo cómo conectarlo." (`faq.ts:326–329`) · Tabellenzeile „Conexión con tu CRM" in allen drei Paketen | **35** | Offen, **Partner-Konten**, Status unbekannt, kein Termin |
| `weeklyEmail` | „…y un resumen semanal por email." (`platform-map.ts:81`) · Tabellenzeile in allen drei Paketen | **33** | Offen; hängt an echter Pilotagentur |
| `reportTrend` | Erweiterte Berichtsstufe wird gezeigt (`example-report-charts.tsx:59`) · Growth/Enterprise-Zeile | **33** | Offen; Zeile T33-E2E3-STG fehlt |
| `teamRoles` | FAQ `:181` (Zielantwort) | **32** | Offen; TEAMROLES-PROD heute 11:45–12:30 |
| `plans` | **Ganzer Abrechnungsabschnitt auf `/packages`** mit 4 Zahlschritten und `checkoutNote` (`packages/page.tsx:58–75`) · Paketnamen und Vergleichstabelle | **22** | Offen; **Owner-Entscheidung ZAHLUNG offen, kein Termin**; „production has no billing part" (Kommentar `:57`) |
| `trial` | „14 días gratis, sin tarjeta." an mehreren Stellen (`claims.ts:187`, `brief-1120.ts:40/109/110`, `home-1103.ts:487`) | **23** | Offen; Thema-23-Liste heute erst auf Staging |
| `publicSignup` | **`/signup` mit echtem Formular, verlinkt aus `/login`** (§5) | **23** | Offen; öffentliche Anmeldung nicht freigegeben |

### 3.3 Was dabei ausdrücklich in Ordnung ist

Damit die Liste nicht länger wirkt als sie ist — diese Dinge habe ich geprüft und sie sind **nicht** zu beanstanden:

- **Kanalsätze** (⟦canales⟧) nennen nur WhatsApp und Email, weil `channelOn` auf `isIncluded` prüft und damit ansichtsunabhängig greift. Kein „teléfono"/„portales" in einem Kanalsatz.
- **`otherLanguages`** ist über `HIDDEN_BOTH` sauber aus beiden Ansichten heraus (Thema 11 offen) — die einzige Ausblendung, die funktioniert.
- **Keine Preise, keine erfundenen Zahlen, keine Testimonials**: `behind.pilot` (`home-1103.ts:627`) sagt ausdrücklich, dass es keine Logos, Testimonials und Ergebniszahlen gibt, weil noch keine echt sind.
- **`/example-report`** rendert `ctaLinePublic` **unbedingt** (`example-report/page.tsx:69`): „Acceso por invitación…" — die ehrliche Fassung steht dort ungegatet. Gut.
- **`/signup` ist nicht indexiert** (`robots: { index: false }`, `signup/page.tsx:17`) und nicht im Menü — das mindert §5, hebt es aber nicht auf.
- **Sprachpräfix der Ersatzziele** ist korrekt: `platform/page.tsx:34` `hrefOf` setzt `/#functions` auf `${localePath(locale)}#functions`. Hier ist kein Fehler, obwohl die Form danach aussieht.

---

## 4 · Auftragsfrage (3): die Montagspunkte

### (a) `home-1103.ts:559` „Gmail o de Outlook" ungeschaltet — **BESTÄTIGT, und weiter als gemeldet**

```ts
small: T("Conectamos contigo tu buzón de Gmail o de Outlook.", "We connect your Gmail or Outlook mailbox with you."), // K-6
```

Das Feld hat **kein** `keys` und steht in keinem gegateten Zweig — es erscheint also immer. Register: `outlook: "soon"`, Thema 5 offen und extern gesperrt.

Zwei Präzisierungen:

1. **Es ist nicht der Schlussblock.** `:559` gehört zum Schritte-Block „Cómo empezar con Essential" (`:541`–`:559`), zusammen mit `:558` „¿Growth o Enterprise?…". Der Schlussblock ist `home1103.close` (`:612`–`:618`) und trägt `small` = „Sin tarjeta. Las condiciones, por escrito." — in allen sechs von mir gemessenen Zeilen, auf beiden Bauten. **K-21 ist von (a) unberührt.**
2. **Die gewichtigere Stelle ist die FAQ, nicht `:559`.** `faq.ts:333–335` beantwortet „¿Funciona con Outlook o Microsoft 365?" mit **„Sí"** und hat **keine pub-Variante** — in einer wirksamen öffentlichen Fassung wäre die Frage ganz entfallen. Ein Satz über eine Verbindung, die wir gemeinsam herstellen, ist etwas anderes als ein klares „Sí" auf die direkte Frage. Wer (a) anfasst, muss `faq.ts:335` mitnehmen.

Nicht mehr vorhanden: `⟦outlook⟧` steht seit K-20 in keinem Tabellenzeilennamen mehr, der Platzhalterersatz in `home-1103.ts:528` läuft also leer. Outlook erscheint **nicht** in der Pakettabelle.

### (b) `.closing-line` Höhe 0 am Handy — **ENTKRÄFTET. Der Fehler war meiner.**

Der Schlussblock trägt am Telefon **sehr wohl** eine Unterzeile. Es gibt **zwei** `.closing-line`-Elemente (`components/home/trust-faq.tsx:99–100`):

```tsx
<p className="closing-line m-hide">{l(c.line(view))}</p>
<p className="m-only closing-line" data-phone-core="close">{l(core.close.proof)}</p>
```

- Element 1 (Desktop): „Te enseñamos el sistema, lo preparamos contigo y lo usas en tu agencia con nosotros al lado. Todo por escrito." — `.m-hide` ist bei ≤ 639 px `display: none !important` (`globals.css:1684`).
- Element 2 (Telefon): „Lo preparamos contigo y lo usas con nosotros al lado." (`home-1103.ts:458`, K-7) — `.m-only` ist bei ≤ 639 px `display: block` (`globals.css:1877`, eigene Regel `.closing .m-only.closing-line`).

Meine Sonde las `p.querySelector(".closing-line")` (`checks/base9fcddb4.mjs:145`, benutzt in `:157`) und griff damit **immer das erste** Element. Bei 1366 war das das richtige, sichtbare (h = 51). Bei 360/390 war es das absichtlich versteckte (h = 0). Ich habe daraus „der Schlussblock trägt am Telefon keine Unterzeile" geschlossen — **das ist falsch**, und es ist mein Selektor, nicht die Seite. Redesigns eigene Sonde hat es richtig gemacht: `evidence/k20-k21-probe.mjs:38` nimmt `.closing-line:not(.m-only)` mit Rückfall auf `.closing-line.m-only`.

Folgen:

- **Kein Urteil kippt.** Der Maßstab (`REVIEWER_K20_K21_MASSSTAB_1204_v1.md`, K-2) hatte `.closing-line` bei 360/390 ausdrücklich **aus der Wertung** genommen und nur bei 1366 gewertet — dort stimmt die Messung. K-21 c und d bleiben JA, ±0,00 px bleibt ±0,00 px.
- **Montagspunkt (b) ist zu streichen.** Redesign und Copy haben hier nichts zu tun.
- **Ich korrigiere zwei meiner eigenen Dokumente** (siehe §7).

### (c) Paketseite: Satz doppelt — **BESTÄTIGT, mit Mechanismus**

Kein wörtliches Duplikat, sondern zwei Sätze mit demselben Inhalt auf derselben Seite. Auf `/packages` am Desktop (≥ 640 px) erscheinen:

| # | Text (ES) | Fundstelle | Weg |
|---|---|---|---|
| 1 | „Essential se prueba gratis 14 días, sin tarjeta. **Growth empieza con una demo y Enterprise, con una conversación.**" | `brief-1120.ts:109` | `plans-table.tsx:110` (`.m-hide`) |
| 2 | „**¿Growth o Enterprise? Te los enseñamos en una demo o en una conversación.**" | `home-1103.ts:558` | — |
| 3 | „**14 días gratis, sin tarjeta.**" | `claims.ts:187` via `entry.line` | `packages/page.tsx:111` |

→ Die Growth-demo/Enterprise-conversación-Aussage steht **zweimal** (1 und 2), „14 días … sin tarjeta" ebenfalls **zweimal** (1 und 3).

Am Telefon (≤ 639 px) greift statt 1 die Kurzform `brief-1120.ts:110` „14 días gratis con Essential, sin tarjeta." — dann steht „14 días … sin tarjeta" immer noch zweimal (mit 3), Growth/Enterprise nur einmal.

**Einschränkung:** Ob Satz 2 auf `/packages` tatsächlich gerendert wird, hängt daran, wo `home-1103.ts:558` eingebunden ist; `packages/page.tsx:106` rendert `c.line(s.view)` aus `home1103.**close**` (`:615`), also „Te enseñamos el sistema…" — **nicht** `:558`. Satz 2 kommt damit aus dem Schritte-Block, den `/packages` nicht selbst einbindet. **Für `/packages` belegt ist deshalb nur die Doppelung „14 días … sin tarjeta" (1 + 3); die Growth/Enterprise-Doppelung ist auf der Startseite zu prüfen, nicht hier.** Das kann ich ohne Sonde nicht weiter auflösen — gemessen habe ich es nicht.

### (d) Plattformeinträge ohne Unterseite — **BESTÄTIGT, und weiter als gemeldet; aber so gebaut**

Nur **4 von 9** Fähigkeiten sind veröffentlicht (`capabilities.ts`, `publish`):

| veröffentlicht (`live`) | verborgen (`hidden`) |
|---|---|
| `ai-sales-agent` (:87), `lead-intelligence` (:133), `crm` (:174), `daily-assistant` (:253) | `property-matching` (:219), `voice` (:299), `social-growth` (:329), `lead-acquisition` (:364), `property-experience` (:398) |

`entryHref` (`platform-map.ts:120–124`) nimmt die Unterseite nur, wenn `publishedCapability(slug)` sie liefert. Damit fallen **10 von 14** Einträgen auf einen Anker der Startseite zurück:

| Eintrag | genannter `slug` | Ziel |
|---|---|---|
| Instagram-Beiträge (:91) | `social-growth` (verborgen) | `/es#functions` |
| Kommentare und Nachrichten (:92) | `social-growth` (verborgen) | `/es#functions` |
| Leads de anuncios (:93) | `lead-acquisition` (verborgen) | `/es#functions` |
| Propuestas de inmuebles (:67) | — | `/es#functions` |
| Visualización 3D (:94) | `property-experience` (verborgen) | `/es#model-3d` |
| Avisos (:66), Seguimientos (:68) | — | `/es#functions` |
| Formularios web (:52), Asistente telefónico (:53) | — | `/es#demo` |
| Informes (:81) | — | `/es#report` |

Audit nennt vier; es sind zehn. **Ein Fehler ist es aber nicht:** der Kopfkommentar von `platform-map.ts` (Z. 9–10) legt genau dieses Verhalten fest — „to its own page where one exists, otherwise to the chapter of the home page story or the section that shows it". Das Sprachpräfix stimmt (§3.3). Die fünf verborgenen Unterseiten antworten mit 404, werden aber von nirgends verlinkt — kein toter Link.

Zu prüfen bleibt allein die **inhaltliche** Frage, nicht die technische: `#functions` sammelt sechs verschiedene Einträge auf einem Anker. Ob ein Besucher, der auf „Propuestas de inmuebles" klickt, dort die Propuestas findet, ist eine Copy-/Redesign-Frage und keine, die ich ohne Sonde beantworten kann.

### (e) Audits fünfter Punkt (Plan Z. 472), im Auftrag an mich nicht enthalten

Owner-Entscheidung Enterprise-Umfang: `claims.ts:140` gibt `instagram` als `plans: E` — Enterprise hat damit **genau einen** eigenen Unterschied gegenüber Growth. Das deckt sich mit dem Befund von Audit selbst vom 20.11. (Plan Z. 259): „Enterprise hat im Register nur instagram als eigene Zeile → Copy + API müssen 2–3 belegbare Enterprise-Unterschiede liefern." Stand heute unverändert. Bleibt offen, gehört Copy/API/Owner.

---

## 5 · Zusätzlich, nicht beauftragt, aber zu wichtig zum Weglassen: `/signup`

`lib/claims.ts:178` hält die Owner-Entscheidung vom 13.11. fest:

> „‚Solicitar una demo', ‚Reservar una demo' und ‚14 días' verlassen die Seite; **/signup und /trial führen auf /contact**."

Die Schutzzeile dafür steht in `app/[locale]/signup/page.tsx:23`:

```ts
if (!trialLive(resolveSwitches().view)) redirect(localePath(locale, "/contact"));
```

`trialLive = (view) => live(["trial", "publicSignup"], view)` (`claims.ts:195`) ist heute **wahr** — die Umleitung greift **nie**. `/es/signup` und `/en/signup` rendern stattdessen `<SignupForm>` (`:47`), ein echtes Anmeldeformular.

Erreichbar ist es nicht nur per direkter Adresse: `app/[locale]/login/page.tsx:63` übergibt `showCreate={trialLive(...)}` = wahr, und `auth-forms.tsx:429–432` rendert daraufhin „¿No tienes cuenta? **Crear cuenta**" mit Link auf `/signup`. Der Weg `/login → /signup → Konto anlegen` ist damit öffentlich offen.

Dem stehen gegenüber: `publicSignup: "soon"` („public registration — not released (owner's registration line + new site live)", `claims.ts:68`), Thema 23 offen ohne Prod-Termin, und die Anspruchslinie vom 02.11. im Kopf von `claims.ts` (Z. 9): **„no public sign-up promise"**.

**Das ist keine Produktentscheidung, die hier umgesetzt wird — es ist das Gegenteil der dokumentierten Entscheidung**, und es ist eine Folge der Gate-Entfernung vom 23.11., nicht ihrer Absicht. Gemindert durch `robots: index: false` und das Fehlen im Menü, aber nicht aufgehoben.

---

## 6 · Was diese Prüfung nicht trägt

Nach meiner eigenen Abbruchregel sage ich offen, was hier **nicht** bewiesen ist:

1. **Dies ist eine Quellenlesung, keine Messung.** Auftrag war „nur lesen, kein Deployment". Jede Aussage über eine Fläche heißt „die Quelle sagt", nicht „die Seite zeigte". Belegt ist nur, dass die gelesene Quelle zeichengleich mit dem abgenommenen Bau ist (Kopf dieses Berichts).
2. **`/packages`, `/platform`, `/platform/<slug>`, `/faq`, `/signup`, `/login` habe ich nie auf einem Deployment gemessen** — an keinem Tag, in keiner Breite, in keiner Sprache. Meine gesamte Messerfahrung betrifft die Startseite. Die Zahlen aus §4 b und c zur Startseite stammen aus `checks/base-3446b18.json` und `base-9fcddb4.json`; alles andere ist gelesen.
3. **§4 c ist nur zur Hälfte auflösbar** (siehe dort): für `/packages` belegt ist eine Doppelung, nicht zwei.
4. **Die Zuordnung Schlüssel → Thema** stammt aus dem Abschlussplan (Z. 208–216, 426–451) und nicht aus einer eigenen Prüfung der Prod-Läufe. Wo ein Thema mehrere Schlüssel trägt (23, 31, 32, 33), habe ich das Thema als offen gewertet, solange der Plan es offen führt.
5. **Ich habe keine Vollständigkeit der Flächen geprüft.** Ich bin von `claims.ts` und den `live(...)`-Aufrufen ausgegangen (ein Durchlauf über `*.ts*`). Eine Aussage, die ohne Schlüsselbindung irgendwo im Text steht — wie `home-1103.ts:559` —, findet dieses Verfahren nur zufällig. Für eine belastbare Aussage „die Seite verspricht nichts weiter" bräuchte es den gelesenen Seitentext aller Seiten, ES und EN, nach dem Reveal. Das ist eine Messung und war heute nicht beauftragt.

---

## 7 · Korrektur an meinen eigenen Dokumenten von heute

Aus §4 b folgt, dass zwei meiner Zeilen falsch sind. Ich lasse sie stehen und schreibe die Korrektur dazu, statt sie zu überschreiben:

| Dokument | Zeile | Falsch | Richtig |
|---|---|---|---|
| `REVIEWER_K20_K21_MASSSTAB_1204_v1.md` | :90 | „Der Schlussblock trägt auf dem Telefon keine Unterzeile" | Er trägt eine eigene, kürzere (`core.close.proof`, K-7). Höhe 0 hat nur das Desktop-Element `.closing-line.m-hide` |
| `REVIEWER_K20_K21_URTEIL_1204_3446b18_v1.md` | :49 | dieselbe Aussage | dieselbe Korrektur |

Die gewerteten Zellen sind nicht betroffen: K-2 des Maßstabs hatte `.closing-line` bei 360/390 ausdrücklich nicht gewertet. **Elf von elf JA zu `3446b18` bleiben unverändert.**

Instrumentenlehre daraus, vierte dieser Art heute: **`querySelector` auf eine Klasse, die mehrfach vorkommt, ist keine Messung, sondern eine Annahme.** Wo eine Klasse in einer Breitenvariante doppelt vergeben ist (`m-hide` / `m-only`), muss die Sonde beide Treffer zählen und sagen, welchen sie nimmt — oder sie berichtet die Zeile als nicht gemessen. Das gehört in jede künftige Sondendatei, nicht nur in diesen Bericht.

---

## 8 · Was ich Audit empfehle

Keine Entscheidung von mir — die drei Dinge, die ich an Audits Stelle vor eine Owner-Zeile legen würde:

1. **§1 und §5 sind unabhängig von jeder Produktentscheidung zu klären.** Entweder die pub-Varianten werden gelöscht (dann ist der Code ehrlich und `claims.ts` beschreibt, was er tut), oder `view` wird wieder wirksam (dann ist die öffentliche Fassung wieder ein Werkzeug). Der Zwischenzustand — 30+ gepflegte Varianten, die nie erscheinen — führt jeden in die Irre, der ihn liest; Plan Z. 472 ist der Beweis dafür. `/signup` gehört in jedem Fall wieder hinter die Umleitung, bis Thema 23 zu ist.
2. **Die Liste aus §3.2 gehört in die Owner-Zeile, nicht in die Fußnote.** Die Owner-Zeile vom 20.11. 16:18 verlangt bei fehlender wesentlicher Funktion „Lücke + Termin". 17 Schlüssel über 14 offene Themen, davon 4 extern gesperrt (5, 20, 25/27, 35) — das ist die Lücke. Mit Terminen aus dem Plan: frühestens nach Thema 25 (Mi 09.12.), mit Meta und CRMs ohne Termin.
3. **Vier Register-Zeilen nachziehen** (§3.1), damit das Register nicht gegen Prod steht: `webform`, `model3d`, `taskList`, `dailyVoice`.

Und eine Bitte in eigener Sache: wenn V-1 näher kommt, braucht die öffentliche Freigabe **eine Messung auf dem Deployment über alle Seiten**, nicht nur über die Startseite (§6.2). Diese Lesung hier ist eine Vorabprüfung und kein Urteil im Sinne meiner übrigen Berichte.

---

*RV6 (`nuovasolution-d6`), 04.12.2026. Nur lesend. Kein Anwendungscode geändert, keine Sonde gelaufen, kein Deployment berührt.*

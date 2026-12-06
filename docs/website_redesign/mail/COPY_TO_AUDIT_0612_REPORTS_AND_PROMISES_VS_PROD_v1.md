# Copy to Audit · Sun 06.12.2026 · What the website says about reports per plan, and where its promises go beyond Prod

**Status:** editorial and technical check, not a legal approval. Source reading only, on branch `website_enterprise_redesign` (working tree of 06.12.).
- Nothing changed on the website.
- No package text changed (the owner's correction ae11d96b: the package decision is paused).
- Nothing in n8n opened.

**Orders:**
- Audit 06.12. 16:0x (points 3 and 4);
- the owner's correction ae11d96b (reports: "was Essential gegenüber Growth erhält und was davon bereits nachweislich in Prod funktioniert").

**Prod basis:**
- The register `lib/claims.ts:34-67` (API's record, with its notes per key).
- Audit's message of 06.12.: Social, the form reply and the phone in English are staging only.
- **Copy has no Prod proof of its own.** Wherever a row says "in Prod", it means the register says "included". The proof itself lies with API and Audit.

---

## A. Reports: the exact website sentences, per plan

### A1. The plans table (home page and /packages)

The rows are in `lib/content/home-1103.ts:489-491`. The columns come from `lib/claims.ts:142-144`.

| Row (ES / EN) | Essential | Growth | Enterprise | Register |
|---|---|---|---|---|
| "Informe en el acceso de tu agencia" / "Report in your agency's login" (`:489`) | ✓ | ✓ | ✓ | `reportInLogin` = included ("report access in prod") |
| "Resumen semanal por email" / "Weekly e-mail summary" (`:490`) | ✓ | ✓ | ✓ | `weeklyEmail` = **soon** ("W44: own agency only") |
| "Informe ampliado: evolución, canales y conclusiones" / "Extended report: trend, channels and insights" (`:491`) | – | ✓ | ✓ | `reportTrend` = **soon** ("extended tier empty in prod: the trend, the channels and the insights") |

### A2. The plan cards and plan lines

| Plan | Sentence | File:line |
|---|---|---|
| Essential | "Cada semana, un informe con lo que entró y lo que sigue abierto." / "Every week, a report on what came in and what is still open." | `lib/content/brief-1120.ts:82` |
| Essential | "Respuestas, fichas e informe para un equipo pequeño." / "Replies, records and report for a small team." | `lib/content/home-1103.ts:449` |
| Growth | **no report sentence.** The card says "Todo lo de Essential, y además:" and lists tasks, matching and follow-up. | `brief-1120.ts:76`, `:84-88` |
| Enterprise | **no report sentence.** "Todo lo de Growth, y además:" with the seats and social media. | `brief-1120.ts:76`, `:89-93` |

**So the only place that says what Growth gets beyond Essential is the table row's name: "evolución, canales y conclusiones".** No sentence on the website explains it, and Enterprise adds nothing to the reports.

### A3. What the code counts as "extended"

The code defines the split; the website does not say it in words. The comment is in `components/report/example-report-charts.tsx:19` and `lib/content/example-report.ts:9`.

| Part of the report | Essential (basic) | Growth (extended, `reportTrend`) |
|---|---|---|
| Four figures: received, answered, viewings asked for (with agreed), waiting for a person (`example-report.ts:31-36`) | ✓ | ✓ |
| Funnel steps, open cases, next steps | ✓ | ✓ |
| Trend over four weeks (`:38-44`) | – | ✓ |
| By channel (`:45`) | – | ✓ |
| Insights: top channel, peak hour, enquiry to viewing in % (`home-1103.ts:290-297`) | – | ✓ |
| Hour of arrival (`example-report.ts:50-53`), funnel rates | – | ✓ |

### A4. Sentences that promise the extended part to every plan

These name no plan, so the reader takes them as true for Essential too. They contradict A1 and A3.

| Sentence | File:line | Why it contradicts |
|---|---|---|
| "Qué entró, **de dónde llegó** y qué sigue abierto, para decidir dónde poner tu tiempo." | `home-1103.ts:100` (bound to `reportInLogin`, every plan) | "de dónde llegó" is the channel view, which is extended |
| "Del informe: consultas con la oficina cerrada, **canales** y visitas acordadas." | `home-1103.ts:426` | channels and the closed-office trend are extended |
| Section "Dónde está tu potencial": "Cada semana, el informe te enseña qué se atendió, qué sigue abierto y **dónde puedes crecer**." The cards say "WhatsApp · 10 de 25 es tu canal más fuerte" and "Portales y anuncios · 4 de 25" | `home-1103.ts:255-263` | the cards are channel insights (extended), shown with no plan mark |
| "El **informe completo** en tu acceso de agencia y un resumen semanal por email." | `platform-map.ts:78` (keys `reportInLogin`, `weeklyEmail`) | "completo" for every plan, while Essential gets the basic part |
| "Así es el informe semanal de NuovaSolution …", the /example-report page with trend, channels, insights and hours | `example-report.ts:29`; `example-report-charts.tsx:59` (`live("reportTrend")` is always true since 23.11.) | the example shows the Growth report as "the" report, with no plan mark |

Sentences that hold for every plan: "Cada lunes ves qué entró, qué sigue abierto y qué hacer esta semana." with the chip "Todos los planes" (`strengths.ts:41`), and "el lunes ves la semana en un informe" (`agency-tasks.ts:55-56`).

### A5. Prod status, as far as Copy can see it

| Part | Register | What Copy can say |
|---|---|---|
| The report in the agency's login (basic) | included | the register says Prod; the proof is with API |
| Weekly e-mail | soon | own agency only (W44) |
| Extended report (trend, channels, insights) | soon | "extended tier empty in prod" |

**Copy's recommendation for the owner's question:**
1. API or Daily shows the owner **one real report** from Prod, the basic part as an agency gets it. The owner asked for that in ae11d96b.
2. Next to it goes the example report with the A3 split, so the owner sees what Growth would add.
3. Until the extended part is proven in Prod, the difference between Essential and Growth on reports is a promise without proof. That is the same point as the owner's "nicht ausreichend belegt".
4. Copy writes the sentence that explains the split once the owner has decided the package question. The sentence would say what Essential sees and what Growth adds. Writing it now would mean changing package texts while the decision is paused.

---

## B. Promises vs Prod: deviations

**Read first:**
- The preview shows the finished product by the owner's own line (V-1 = A, 23.11.; W1). So every row below is **as intended for the preview** and a **deviation for the public release**.
- Copy changes none of these texts without the owner's line.
- The list overlaps Audit's register `governance/WEBSITE_VERSPRECHEN_REGISTER_1120_v1.md`. It adds the exact places and the three cases Audit named.

### B1. The three cases Audit named

| # | Function (key) | Prod per Audit / register | Where the website states it as working (examples, ES) |
|---|---|---|---|
| 1 | **Social / Instagram** (`instagram`) | staging, never published at Meta | home scene "Publicar en Instagram: Preparas la publicación … y sale cuando tú la apruebas." (`home-1103.ts:99`, scene `:230-231`); plans row "Publicar en Instagram" (`:482`, Enterprise ✓); FAQ Q-28 "No lo gestiona solo: preparas la publicación … y sale en tu cuenta cuando tú la apruebas." (`faq.ts:331-336`); platform rows "Publicaciones en Instagram", "Comentarios y mensajes" (`platform-map.ts:88-89`); Enterprise card "Clientes nuevos desde tus redes sociales." (`brief-1120.ts:92`); "su publicación para redes espera tu visto bueno" (`strengths.ts:60`); chip "redes sociales en Enterprise" (`strengths.ts:27`); task card "De un comentario, un anuncio o un formulario a una consulta" (`agency-tasks.ts:41`); the hero's "capta clientes" (key list `brief-1120.ts:36`). **Inconsistent:** the hidden page `/platform/social-growth` says "Todavía no se ofrece" (`capabilities.ts:300-308`), while `platform-map.ts:88-89` link to it. |
| 2 | **Automatic reply to the web form** (`webform`) | staging (FORMULAR-ANTWORT = JA, Lead builds; Prod: alert + task only) | the demonstration's form run with "Respuesta por email · martes 11:33" and the reply (`home-demo.ts:238-241`); task card "Pide valoración · respondida" (`agency-tasks.ts:42`); "Lo que entra por tu web se trata como una consulta más." (`platform-map.ts:49`); **the example report counts all 25 as "Respondidas: con una respuesta automática en español, al llegar"**, 3 of them from the web form, 2 by phone and 4 from portals (`home-1103.ts:280-285`, `:303`; `example-report.ts:33`). |
| 3 | **Phone assistant** (`phoneAssistant`) | staging prototype; per Audit **English only** | the demonstration's call **in Spanish**, with the record "Idioma: español" (`home-demo.ts:260-293`); "WhatsApp, email y teléfono: cada consulta recibe respuesta" (`agency-tasks.ts:33`); FAQ Q-27 "Sí. El asistente telefónico atiende la llamada …" (`faq.ts:322-327`); FAQ Q-46 "en el teléfono, dirige el asistente" (`faq.ts:292-295`); "Atiende el teléfono por ti" with the chip "Desde Growth" (`strengths.ts:36`), "11:39 llamada atendida" (`:57`); plans row "Asistente telefónico" (`home-1103.ts:481`, Growth/Enterprise ✓); platform row (`platform-map.ts:50`). **Twice off:** not in Prod, and the language shown (Spanish) is not the staging language (English). |

### B2. The other functions the register marks "soon", shown as working

| Function (key) | Register note | Main places on the website |
|---|---|---|
| Alert to the right person (`alert`) | held back in Prod (HA1) | FAQ home "¿Avisa a mi equipo? Sí. … avisa por email a la persona que toca" (`home-1103.ts:557`); plans row (`:486`); `faq.ts:141`; `platform-map.ts:51`, `:63`; `agency-tasks.ts:74` |
| Agency's own WhatsApp number (`whatsappOwnNumber`) | multi-agency path not passed | "Respuesta por WhatsApp, con el número de tu agencia." (`platform-map.ts:47`); plans row (`home-1103.ts:480`); `faq.ts:202`, `:238` |
| Connecting the agency's mailbox (`mailboxConnection`) | not proven for a new agency (A12) | plans row (`home-1103.ts:478`); "Conecta tu buzón y tu WhatsApp." (`:514`); `platform-map.ts:48`; `faq.ts:49`, `:238` |
| One record per person across channels (`oneRecordAcrossChannels`) | Lead's proof + V3-DEPLOY | plans row (`home-1103.ts:485`); `faq.ts:132` |
| Task list, "¿Qué tengo hoy?" (`taskList`), staff voice (`dailyVoice`) | Release U | Growth card (`brief-1120.ts:85`); plans row (`home-1103.ts:487`); `strengths.ts:25`, `:38`, `:56`; `agency-tasks.ts:53-56`; `faq.ts:150`, `:159`; `platform-map.ts:51`, `:75-76` |
| Matching (`matching`) | pm_certified = false | Growth card (`brief-1120.ts:86`); plans row (`home-1103.ts:488`); `home-1103.ts:97`; `strengths.ts:30-32`, `:60`; `faq.ts:109`; `platform-map.ts:64` |
| Follow-up (`followup`) | Prod sender inactive | Growth card (`brief-1120.ts:87`); `home-1103.ts:98`; `strengths.ts:30-32`, `:61`; `platform-map.ts:65` |
| Weekly e-mail (`weeklyEmail`), extended report (`reportTrend`) | see A5 | see A1-A4 |
| Portals and ads (`adsLeads`) | staging, no real delivery | plans row (`home-1103.ts:494`); report "Portales y anuncios · 4 de 25" (`:263`, `:285`); `faq.ts:351`; `platform-map.ts:90`; `agency-tasks.ts:39-41` |
| Team members with roles (`teamRoles`) | no invite path | Enterprise card "Hasta {n} personas en la cuenta" (`brief-1120.ts:91`); `faq.ts:169` |
| CRM integrations (`integrations`), Outlook (`outlook`) | not in Prod | plans row "Conexión con tu CRM" (`home-1103.ts:493`); FAQ `faq.ts:311`. Outlook was already taken off the page (`d020f99` §3a). |
| Plans and billing (`plans`), trial and sign-up (`trial`, `publicSignup`) | no package system in Prod; sign-up not released | the plans table itself (`home-1103.ts:437-495`); "Prueba Essential gratis · 14 días" everywhere (`claims.ts:175-181`); `faq.ts:174`, `:216`, `:222`, `:229`. The 14-day trial is the owner's Q-2 decision; it is "activated on request", not self-serve. |
| 3D (`model3d`) | T6 not accepted | marked "Opcional / se contrata aparte" (`home-1103.ts:467`, `:473`); offered by request form (`brief-1120.ts:128`) |

### B3. What Copy proposes, without changing anything now

- **For the preview (V-1 = A):** nothing changes. These are the launch points Audit already keeps.
- **For the public release:** each row needs either its Prod proof (then it stays as is) or a sentence the owner releases (then Copy writes it).
  - The model is the Outlook case (`d020f99` §3a): name only what works, add no "pronto".
  - Copy delivers those sentences row by row on the owner's request. It does not pre-write them for the whole site.
- **The three most visible for a first paying agency:**
  1. The example report's "Respondidas 25 de 25 … automática" counts web form, phone and portals as answered (B1 #2). A real agency will see other numbers.
  2. The phone demonstration in Spanish (B1 #3).
  3. "¿Avisa a mi equipo? Sí." (B2, `alert`).

---

## Open
- Owner: the package decision (paused), then the report split sentence (A, point 4).
- API / Daily: one real report from Prod for the owner (A5).
- Audit: whether this list becomes part of the register file, and which rows the first agency needs proven.

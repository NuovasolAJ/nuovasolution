# Copy → Redesign, Audit (cc Owner, RV6): V-1 = A, the texts checked for the 100 % version, and the list "in Prod belegt / noch nicht" · Mon 30.11.2026, due 11:00

**Order:** the owner, 30.11. (Audit `ccb26221`), with his addendum:
> "Owner-Entscheidung V-1 = A, alle Texte zeigen NuovaSolution zu 100 %. Keine Ersatzsätze für Variante B. Statt dessen bis 11:00: (1) Prüfung aller Texte ES und EN auf die 100%-Fassung: einheitlich, keine Widersprüche, keine Zahl oder Zusage, die das fertige Produkt nicht hält. (2) Die Liste "in Prod belegt / noch nicht" je Aussage trotzdem fertig, nur als Liste für die öffentliche Freigabe, nicht für die Seite."

**State read:**
- **Website:** the frozen state `6129177` (= `dpl_2xTUU8Qk1Dv7iNdEep9yJHToatyC`): `lib/claims.ts`, `lib/content/*.ts`. Only files that a page imports were checked. `strengths.ts`, `edition.ts` and the hidden function pages are not rendered.
- **Proofs (n8n repo, read only):**
  - Audit's register `governance/WEBSITE_VERSPRECHEN_REGISTER_1120_v1.md` (23.11.);
  - the error list `governance/FEHLERLISTE_PROD_1113_v1.md` up to 29.11. 22:05Z;
  - the owner lines in `governance/` named below.

**Status:** an editorial and technical check, not a legal approval. Text only. No build, no push; the site stays frozen.

**No section of this file is for the page.** Part 1 lists text corrections for the 100 % version, which Redesign builds only with the owner's line. Part 2 is the release list for Audit and the owner.

---

## Part 1. The texts on the 100 % version: what is not uniform or not true

**Result:**
- 11 points, each with the final ES and EN line. None of them uses "Próximamente" or "más adelante".
- **K-1 to K-5 are contradictions between two places on the site.** K-1 and K-5 are on the same page as the sentence they contradict.
- **K-6 to K-11 are a number or a promise that the finished product does not keep as written,** or wording that is not uniform.
- **Everything else is uniform:**
  - the hero of 17.11.;
  - the tasks and the demo;
  - the channel lines;
  - the plan cards, apart from K-4;
  - the confirmation texts, with no "24 h" left anywhere rendered;
  - the Essential trial;
  - the FAQ, apart from K-1, K-2, K-9 and K-10;
  - the 3D lines.

### A. Contradictions

| # | Where | Today ES / EN | Contradicts | ES (final) | EN (final) |
|---|---|---|---|---|---|
| **K-1** | `faq.ts` Q-03 answer (:67–69) | … No prometemos un número de minutos porque no lo medimos. / … We do not promise a number of minutes, because we do not measure one. | the home page's phone proof: "Medido en nuestra agencia: email, unos 2 minutos; WhatsApp, el mismo minuto." (`home-1103.ts:449–450`) | Sí. La respuesta se escribe cuando llega el mensaje, no cuando alguien tiene tiempo. En nuestra agencia, por email tarda unos 2 minutos y por WhatsApp, el mismo minuto. | Yes. The reply is written when the message arrives, not when somebody is free. In our agency it takes about 2 minutes by email and the same minute on WhatsApp. |
| **K-2** | `faq.ts` Q-16 answer (:240) | No. Puedes empezar por tu cuenta. / No. You can start on your own. | Q-11b two answers before: "La prueba la activamos contigo: la pides y te escribimos." (Q-1, the owner: activation on request) | No hace falta una llamada comercial: pides la prueba de Essential y te escribimos para activarla contigo. | You don't need a sales call: you request the Essential trial and we write to you to set it up with you. |
| **K-3** | trial step 3 `brief-1120.ts:149` and `home-1103.ts:549/554` | Cada consulta recibe respuesta en español y queda en su ficha, con su prioridad y su motivo. / Every enquiry gets a reply in Spanish and lands on its record, with its priority and reason. | the language rule on the same page: "Responde en español. Otros idiomas, a tu equipo." (`home-1103.ts:44`, FAQ "¿En qué idiomas responde?"). An enquiry in German gets no Spanish reply | Las consultas en español reciben respuesta, y todas quedan en su ficha, con su prioridad y su motivo. | Enquiries in Spanish get a reply, and every one lands on its record, with its priority and reason. |
| **K-4** | Essential card `brief-1120.ts` `differences.essential[2]` | Cada semana, un informe con lo que pide tu atención. / Every week, a report on what needs your attention. | the plans table: "Informe ampliado: evolución, canales y conclusiones" only from Growth (`planRows` `reportTrend` GE). "Lo que pide tu atención" is the extended report (register line 30) | Cada semana, un informe con lo que entró y lo que sigue abierto. | Every week, a report on what came in and what is still open. |
| **K-5** | CRM page `capabilities.ts:180` `note` (page `/platform/crm`, published) | Un cliente que escribe por email y después por WhatsApp empieza como dos registros hasta que los unes. … / A customer who writes by e-mail and later on WhatsApp starts as two records until you link them. … | FAQ "¿es una sola ficha? – Una. … todo queda en una sola ficha." and the plans row "Una ficha por persona entre canales" (all plans) | **delete the note.** The finished product keeps one record (FAQ, plans row). | **delete the note.** |

### B. A number or promise the finished product does not keep as written, or wording that is not uniform

| # | Where | Today ES / EN | Why | ES (final) | EN (final) |
|---|---|---|---|---|---|
| **K-6** | `home-1103.ts:559` `entry.small` (start section) | Te decimos antes de empezar si tu buzón ya se puede conectar. / We tell you before you start whether your mailbox can be connected yet. | "ya" / "yet" says that connecting may not be possible. In the finished product the plans row says "Tu correo de Gmail o de Outlook", and the trial steps say "Conecta tu buzón y tu WhatsApp" | Conectamos contigo tu buzón de Gmail o de Outlook. | We connect your Gmail or Outlook mailbox with you. |
| **K-7** | `home-1103.ts:458` `close.proof` (closing line on the phone, `trust-faq.tsx:100`) | Sin método de pago. Con tu opinión al final, 7 días más. / No payment method. With your feedback at the end, 7 more days. | **"7 días más" is a number without an owner decision.** The source's own comment says that the +7 days go on no customer page until the owner's Q-2 (`home-1103.ts:616`, `faq.ts:200`). "Sin método de pago" is also the only place that does not say "sin tarjeta". **Corrected 30.11. (Redesign, from RV6's picture `phone-390-es-11-closing.png` on `6129177`):** on the phone this line stands above the button, and `close.small` (`home-1103.ts:616`, `trust-faq.tsx:106`) already says "Sin tarjeta. Las condiciones, por escrito." under it, on every width. The first line of K-7 would have put that sentence twice. The phone line now carries the short form of `close.line`, which the phone hides (`m-hide`), and no payment line | Lo preparamos contigo y lo usas con nosotros al lado. | We set it up with you, and you use it with us alongside. |
| **K-8** | `home-1103.ts:456` `plans.proof` | Sin método de pago. Las condiciones, por escrito. / No payment method. The terms in writing. | on the plans it reads as "no plan is paid for". Only the Essential trial needs no card. Growth and Enterprise are paid by invoice (FAQ "¿Puedo pagar con tarjeta…?"). **Note 30.11.:** on `6129177` no component reads `phoneCore.plans`, so this line is not rendered and no picture can show it. The correction keeps the source true, in case the line is shown later | La prueba de Essential, sin tarjeta. Las condiciones, por escrito. | The Essential trial needs no card. The terms in writing. |
| **K-9** | `faq.ts` Q "¿Responde desde el WhatsApp de mi agencia?" (:212) | Sí. Damos de alta contigo el número de tu agencia y lo probamos con un mensaje real. | the plans row "WhatsApp, con el número de tu agencia o con el nuestro" (Copy 018ba6c §6.4) | Sí. Damos de alta contigo el número de tu agencia y lo probamos con un mensaje real. Mientras tanto, puedes empezar con el número de NuovaSolution. | Yes. We register your agency's number with you and test it with a real message. Until then, you can start on NuovaSolution's number. |
| **K-10** | `faq.ts` Q "Si indico mi horario, ¿lo respeta el asistente?" (:303–309) | En los mensajes no: una consulta de texto se responde cuando llega. En el teléfono, tu horario dirige el asistente. | "no" is not the whole truth: the reminders count within the agency's hours ("Cuenta el horario de tu agencia", the "Y además" card) | La respuesta a un mensaje sale cuando llega, a cualquier hora. Tu horario cuenta para los recordatorios a tu equipo y, en el teléfono, dirige el asistente. | A reply to a message goes out when it arrives, at any hour. Your hours count for the reminders to your team and, on the phone, they steer the assistant. |
| **K-11** | EN only: `brief-1120.ts` `differences.growth[1]` and plans row `matching` (`home-1103.ts:517`) | Suggests listings that fit each client. / Listings that fit and follow-up with permission | the same function is called "properties" in the hero ("suggests properties") and on task card 3 ("See how it suggests properties", 920ce7f) | ES unchanged | Suggests properties that fit each client. / Properties that fit, and follow-up with permission |
| **K-11b** (added 30.11., found by Redesign on `9bc3ed7`) | EN only: `home-1103.ts:107`, the title of the `matching` row in the opened "Grow" area | Listings that fit | the same function is called "Properties that fit" in the plans row (K-11) on the same page. **Only the title changes.** Running sentences such as "a listing that fits comes in" (`:91–93`, `:108`, `agency-tasks.ts:48`, `:69`) stay as they are: in English, a listing is the property that is on offer, so the sentence is correct and names no function | ES unchanged | Properties that fit |

### C. The account pages (login and the weekly-mail preview): words that are not for a customer

These pages are not the public home, but an agency sees them. The rule is the same: no internal names, and no "later".

| # | Where | Today ES | ES (final) | EN (final) |
|---|---|---|---|---|
| K-12 | `app-words.ts:63` `awaiting` | El informe se muestra en cuanto Reporting y API entreguen el contrato de datos (reports.weekly). Hasta entonces no se muestra ninguna cifra, tampoco un cero. | Tu primer informe aparece aquí cuando termine tu primera semana con NuovaSolution. Hasta entonces no mostramos ninguna cifra, tampoco un cero. | Your first report appears here once your first week with NuovaSolution is complete. Until then we show no figure, not even a zero. |
| K-13 | `app-words.ts:60` and `:92` `notMeasuredLine` / `notMeasured` | Esto no lo medimos todavía: {list}. Cuando lo hagamos, aparecerá aquí. | Sin datos esta semana: {list}. | No data this week: {list}. |
| K-14 | `app-words.ts:72` weekly-mail preview `lead` | … Es la plantilla que recibirá tu agencia cuando el envío semanal esté activo, con el mismo diseño… | Un email corto con las cifras principales y un botón al informe completo. Llega a tu agencia cada lunes, con el mismo diseño que todos los correos de NuovaSolution. | A short email with the main figures and one button to the full report. It reaches your agency every Monday, in the same design as every NuovaSolution email. |

**K-12 is the most urgent of the three.** "Reporting", "API" and "reports.weekly" are internal names on a customer page (CLAUDE.md: no backend or implementation details).

### D. Not a text error, for the owner

**Five functions have no page of their own:** phone, social media, leads from ads, property matching and 3D.
- The home and the plans show all five.
- Their function pages are `publish: "hidden"`. Their old texts ("Todavía no se ofrece") are therefore not rendered, and the platform map shows no link to them.
- The page is consistent, but a visitor who wants to know more about the phone finds no page.
- The drafts exist: `COPY_TO_REDESIGN_AUDIT_1123_STAGE2_FUNCTION_PAGES_v1.md` (`65d5daf`), stage 2, built only after the owner's feedback.

---

## Part 2. In Prod belegt / noch nicht, per statement (for the public release only, not for the page)

**How to read it:**
- **"ja"** always means proven for our own agency `nuovasolution`. **No row is proven for a pilot agency in Prod** (register §C). For a new agency, three things are missing: A12 (connecting its mailbox), AGENCY-HOURS-PROD and F12 (the AI notice per agency).
- **Run IDs** are copied from the register and the error list. Copy ran nothing.
- **Owner lines (corrected 30.11., Audit):** TEAMROLES_PROD_v1 (ed06e1aa), AGENCY_HOURS_v1 (d15dfb0b) and T33-TEXT-PROD are **not in Prod** (`governance/evidence/prod_migrations.jsonl`). An owner line alone proves nothing.
- **Rows without a run ID (corrected 30.11., Audit):** rows 4, 6 and 13 count as "noch nicht" until a Prod run proves them.

### 2.1 Channels and replies

| # | Statement on the page (ES / EN, short) | Key | In Prod belegt? | Proof, or the missing step |
|---|---|---|---|---|
| 1 | Responde por email / Replies by email | `replyEmail` | **ja** | Thema 1 (V3); week W47 19 messages (API 0f3b7cb7); owner probe 27.11. (222795, 222853). For a pilot: A12 |
| 2 | Responde por WhatsApp / Replies on WhatsApp | `replyWhatsapp` | **ja** on our number, for our agency | owner probe 27.11. (WhatsApp voice message). **noch nicht** for a client agency on our number: Thema 12 (staging F40 345134) |
| 3 | WhatsApp con el número de tu agencia / on your agency's number | `whatsappOwnNumber` | **noch nicht** | Meta verification (owner exception E3), Thema 13/20 |
| 4 | también de noche / also at night | `replyOutOfHours` | **noch nicht belegt** | built; no Prod run with a reply out of hours since V3 (Lead: none arrived). One Prod run ID is missing |
| 5 | Contesta en segundos por WhatsApp y en minutos por email; "Medido en nuestra agencia: email, unos 2 minutos; WhatsApp, el mismo minuto" | E-1 | **ja**, the owner's measurement of 13.11. | a register line with run IDs is open (Copy `6beb985`) |
| 6 | Reconoce el idioma; responde automáticamente solo en español / recognises the language, replies automatically in Spanish only | `languageNoted` | **noch nicht belegt** | register line 5 says `included`, but there is no run ID; a Prod run is missing. "Otros idiomas" is not rendered (`HIDDEN_BOTH`) |
| 7 | Tu correo de Gmail o de Outlook / Your Gmail or Outlook mailbox | `mailboxConnection`, `outlook` | **noch nicht** | A12; Outlook: Thema 5 open (F63 Microsoft 5.7.708, F65 branding, F66) |
| 8 | formulario web (demo, fourth channel) | `webform` | **noch nicht** | Thema 34 (T34-PROD, expected Tue 01.12.) |
| 9 | teléfono / phone (demo, plans, FAQ) | `phoneAssistant` | **noch nicht** | Prod phone Thema 21 (counsel E1); staging Version C 6/6 ES/EN/DE (Voice cea416e3) |
| 10 | Leads de portales y anuncios / Leads from portals and ads | `adsLeads` | **noch nicht** | Thema 26; Meta part E3 |

### 2.2 Record, CRM, priority

| # | Statement | Key | In Prod belegt? | Proof, or the missing step |
|---|---|---|---|---|
| 11 | Cada consulta en su ficha / Every enquiry on its record | `crm` | **ja** | Thema 1 (V3) |
| 12 | con su prioridad y su motivo / with its priority and reason | `priorityWithReason` | **ja** | Thema 1; owner probe 27.11. (HOT card A2 222845) |
| 13 | el canal de origen / channel of origin | `origin` | **noch nicht belegt** | register line 13 says `included`, but there is no run ID; a Prod run is missing |
| 14 | Etiquetas en tu bandeja de Gmail / Labels in your Gmail inbox | `labels` | **ja** (Gmail) | register line 14; open: wrong label "Information" (F43d-1, F62) |
| 15 | Una ficha por persona entre canales / One record per person across channels | `oneRecordAcrossChannels` | **noch nicht** for a pilot | only `nuovasolution` (API cee6992); Thema 30 |
| 16 | Lee el anuncio que te envía el cliente / reads the listing the client sends | `listingLink` | **ja** | D10 175669/175671; F41 209750→209751 (PM e0e529dd); F45 closed in Prod (222820) |
| 17 | La disponibilidad la confirmas tú / you confirm availability | rule | **ja** (nothing confirms it automatically) | F45 closed; Copy's W-2 |

### 2.3 Tasks, reminders, alerts, team

| # | Statement | Key | In Prod belegt? | Proof, or the missing step |
|---|---|---|---|---|
| 18 | Una hora sin respuesta: recordatorio al responsable / one hour, a reminder | `reminders` | **ja**, only with office hours | 195149; owner probe 27.11.: four reminders with names (223100, 223146 and others), E19 211925 (F46 closed) |
| 19 | Dos horas: pasa a la siguiente persona / two hours, the next person | `reminders` | **ja** as a step | 195288; 27.11. 223184: the step is written with **no mail** (`owner_f1_no_escalation_mail`). **Audit checks:** does the step hand the task to the next person, as the card says? |
| 20 | (carries 18/19) the agency's office hours | AGENCY-HOURS-PROD | **noch nicht** | AGENCY_HOURS_v1 (d15dfb0b) is not in Prod (Audit 30.11.). Without hours there is no reminder for a new agency (register line 19). Rows 18/19 hold for our agency, which has hours |
| 21 | Aviso a la persona que toca / Alert to the right person | `alert` | **ja** by mail to our team mailbox | owner probe 27.11. A2 222845, F47 closed. **noch nicht:** WhatsApp alert to an agency (F40-PROD today 12:15–12:45), "the right person" for a pilot (Thema 29) |
| 22 | Task title with the client's name ("Devolver la llamada por el piso de Nerja", demo "Llamar a Mila por el piso de Nerja") | P-11 | **ja** for the name; **noch nicht** for the property in the title | F18 closed in Prod (C1 222795 → task 90ec9ce3 "Atender la consulta de Lana…"). Prod titles name the person and the request, not the flat |
| 23 | Cada persona, su lista de tareas del día / Everyone gets their task list | `taskList` | **ja** for our agency | F23 closed 29.11. (Prod app "Fuera de plazo", task 7dab9f75); morning brief 188254. As a Growth difference: no plan layer (Thema 23) |
| 24 | «¿Qué tengo hoy?» / voice day assistant | `dailyVoice` | **noch nicht** | `dg_jarvis_action_log` 0 rows in Prod |
| 25 | Hasta 50 personas en la cuenta; invitar al equipo con roles | `teamRoles` | **noch nicht** | TEAMROLES_PROD_v1 (ed06e1aa) is not in Prod (Audit 30.11.), although the owner line of 26.11. exists. The limit per plan comes only with Thema 23 |
| 26 | Propone inmuebles que encajan / Suggests properties | `matching` | **noch nicht** | `pm_certified = false`, Thema 31 |
| 27 | Seguimiento con su permiso; reactiva contactos | `followup` | **noch nicht** | the Prod sender is inactive; counsel E1; opt-out F19/F59 in Prod |

### 2.4 Reports

| # | Statement | Key | In Prod belegt? | Proof, or the missing step |
|---|---|---|---|---|
| 28 | Informe en el acceso de tu agencia / Report in your login | `reportInLogin` | **ja** | report a5be0d24 (16.–22.11.); in Prod only REPORT_WEEKLY_CORE_v1 and PROD_GENERATE_REPORT_WEEKLY_v1. T33-TEXT-PROD (07e4c4d7) is **not** in Prod (Audit 30.11.) |
| 29 | Resumen semanal por email; "Lunes · llega el informe de tu semana" | `weeklyEmail` | **ja** for our agency only | runs 208009/208010. **noch nicht** for a pilot (Thema 33) |
| 30 | Informe ampliado: evolución, canales y conclusiones | `reportTrend` | **noch nicht** | extended tier empty; events without a channel (Thema 33) |

### 2.5 Plans, trial, the way in

| # | Statement | Key | In Prod belegt? | Proof, or the missing step |
|---|---|---|---|---|
| 31 | three plans and the comparison table | `plans` | **noch nicht** | no plan layer in Prod (API 65f31f84); owner ENTITLEMENTS-VOR-ALTA = JA |
| 32 | Prueba Essential gratis · 14 días gratis, sin tarjeta | `pilotCta`, `trial` | **noch nicht** | the request path in Prod (form run today 11:00, Thema 23); end of trial (register 37) |
| 33 | Growth → demo, Enterprise → conversation; the confirmation mails | — | **noch nicht** | staging sink 347452–347455 (API 2fd021ee); the request path in Prod |
| 34 | Las condiciones, por escrito / The terms in writing | `pilotCta.line2` | **owner exception counsel (E1)** | register line 44 |
| 35 | Conexión con tu CRM | `integrations` | **noch nicht** | built on request after the pilot (owner 23.11.) |

### 2.6 Social, 3D

| # | Statement | Key | In Prod belegt? | Proof, or the missing step |
|---|---|---|---|---|
| 36 | Clientes nuevos desde tus redes sociales; Publicar en Instagram | `instagram` | **noch nicht** | Meta review (E3) |
| 37 | Visualización 3D, se contrata aparte | `model3d` | **noch nicht in Prod** | Thema 17 closed in the staging app (owner 27.11.; F70 closed 29.11.); no 3D path in Prod |

### 2.7 The hero subline (17.11.), clause by clause (RV6's "six statements")

| Clause | Rows | In Prod belegt? |
|---|---|---|
| capta clientes | 8, 10, 36 | noch nicht |
| responde consultas | 1, 2 | ja (our agency) |
| hace seguimiento | 27 | noch nicht |
| reactiva contactos | 27 | noch nicht |
| propone inmuebles | 26 | noch nicht |
| te muestra qué merece tu atención | 12 (priority) · 30 (extended report) | priority ja; extended report noch nicht |

**Count (37 rows, corrected 30.11. after Audit):**
- **ja, at least for our agency:** 1, 2, 5, 11, 12, 14, 16, 17, 18, 19, 21, 22, 23, 28, 29.
  - Rows 2, 21, 22 and 29 are only partly proven; the column says which part.
  - Row 19 stays open on one point: whether the 2-hour step (223184) hands the task on.
- **owner exception:** 34.
- **noch nicht:** 3, 4, 6, 7, 8, 9, 10, 13, 15, 20, 24, 25, 26, 27, 30, 31, 32, 33, 35, 36, 37.

---

## Open

| Who | What |
|---|---|
| **Owner** | Part 1: the line for Redesign to build K-1 to K-14 (text only) |
| **Owner** | K-7: is "7 días más" ever said? (Q-2) Until then the line goes |
| **Audit** | answered 30.11.: TEAMROLES, AGENCY_HOURS and T33-TEXT are not in Prod; rows 4, 6 and 13 count as "noch nicht" (entered above). Still open: the run IDs for rows 4, 6 and 13, and row 19 (does the 2-hour step 223184 hand the task on?), until a Prod run proves them |
| **Audit** | Part 2 replaces nothing in the register 704960b6. It is the same register, updated to 29.11. with the error list |

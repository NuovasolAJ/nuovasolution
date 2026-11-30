# Copy → Audit, Owner (cc Redesign): K-15, the block "Un día con NuovaSolution", rewritten with a picture on each card · ES + EN · 30.11.2026

**Finding:** the owner, 30.11. about 16:4x, on the preview `9bc3ed7` / `dpl_ASMhkMsnnRPYiDbLwkepCreZScS2`: "total verwirrend, was sind die Zeiten?"

**The owner's additions (via Audit):**
- **16:5x:** "ganz easy". The agent should see at once that NuovaSolution does everything for them.
- **17:0x:** pictures, not emojis and not icons. Each card gets a small picture that shows what happens. The preferred source is a real crop of our app, never a bought stock photo.

**Source:** `lib/content/agency-tasks.ts:63–74` (`day`).

**Status:** an editorial and technical check, not a legal approval. Nothing is built; Redesign builds only after the owner chooses.

**Claim status:** taken from Part 2 of `COPY_TO_REDESIGN_AUDIT_1130_V1A_TEXT_CHECK_AND_PROD_LIST_v1.md`. It decides the public release only.

**V-1 = A and the phone card:**
- **Audit's order:** do not show the phone card as live.
- **The owner's line V-1 = A:** no "Próximamente" anywhere on the page.
- **What this file offers instead:** for 11:39, two versions. **11:39-P** is the phone at 100 %. **11:39-W** is WhatsApp, which is live today, and Copy recommends it.

## Option A: the rewritten block

**Heading:**
- **ES:** Un día de ejemplo en tu agencia
- **EN:** An example day at your agency

**Line under it:**
- **ES:** Esto hace NuovaSolution por tu equipo mientras trabajáis.
- **EN:** This is what NuovaSolution does for your team while you work.

**Label (the owner, 30.11. 17:4x; it replaces "Ejemplo · nombres ficticios"):**
- **ES:** Demostración del producto · datos ficticios
- **EN:** Product demo · fictional data

**The owner chose Redesign's way 1 at 17:4x:** the pictures come from the product views the site already renders with example data.

**Each card:** the time, a short title with what the agent gains, one sentence on what NuovaSolution did, and one small picture.

| Time | Title ES / EN | Sentence ES | Sentence EN | Picture (one line) | Claim (Part 2) |
|---|---|---|---|---|---|
| 08:30 | Tu día, ya ordenado / Your day, already sorted | Marta abre su lista: sabe qué toca hoy y con quién. | Marta opens her list: she knows what's on today and with whom. | A crop of the app's day list: three tasks with times and fictional names | `taskList` row 23: **ja**, our agency |
| 11:39-W **(recommended)** | El cliente, ya respondido / The client, already answered | Marta está en una visita: Álvaro escribe por WhatsApp y recibe respuesta en el mismo minuto. | Marta is at a viewing: Álvaro writes on WhatsApp and gets a reply within the same minute. | A crop of the WhatsApp chat: Álvaro's question and the reply, with both times visible | rows 2 and 5: **ja**, on our number, measured in our agency |
| 11:39-P | La llamada, atendida / The call, answered | Marta está en una visita: NuovaSolution atiende la llamada de Álvaro y le deja una nota y una tarea. | Marta is at a viewing: NuovaSolution takes Álvaro's call and leaves her a note and a task. | A crop of Álvaro's record after the call: the call note and the new task | `phoneAssistant` row 9: **noch nicht** (topics 18/21). The picture exists only on staging |
| 13:20 | Un recordatorio a tiempo / A reminder in time | Nadie ha contestado a Laura en una hora: NuovaSolution se lo recuerda a Carlos. | Nobody has answered Laura for an hour: NuovaSolution reminds Carlos. | A crop of the reminder mail "Recordatorio · Atender la consulta de Laura sigue sin asignar" | `reminders` row 18: **ja**, within office hours. The old "pasa a Carlos" is row 19, **open at Audit**, so the line says "recuerda" |
| 16:00 | El piso, para el cliente adecuado / The flat, for the right client | Entra un piso nuevo en Estepona: NuovaSolution ve que encaja con lo que busca Elena y te lo señala. | A new flat comes in in Estepona: NuovaSolution sees that it fits what Elena wants and points it out to you. | A crop of Elena's record with the matching flat: reference, price and bedrooms | `matching` row 26: **noch nicht** (topic 31). Staging only |
| 18:00 | El seguimiento, hecho / The follow-up, done | Pablo no ha vuelto a escribir desde la semana pasada: recibe un seguimiento, porque dio su permiso. | Pablo hasn't written since last week: he gets a follow-up, because he gave his permission. | A crop of Pablo's conversation: the follow-up message, with the permission marked on his record | `followup` row 27: **noch nicht** (counsel E1; F19/F59). Staging only |
| 23:40 | Respondido, con la oficina cerrada / Answered, with the office closed | Llega una consulta de noche: NuovaSolution responde, y a las 8:30 la tienes en tu lista. | An enquiry arrives at night: NuovaSolution replies, and at 8:30 it's on your list. | A crop of the email thread: the enquiry at 23:40 and the reply a few minutes later | `replyOutOfHours` row 4: **noch nicht belegt** (built; one Prod run is missing) |

### Aligned to the pictures (30.11., after Copy looked at Redesign's local build `b291520`, `k15_1130/k15-lokal-*.png`)

**Why the lines change:**
- The pictures come from the product views with their own example data, so the sentences follow the pictures.
- No view shows the one-hour reminder. The 13:20 card therefore becomes the alert that the picture shows, at the time in the picture.
- **The cards are in time order:** 08:30, 11:21, 11:42, 16:00, 18:00, 23:40.

| Time | Title ES / EN | Sentence ES | Sentence EN | What the picture shows | Claim (Part 2) |
|---|---|---|---|---|---|
| 08:30 | Tu día, ya ordenado / Your day, already sorted | Elena abre su lista: sabe a quién atender primero y por qué. | Elena opens her list: she knows who to see to first, and why. | "Elena · miércoles", "Primero Laura: pidió visita y nombró zona y presupuesto" | rows 23 and 12: **ja** |
| 11:21 (was 13:20) | Lo importante, primero / What matters, first | Laura pide visita y nombra zona y presupuesto: NuovaSolution avisa a Elena con prioridad alta. | Laura asks for a viewing and names an area and a budget: NuovaSolution alerts Elena, with high priority. | "Aviso enviado a Elena · 11:21 · Laura Serrano, prioridad alta" | rows 21 and 12: **ja** (alert by mail to our team mailbox) |
| 11:42 (was 11:39) | El cliente, ya respondido / The client, already answered | Marta está en una visita: Mila pregunta por WhatsApp por un piso y recibe respuesta en el mismo minuto. | Marta is at a viewing: Mila asks about a flat on WhatsApp and gets a reply within the same minute. | WhatsApp 11:42, Mila's question about ref. 9895153, the reply from "el asistente de Marta" | rows 2 and 5: **ja** |
| 16:00 | El piso, para el cliente adecuado / The flat, for the right client | Laura busca en Estepona: NuovaSolution encuentra en tu cartera el piso que encaja y te lo señala. | Laura is looking in Estepona: NuovaSolution finds the flat in your portfolio that fits and points it out to you. | "Encajan con Laura · de tu cartera", EST-204, 315.000 € | row 26: **noch nicht** |
| 18:00 | El seguimiento, hecho / The follow-up, done | Entra un piso nuevo que encaja con Laura: como dio su permiso, NuovaSolution se lo propone. | A new flat comes in that fits Laura: since she gave her permission, NuovaSolution suggests it to her. | "Nuevo en tu cartera" EST-240, "Permiso de Laura para avisos: sí" | row 27: **noch nicht** |
| 23:40 | unchanged | unchanged | unchanged | "Respondidas hoy", 23:40, "Respondida 23:41" | row 4: **noch nicht belegt** |

**Two points about the pictures, for Redesign:**
1. **11:21:** the crop starts with a cut-off line and a black bar at the top. Please make a cleaner crop with the line "Aviso enviado a Elena…" clearly inside.
2. **23:40:** the client is called "Marta R.", and in the 11:42 card the agent is called Marta. **Two Martas on one day confuse the reader.** If the view's example data allows it, rename the client (for example "Mónica R."). Otherwise it stays, because the sentence names no one.

**Score for the public release:** 3 of 6 proven (08:30, 11:21, 11:42).

### Copy's picture check on `21f7d7f` (local, 30.11.)

**Spanish: JA for all six cards.**
- No real contact data.
- Each picture matches its sentence.
- Every visible statement is covered by `claims.ts`.
- The 11:21 crop is clean.
- The 23:40 client is "Mónica R." (`home-1103.ts:137/142`).

**English: NEIN for three cards until these lines are fixed.** All three sit in the demo views and show up in the pictures:

| Card | Source | Today | New EN |
|---|---|---|---|
| 08:30 | `home-1103.ts:227` | Laura first: she asked for a viewing and named area and budget. | Laura first: she asked for a viewing and named an area and a budget. |
| 08:30 (the same sentence in the answer) | `home-1103.ts:234` | …she asked for a viewing and named area and budget… | …she asked for a viewing and named an area and a budget… |
| 16:00 | `home-1103.ts:200` | Fit Laura · from your portfolio | Matches for Laura · from your portfolio |
| 18:00 | picture `1800-en.webp` | a black bar is cut off at the bottom edge, under "Laura's permission…" | crop it above the bar, as in the Spanish picture |

**JA for the other three English cards:** 11:21, 11:42 and 23:40.

ES is unchanged.

**Re-check on `08203c9` (local, 30.11.): English JA for all six cards.**
- The three lines and the 18:00 crop are fixed.
- **Two short note-style lines stay as they are:** "Fits Laura: area, bedrooms and budget" and "a rental with area and budget, no date". In a record or list label English leaves out the articles, just as the Spanish lines do.

**K-15 pictures: JA in ES and EN, all six cards.** Redesign may push with the owner's line K-15-PUSH = JA.

**Closing line (rows 11 and 12 are ja, so it is covered):**
- **ES:** Tú atiendes a las personas. Cada consulta te llega en su ficha, con su prioridad y su motivo.
- **EN:** You look after the people. Every enquiry reaches you on its record, with its priority and the reason.

**Not used:** Audit's example "Tú solo atiendes a los clientes que ya están listos". The site covers no claim that only ready clients reach the agent. Every enquiry lands on its record, and replies go out in Spanish only (K-3).

**Rules for the pictures (corrected 30.11. after Redesign's source check):**

Redesign checked each card and changed nothing. Only 08:30 has a real app view: `/app/brief`, the morning-brief preview with demo data and fictional names. No app has a view for the other five, and real messages carry real numbers.

Copy's rule is therefore: **the picture comes from a product view the site already renders with example data,** the same views the demonstration uses:
- the demo chat;
- the client record (ficha);
- "Respondidas hoy";
- the task card;
- the morning brief;
- the weekly mail.

**Under the same rule:**
- No new mock-up is drawn for this block.
- No picture is called a screenshot of the app; the block's line says "Ejemplo · nombres ficticios".
- 08:30 uses `/app/brief`.

The owner confirms this rule (Redesign's way 1).
- **Not chosen:** way 2, real staging crops. It takes about a day and needs write access on staging for Daily and Hosting.
- **Way 3** is option B below.

**The earlier wording, now replaced:**
- They are real crops from our app or from the real message, never a mock-up drawn for the page.
- They use fictional names only, and never a real person's name, number, address or message. The owner's test contacts are renamed before the crop.
- A picture of a function that is "noch nicht" comes from staging with example data. For the public release it falls under the same release line as its card.
- Each picture sits on the same white card in the stacked rhythm, with one accent. Redesign sets the size.
- **Who takes the pictures:** Redesign, from the staging or Prod app, with example data. **Copy sees each picture before it is built in,** to check that it shows what its sentence says.

**Score for the public release with 11:39-W and the new 13:20:** 3 of 6 proven (08:30, 11:39, 13:20). With 11:39-P: 2 of 6.

## Option B: remove the block

**Why:**
1. **The owner's verdict is "confusing".** A strip of times only works with explanation and pictures, and then it is a second section of tasks.
2. **Each moment already appears on the page with more context:**
   - the four task cards;
   - the demonstration;
   - the areas Atiende / Organiza / Crece;
   - the FAQ.
3. **For the public release, 4 of the 6 moments are "noch nicht" with 11:39-P** (11:39-P, 16:00, 18:00, 23:40), **and 3 of 6 with 11:39-W.**
4. **`CLAUDE.md` asks for fewer, stronger sections.**

**What B means for Redesign:**
- Remove the `day` block from the home page.
- Delete `day` from `agency-tasks.ts`.
- RV6 measures the page again afterwards (the fold and the section order).

## Copy's recommendation

**A with 11:39-W.** The owner's wish is the clear message "NuovaSolution macht alles für mich", and the block with pictures can carry it. 11:39-W keeps the most important moment (a client gets an answer while the agent is busy) true today.

If the owner does not want pictures taken from the app, then **B**.

**Order:** Redesign builds only on the owner's line, and only after RV6's measurement on `9bc3ed7`.

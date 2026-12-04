# Copy to Audit and the owner · Fri 04.12.2026, evening · The automatic reply to a web form, and Enterprise vs Growth

**Status:** editorial and technical check, not a legal approval. Text only: no push, nothing in n8n opened.

**Basis:**
- the owner's decision FORMULAR-ANTWORT = JA (561b8187, 04.12. 17:34);
- the greeting rule and the AI-notice rule of `COPY_TO_AUDIT_0412_TEXTE_v1.md` (`d020f99`) §1–2;
- the stock-phrases list F44 (`COPY_TO_MM_AUDIT_1127_F44_REPLY_PHRASES_v1.md`): exactly one "?", the reply ends on the question, no time promise;
- the demonstration's form reply (`home-demo.ts:241`).

---

## 1. The automatic mail to a web-form enquiry (Lead builds it on Monday)

### 1.1 Fixed rules

| Rule | Detail |
|---|---|
| **Recipient** | The address typed into the form, nothing else. |
| **Language** | **Only Spanish is sent automatically today.** A form in another language gets no automatic mail; the agent gets the task ("languageNoted" in the register, F53b). EN and DE below are ready for the day the owner releases other languages (`otherLanguages`, still hidden). |
| **Subject** | ES "Tu consulta a {{agency_name}}" · EN "Your enquiry to {{agency_name}}" · DE "Ihre Anfrage an {{agency_name}}". A form has no subject to answer with "Re:". |
| **Greeting** | "Hola, {nombre}:" / "Hi {name}," / "Hallo {Name},". Without a name: "Hola:" / "Hello," / "Guten Tag,". The name only from the form's name field, never from the mail address. |
| **Restating** | Restate **only the structured fields** (intent, area, budget, bedrooms, ref.), never the free message word for word and never a link. Anyone can type someone else's address into a form; the mail must not become a way to send someone else's text to a third party. Lead also sets a limit of automatic mails per address. Copy names no number for it. |
| **Handover** | Only when the task really exists (F44 D-2). With the form it does: the agent gets an alert and a task (Audit, Lead P1 246129). No time, no channel. |
| **Question** | **Exactly one**, and it closes the mail (F44, F13). |
| **AI notice** | **Only in the first mail** to this address (and after 30 days, after a change of language, or when the person asks): at the end, normal size, clearly set apart, above the signature (the owner, 27.11.). Text = the released version, `{{ai_notice}}` (F12, counsel). |
| **Signature and footer** | Signature "{{agency_name}}". Footer: P-0 plus the customer-mail footer as drafted for counsel (F19). |

### 1.2 Structure

```
Hola, {nombre}:

Gracias por tu mensaje. {restating}. {handover}

{the one question}

[first mail only: {{ai_notice}}]

{{agency_name}}
[footer: P-0 · F19]
```

### 1.3 Which question

**Buying or renting.** Take the first missing field in this order:
1. intent;
2. area;
3. budget;
4. bedrooms;
5. for renting, the moving-in date; for buying, the kind of home.

- **Incomplete** means 1, 2 or 3 is missing. Ask for the first of those that is missing, **never two at once**. Prod already asks the area first ("¿Qué zona te interesa?", O-4).
- **Complete** means 1 to 3 are there. Ask for the first missing of 4 and 5. If all are there, ask the call question (below).

**Selling or a valuation:**
1. area of the home;
2. size in m².

- If the area is missing, ask for it.
- If the area is there, ask for the size.
- If both are there, ask the call question.

**A ref. in the form:** availability is confirmed by a person (W-2). Ask the call question.

### 1.4 The texts

**Handover sentences**

| | ES | EN | DE |
|---|---|---|---|
| Buy or rent | Una persona del equipo te envía lo disponible que encaje. | Someone on the team will send you what is available and fits. | Eine Person aus dem Team schickt Ihnen, was verfügbar ist und passt. |
| Sell | Una persona del equipo te contacta para preparar la valoración. | Someone on the team will contact you to prepare the valuation. | Eine Person aus dem Team meldet sich bei Ihnen, um die Bewertung vorzubereiten. |
| Ref. | La disponibilidad de la ref. {ref} te la confirma una persona del equipo. | Someone on the team will confirm whether ref. {ref} is available. | Ob die Ref. {ref} verfügbar ist, bestätigt Ihnen eine Person aus dem Team. |

**Restating** (only the fields that are filled; an empty field drops out together with its words)

| | ES | EN | DE |
|---|---|---|---|
| Buy or rent | Buscas {comprar / alquilar} {un piso / una casa}{ de {n} dormitorios} en {zona}{, hasta {presupuesto}} | You're looking to {buy / rent} {a flat / a house}{ with {n} bedrooms} in {area}{, up to {budget}} | Sie möchten in {Gegend} {eine Wohnung / ein Haus}{ mit {n} Schlafzimmern} {kaufen / mieten}{, bis {Budget}} |
| Sell | Quieres vender tu vivienda{ en {zona}} | You want to sell your home{ in {area}} | Sie möchten Ihre Immobilie{ in {Gegend}} verkaufen |

**The one question**

| Missing | ES | EN | DE |
|---|---|---|---|
| intent | ¿Buscas comprar, alquilar o vender? | Are you looking to buy, rent or sell? | Möchten Sie kaufen, mieten oder verkaufen? |
| area (buy or rent) | ¿Qué zona te interesa? | Which area are you interested in? | Welche Gegend interessiert Sie? |
| budget (buy) | ¿Con qué presupuesto buscas? | What budget are you working with? | Mit welchem Budget suchen Sie? |
| budget (rent) | ¿Hasta cuánto quieres pagar al mes? | How much do you want to pay per month, at most? | Wie viel möchten Sie höchstens im Monat zahlen? |
| bedrooms | ¿Cuántos dormitorios necesitas? | How many bedrooms do you need? | Wie viele Schlafzimmer brauchen Sie? |
| date (rent) | ¿Desde cuándo quieres entrar a vivir? | When would you like to move in? | Ab wann möchten Sie einziehen? |
| kind of home (buy) | ¿Buscas piso o casa? | Are you looking for a flat or a house? | Suchen Sie eine Wohnung oder ein Haus? |
| area (sell) | ¿En qué zona está la vivienda? | Which area is the home in? | In welcher Gegend liegt die Immobilie? |
| size (sell) | ¿Cuántos metros tiene la vivienda? | How many square metres is the home? | Wie viele Quadratmeter hat die Immobilie? |
| call (phone in the form) | ¿A qué hora te viene bien que te llamemos? | What time suits you for us to call? | Zu welcher Uhrzeit passt Ihnen ein Anruf? |
| call (no phone) | ¿Nos dejas un teléfono y la hora a la que te viene bien que te llamemos? | Could you send us a phone number and a time that suits you for a call? | Unter welcher Nummer und zu welcher Uhrzeit erreichen wir Sie am besten? |

The date question names no noun ("entrar a vivir", "move in", "einziehen"), so it fits a flat and a house alike.

### 1.5 Two finished examples (ES)

**Complete** (the demonstration's case, with the question moved to the end):
> Hola, Sofía:
>
> Gracias por tu mensaje. Buscas alquilar un piso de 2 dormitorios en Fuengirola, hasta 1.200 € al mes. Una persona del equipo te envía lo disponible que encaje.
>
> ¿Desde cuándo quieres entrar a vivir?

The demonstration's form already says "a partir de enero". In that case the date question drops out and the call question follows.

**Incomplete** (area missing):
> Hola, Javier:
>
> Gracias por tu mensaje. Buscas comprar una casa, hasta 400.000 €. Una persona del equipo te envía lo disponible que encaje.
>
> ¿Qué zona te interesa?

**Note on the demonstration** (`home-demo.ts:241`, unchanged by FORMULAR-ANTWORT = JA):
- It writes "Hola, Sofía." with a full stop and puts the question before the handover.
- If the owner confirms the greeting rule of `d020f99` §2, the demonstration follows it: "Hola, Sofía:" and the question last.
- That is a text delta for Redesign, only with the owner's line.

---

## 2. Enterprise vs Growth

**Today (source):**
- In the matrix, Enterprise differs from Growth only in **Instagram** (`claims.ts:139`).
- The plan cards add "Hasta {n} personas en la cuenta" (`teamRoles`; `n` comes from API's catalogue).
- **Both are "soon" in the register.** Prod has no invite path (API 20.11.), and Instagram is not live.
- So the third column shows a difference that cannot be proven today.

### Option A: Enterprise = several offices + phone-assistant minutes + priority

**For the agency, three sentences (ES / EN):**
1. Varias oficinas en una cuenta: cada consulta llega a la oficina y a la persona que toca. / Several offices on one account: every enquiry reaches the right office and the right person.
2. El asistente telefónico con los minutos que acordemos para tu volumen de llamadas. / The phone assistant with the minutes we agree for your call volume.
3. Atención prioritaria: tus peticiones al equipo de NuovaSolution van primero. / Priority support: your requests to the NuovaSolution team come first.

**What it costs us (effort):**

| Part | Effort | Why |
|---|---|---|
| Offices | **large** | Offices are not a function today (API bd7a685, register line 42). They need: the office in the agency model, routing per office ("la persona que toca" is still open for pilots, topic 29), inviting team members (`teamRoles`), and a report per office. API, Lead and Daily. |
| Minutes | **medium to large** | The phone assistant is itself "noch nicht" (V-1 file, Part 2, row 9). Minutes need counting per agency, a limit, a rule for what happens at the limit, and billing, which Prod does not have (`plans` "soon"). **The owner names the minutes.** Copy writes no number before that. |
| Priority | **small** (no build) | An internal rule for who answers first, and how, that the team can keep. The site promises no time (the owner's rule: no contact-time promises). |
| Copy and Redesign | **small** | Three rows in the matrix, the card lines, two FAQ answers. |

### Option B: no Enterprise, two plans

**For the agency, three sentences (ES / EN):**
1. Dos planes, una elección clara: Essential para empezar y Growth cuando el equipo se reparte el trabajo. / Two plans, one clear choice: Essential to start, and Growth when the team shares the work.
2. Growth lo incluye todo, también tus redes sociales. / Growth includes everything, your social media too.
3. ¿Una agencia grande? Lo ajustamos contigo en una conversación. / A larger agency? We tailor it with you in a conversation.

**What it costs us (effort):**

| Part | Effort | Why |
|---|---|---|
| Website | **medium** (Redesign) | The matrix and the phone cards go from three columns to two. The Enterprise action, its contact subject and its form path go. 27 places in 9 source files name Enterprise (`brief-1120.ts`, `home-1103.ts`, `faq.ts`, `es.ts`/`en.ts`, `contact`, `pilot-request.ts`, `strengths.ts`, `plans-table.tsx`). |
| Copy | **small** | The new lines above; "Growth y Enterprise" becomes "Growth" in the leads and FAQ answers; the line for large agencies. |
| API | **small** | The catalogue plan `scale` (with its seats) is hidden or removed. API decides which. |
| Instagram | **decision** | It goes into Growth (sentence 2), or becomes a service booked separately like 3D. If the owner chooses "separately", sentence 2 becomes "Growth lo incluye todo para tu equipo." / "Growth includes everything for your team." |
| Product | **none** | No new promise to prove. |

**Trade-off:** a third plan often serves as a price anchor. With two plans that anchor goes. That is a business question for the owner, not a text question.

### Copy's recommendation: B now, A later

- All three parts of A, and both differences of today, are "noch nicht" in Prod. Two of A's parts need product builds first.
- A column whose only differences cannot be proven is the weakest place in the matrix. For the public release (V-1 file, Part 2), every row has to be proven.
- Once offices and minutes are real, Enterprise comes back with A's three sentences.
- **The owner decides.**

---

## Open
- §1: Lead builds it on Monday, staging first. Prod comes with its own line, and counsel releases the notice text (F12).
- §1.5: the owner confirms the greeting rule (`d020f99` §2). The demonstration's delta follows only with the owner's line to Redesign.
- §2: the owner chooses A or B, and for B, where Instagram goes.

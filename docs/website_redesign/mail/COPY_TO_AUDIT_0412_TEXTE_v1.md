# Copy to Audit · Fri 04.12.2026 · Texts for F76, the greeting rule, and the website Monday list

**Status:** editorial and technical check, not a legal approval. Text only; nothing is built or deployed.

**Updated Sun 06.12.2026 with the owner's decisions** (n8n `governance/OWNER_ZEILEN_DI_0112_v1.md`, point 6, commit 8aa96d8c; still valid after the correction ae11d96b):
- the greeting "Hola, {nombre}:", with a sensible form when the name is missing (§2: decided);
- for a call-back and any handover to a person: "Una persona de nuestro equipo se pondrá en contacto contigo." (§1: decided, word for word);
- this file may go into the n8n repo after a check for sensitive content.

**Where this file lives:**
- It lives in the website repo, because the n8n repo is read only for Copy.
- The owner allowed it into the n8n repo after a check for sensitive content. Copy ran the check on 06.12. (result at the end of this file). Audit tells Lead the path, and Lead or Audit copies it there.

**Spanish:** the customer is addressed with **tú** (owner, 16.11.). German uses **Sie**.

**Sources:**
- n8n FEHLERLISTE, read only: 04.12. 15:3x (F76, and the finding about the follow-up greeting), 04.12. 15:5x (the cause of F76), and 27.11. 16:34 (the owner's F12 decision).
- `COPY_PROD_TEXTS_1116_F12_F16_F18_v1.md` §1 (N-1 to N-6, P-0).
- `COPY_TO_MM_AUDIT_1127_F44_REPLY_PHRASES_v1.md` (the stock phrases list).
- The website source on `website_enterprise_redesign`.

---

## 1. F76 · The call-back handover by mail

**The case:** the person asks to talk to a person. The reply says that someone from the team will be in touch, and asks for a phone number and a time.

**What the reply leaves out:**
- qualification questions;
- a summary of the enquiry;
- any time promise ("hoy", "en breve", "en unos minutos").

### 1a. Phone number unknown

| | Text |
|---|---|
| **ES** | Hola, {nombre}:<br><br>Gracias por escribirnos. Una persona de nuestro equipo se pondrá en contacto contigo.<br><br>¿Nos dejas tu número de teléfono y la hora a la que mejor te viene que te llamemos? |
| **EN** | Hi {name},<br><br>Thank you for your message. A person from our team will get in touch with you.<br><br>Could you send us your phone number and a time that suits you for a call? |
| **DE** | Hallo {Name},<br><br>vielen Dank für Ihre Nachricht. Eine Person aus unserem Team wird sich bei Ihnen melden.<br><br>Unter welcher Nummer und zu welcher Uhrzeit erreichen wir Sie am besten? |

### 1b. Phone number already known (for example, from the form)

The last sentence changes; the rest stays as in 1a. The mail does not repeat the number.

| | Last sentence |
|---|---|
| **ES** | ¿A qué hora te viene bien que te llamemos? |
| **EN** | What time suits you for us to call? |
| **DE** | Zu welcher Uhrzeit passt Ihnen ein Anruf? |

**The handover sentence is the owner's, word for word (06.12.):** "Una persona de nuestro equipo se pondrá en contacto contigo."
- It is the one sentence for every call-back and every handover to a person, in mail and in the web-form reply.
- "nuestro equipo" is the agency's team: the mail is signed by {{agency_name}}.
- The "un compañero" variant is withdrawn. Where Prod still says "Un compañero te llamará" (F66), it changes to the owner's sentence. Lead and MM decide when.
- It names no time and no channel (F44 D-2), and the mail still ends on the one question (F13).

**The AI notice in this mail** (the owner's F12 decision of 27.11. 16:34; the notice text itself needs counsel's release):
- **First mail to this person on this channel:** the AI notice goes at the end, in normal size, clearly set apart, above the signature. The same applies after 30 days without messages, after a change of language, and when the person asks whether they are talking to a person (N-1, N-3, N-4, N-5).
- **Every later mail:** no full notice. The footer carries P-0, "Respuesta preparada por el asistente de inteligencia artificial de {{agency_name}}.", as decided on 16.11. (option B).
- **Copy does not write the notice text here.** The render uses the released version: `v1.0-es` for nuovasolution only; `v1.1-es` for agencies is still with counsel (F12).

**For Lead (F76):** the task "llamar" is created together with this reply. Otherwise the mail promises contact that nobody has been given as a task, which is the Q1 finding.

---

## 2. The greeting in follow-up mails to the same person

**Finding (04.12., Q2):** the second mail began with the bare first name and a comma, without "Hola". The prompt rule "Skip the greeting on follow ups" is meant for WhatsApp only; the model applied it to the mail.

**Decided by the owner (06.12.): every customer mail starts with the greeting, the first one and every later one.** The form without a name is the second column.

| | With a name | Without a name |
|---|---|---|
| **ES** | Hola, {nombre}: | Hola: |
| **EN** | Hi {name}, | Hello, |
| **DE** | Hallo {Name}, | Guten Tag, |

**Why:**
- A mail is read on its own: hours later, on the phone, often forwarded. That is the same reason P-0 stands in every mail (option B).
- A bare first name with a comma reads curt in Spanish, like a reprimand.
- One rule without exceptions is easy for Lead to test: the first line of every mail matches the table.
- WhatsApp keeps its own rule. A chat continues within minutes, so a follow-up there may start without a greeting.

**The rules for the name:**
- Use the first name the person gave in the text or the signature.
- Never take it from the mail address.
- If no name is known, use the form without a name.
- No "Estimado/a", in no case.

**The web form's name field (agreed with Lead, 06.12.):**
- The name counts only if the field looks like a name:
  - 1 to 3 words, at most 40 characters;
  - only letters (accents included), hyphen and apostrophe;
  - no digits, no "@", no link.
- Take the first word.
  - Write its first letter in capitals.
  - If the whole word is in capitals, write the rest in lower case ("SOFÍA" becomes "Sofía").
- If the first word is a title (sr, sra, srta, dr, dra, don, doña, mr, mrs, ms) or a single letter, use the form without a name.
- Otherwise: "Hola:".
- The first sentence is the same with and without a name: "Gracias por tu consulta." / "Thank you for your enquiry." / "vielen Dank für Ihre Anfrage."

**Punctuation:**
- ES "Hola, {nombre}:" follows the RAE rule for a letter greeting (a comma before the name, a colon after it). It is also the form of the stock-phrases list (F44). The text after the greeting starts on a new line with a capital letter.
- DE: after "Hallo {Name}," the next line starts in lower case.

**For MM and Lead:**
- Mail prompt: "Every customer e-mail starts with the greeting line of the table, including follow-ups."
- WhatsApp prompt: "Skip the greeting on follow ups" stays and is named as WhatsApp only.

---

## 3. Website · Monday list

### 3a. `home-1103.ts:559` (`entry.small`) while `outlook` = soon

| | Today | While Outlook is not live |
|---|---|---|
| **ES** | Conectamos contigo tu buzón de Gmail o de Outlook. | **Conectamos contigo tu buzón de Gmail.** |
| **EN** | We connect your Gmail or Outlook mailbox with you. | **We connect your Gmail mailbox with you.** |

- No "pronto" or "próximamente": V-1 = A and the owner's rule allow no future mark anywhere in the source. The sentence leaves Outlook out and adds nothing.
- Once Outlook (topic 5) is live in Prod, the sentence goes back to the text of today.

**The same applies to FAQ Q-20** (`faq.ts:333`, key `outlook`). Today it answers "Sí, con el buzón de tu agencia, junto con nosotros." While Outlook is not live, it should read:

| | Answer |
|---|---|
| **ES** | Conectamos buzones de Gmail. Si tu agencia trabaja con Outlook o Microsoft 365, dínoslo y lo vemos contigo. |
| **EN** | We connect Gmail mailboxes. If your agency works with Outlook or Microsoft 365, tell us and we look at it with you. |

The question stays as it is.

**One limit:** connecting the mailbox of a new agency (A12) is itself not yet proven in Prod (the V-1 file, Part 2, row 7). Without "Outlook", the sentence is true for Gmail as a product. The public release still needs A12.

### 3b. /packages: the two 14-day sentences

**Finding (source):** on `/es/packages` the same sentence stands twice, one under the other:
1. the page's lead under "Elige tu plan" (`es.ts:378` `packages.lead`);
2. the line above the comparison (`brief-1120.ts:109` `plans.line`, rendered by `PlansTable`).

Both read: "Essential se prueba gratis 14 días, sin tarjeta. Growth empieza con una demo y Enterprise, con una conversación." (EN `en.ts:412` and `brief-1120.ts:109` likewise). On the phone, the short line "14 días gratis con Essential, sin tarjeta." (`brief-1120.ts:110`) also stands under the lead.

**Proposal: keep (1), the page's lead, and leave out (2), on desktop and on the phone, on /packages only.**
- The lead is the page's opening: it names all three ways in.
- The line above the table repeats it a few centimetres lower.
- On the home page, the line above the table stays, because there it is the first mention in its section.
- Build (Redesign): with `PlansTable headed={false}`, render neither `plans-pilot-line` nor `plans-pilot-line m-only`.
- The small line under the button at the end of the page ("14 días gratis, sin tarjeta.") stays. It explains that button.

No text changes, only one fewer repetition.

---

## Open
- §1: counsel releases the notice text (F12). Lead builds F76 offline, on staging first.
- §2: MM and Lead put the rule into the next prompt round.
- §3: Redesign builds only with the owner's line. RV6 measures once.

---

## Check for sensitive content (Copy, Sun 06.12.2026, before the copy into the n8n repo)

Searched by hand and by pattern. Patterns: "@", links, digit runs of 7 or more, keys, tokens, passwords, street words, and the first names from the test runs.

| What | Result |
|---|---|
| Mail addresses | none |
| Phone numbers | none |
| Links and URLs | none |
| Keys, tokens, passwords, credentials | none |
| Postal addresses, the owner's company data | none |
| Names of real people | **one, removed on 06.12.**: the first name of the person in the 04.12. Q2 finding (two places, §2 and the sources). The file now says "the bare first name". |
| Names left | only placeholders ({nombre}, {{agency_name}}) and the agency name nuovasolution in the notice version `v1.0-es` |
| Code paths | website source files only (`home-1103.ts`, `faq.ts`, `es.ts`, `brief-1120.ts`). They are not secret. §3 concerns only the website, so Lead may leave it out of the copy. |

**Result: no sensitive content left. The file may go into the n8n repo as it stands.**

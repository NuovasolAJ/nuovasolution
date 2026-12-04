# Copy to Audit and Redesign · Fri 04.12.2026 · Deleting the pub branches, and the channel list with the web form

**Status:** editorial and technical check, not a legal approval. Text only; Redesign builds, only with the owner's line.

**Basis:** the owner's decision c89e582b, the public website shows everything (W1, confirmed 23.11.). The source is the website branch `website_enterprise_redesign` as of 04.12.

---

## 1. Deleting the pub branches: Copy agrees

**Copy agrees to delete them.** Since 23.11., `live()` (`lib/claims.ts:91`) returns true for every key except `HIDDEN_BOTH`. So every `pub`, `…Public` and `view === "public"` branch is dead text, and the texts stay in the Git history.

Four conditions:

1. **The kept branch must be the live text, word for word.**
   - In `byKey(key, view, A, B)` and in `live(...) ? A : B`, A stays and B goes.
   - Examples: `home-1103.ts:62` and `:100` keep "…, a cualquier hora." and "…, también fuera de horario."; `:591` keeps "Responde en nombre de tu agencia…"; `:68` keeps "Responde en nombre de tu agencia".
   - `platform-map.ts:47` `line` stays and `:48` `linePublic` goes.
2. **These are not pub branches and stay:**
   - the `claims` register itself (API's record);
   - `HIDDEN_BOTH` (`otherLanguages` stays hidden in both views, the owner's line of 20.11.);
   - the `REPLY_CHANNELS` restriction (RV6 C-4).
3. **Copy reads the deletion diff before the push.** Redesign names the commit, and Copy checks that no rendered text changed. The check is that the visible text of every page in ES and EN is identical before and after. Copy accepts Redesign's text dump of both states as the proof.
4. **What is not proven in Prod stays a line in Audit's register,** not a text on the page.
   - If something has to come off the page before the public release, Copy writes a new sentence for that case. The Outlook variant of d020f99 is an example.
   - No pub text comes back from the history.

**No objection to any single text.**

---

## 2. The channel list once `webform` is "included"

**How the list is built:** `channelList` (`lib/claims.ts:119`) builds ⟦canales⟧ from `CHANNELS` in this order: WhatsApp, email, web form, phone, portals and ads.
- ES: "WhatsApp y email" becomes **"WhatsApp, email y formulario web"**.
- EN: "WhatsApp and e-mail" becomes **"WhatsApp, e-mail and web form"**.
- The list is built by the code, so no text changes for that.

**What matters is what each sentence says about the channel.**
- **Where the enquiry arrives:** the web form belongs in the list.
- **Where the reply leaves:** the web form does not belong. Nobody is answered *on* a web form; the reply goes out on another channel. This is RV6's rule C-4, the same as for the plans row.

**Condition for every sentence below:**
- Audit's register line for `webform` must say that a web-form enquiry gets its reply in Prod, and on which channel.
- If the web form only records the enquiry (a record, no reply), the web form may stand only in the arrival sentences that do not say "se responden": rows 6, 7 and 8.
- The other sentences then pass `only: REPLY_CHANNELS`.

**Row numbers:** ES and EN count as one row each (that is Audit's 24 places, roughly 12 sentences). After §1, only the live variants are left.

| # | Place | Kind | After the change (ES / EN) | Action |
|---|---|---|---|---|
| 1 | `es.ts:12` / `en.ts:11` `meta.description` | arrival | too long for a search snippet with three channels (about 190 characters). **Shorter:** "Respondemos en español las consultas por WhatsApp, email y formulario web, y dejamos a tu equipo una tarea clara. Para agencias inmobiliarias en España." / "We answer enquiries on WhatsApp, e-mail and web form in Spanish and leave your team a clear task. For real estate agencies in Spain." (⟦canales⟧ stays in the text; filled in, it is about 150 characters) | new text |
| 2 | `es.ts:90` / `en.ts:96` `q5` | arrival | "Funciona con WhatsApp, email y formulario web, con respuestas en español." / "Works with WhatsApp, e-mail and web form, with replies in Spanish." | none |
| 3 | `faq.ts:53–54` | arrival | "…a las consultas que llegan por WhatsApp, email y formulario web, …" | none |
| 4 | `faq.ts:61–62` Q-02 | the question says reply | answer fine; **the question changes:** "¿A qué consultas responde?" / "Which enquiries does it answer?" (was "¿Qué canales se responden?" / "Which channels are answered?") | new question |
| 5 | `home-1103.ts:62` flow F-1 "Llega la consulta" | arrival | "Por WhatsApp, email y formulario web, a cualquier hora." / "On WhatsApp, e-mail and web form, at any hour." | none |
| 6 | `home-1103.ts:100` "Consultas respondidas" | **reply** | "En español, por WhatsApp, email y formulario web" says the reply goes out on the form. **New:** "En español, a las consultas por ⟦canales⟧, también fuera de horario." / "In Spanish, to enquiries on ⟦canales⟧, also out of hours." | new text |
| 7 | `home-1103.ts:106` "De dónde llega cada consulta" | arrival | "…: WhatsApp, email y formulario web. …" / "…: WhatsApp, e-mail and web form. …". Condition: the record stores "formulario web" as its origin in Prod (`origin` today says "WhatsApp or e-mail", `claims.ts:47`) | none, with the condition |
| 8 | `home-1103.ts:505` plans row "Respuestas en español por ⟦canales⟧" | reply | stays "por WhatsApp y email" (`only: REPLY_CHANNELS`) | none |
| 9 | `home-1103.ts:591` home FAQ | arrival | "…a las consultas que llegan por WhatsApp, email y formulario web, …" | none |
| 10 | `platform-map.ts:47` | arrival + "se responden" | "Las consultas por WhatsApp, email y formulario web se responden en español." Fine; it says the enquiries are answered, not the channels | none |

**In short:**
- **New texts:** rows 1, 4 and 6.
- **No change:** all other rows. The list grows by itself.
- **Condition:** Audit's webform line says that a web-form enquiry is answered in Prod, and on which channel. Row 7 also needs "formulario web" as the record's origin.

---

## 2b. Correction after Audit's answer (04.12., Lead at P1 246129): this replaces the action column of §2

**Audit's answer:** in Prod, a web-form enquiry gets **no automatic reply**. The form channel is not approved for replies (`channel_outside_approval`). What happens instead:
- the agent gets an alert mail, the note "Contesta tú …" and a task;
- the record stores the channel `form` with the source "Website Form";
- the agent's card says "Por el formulario web".

**The rule for ⟦canales⟧:**
- The default for ⟦canales⟧ becomes `REPLY_CHANNELS`: "WhatsApp y email" / "WhatsApp and e-mail", as today.
- **Only row 7** (`home-1103.ts:106`, "De dónde llega cada consulta") lists every arrival channel, the web form included. Its condition is met: Prod stores the origin.

**Copy's earlier list, corrected:**
- **:62 is not a plain arrival line.** The flow's next step is "Responde en nombre de tu agencia". With the form listed in step 1, the reader concludes the form gets an automatic reply. So :62 stays `REPLY_CHANNELS`.
- **:505 is a reply row,** not an arrival row. Copy's earlier message listed it among the arrival sentences; that was wrong. It stays "por WhatsApp y email".

| # | Place | Now |
|---|---|---|
| 1 | `meta.description` | **no new text**: the sentence of today stays, filled from `REPLY_CHANNELS`. The shortened text of §2 is withdrawn |
| 2 | `q5` | stays, `REPLY_CHANNELS` |
| 3 | `faq.ts:53–54` | stays, `REPLY_CHANNELS` |
| 4 | FAQ Q-02 | the question stays "¿Qué canales se responden?"; the new question of §2 is withdrawn. **The answer gets a second sentence** (below) |
| 5 | `home-1103.ts:62` flow | stays, `REPLY_CHANNELS` |
| 6 | `home-1103.ts:100` "Consultas respondidas" | **no new text**: the sentence of today stays, `REPLY_CHANNELS`. The new text of §2 is withdrawn |
| 7 | `home-1103.ts:106` origin | **all arrival channels**: "…: WhatsApp, email y formulario web. Así ves qué canal te trae clientes." / "…: WhatsApp, e-mail and web form. So you see which channel brings you clients." |
| 8 | `home-1103.ts:505` plans row | stays "por WhatsApp y email" |
| 9 | `home-1103.ts:591` home FAQ | stays, `REPLY_CHANNELS` |
| 10 | `platform-map.ts:47` | stays, `REPLY_CHANNELS` |

**FAQ Q-02, the answer** (on the website the reader is the agency, so it is addressed to the agency, not to the end customer; Audit's "un compañero te contesta" speaks to the customer):

| | Answer |
|---|---|
| **ES** | Consultas por ⟦canales⟧. Las del formulario web te llegan con su ficha y una tarea, y las contesta tu equipo. |
| **EN** | Enquiries on ⟦canales⟧. Those from the web form reach you with their record and a task, and your team answers them. |

The second sentence follows the key `webform`.

**For the owner: the demonstration contradicts Prod.** These places show an automatic reply to a web form:
- The web-form run of the demonstration (`home-demo.ts:238–241`) shows "Respuesta por email · martes 11:33" with an automatic reply to Sofía, two minutes after "Enviar".
- The task card "Gana nuevos clientes" (`agency-tasks.ts:42`) shows a valuation form marked "Pide valoración · respondida".

The question for the owner:
- **Does the finished product answer a web form automatically?**
  - If yes: the preview stays as it is under V-1 = A. For the public release this is a "noch nicht" line, with the reply approval for the form channel as its condition.
  - If no: Copy writes the form run to end with the task, "Contesta tu equipo", and the card to say "Pide valoración · tarea para tu equipo".

## 2c. After the owner's decision FORMULAR-ANTWORT = JA (04.12. 17:34, 561b8187)

**The decision:** a web-form enquiry gets an automatic reply by email, like a mail enquiry. Lead builds it, staging first; Prod comes with its own line.

**What this changes in §2b:**
- **The Q-02 sentence of §2b is withdrawn.** "…y las contesta tu equipo" would be false as soon as the form reply is live. It is not built, not even keyed. Q-02 stays as it is today.
- **Until the Prod proof** (`webform` still "soon" in the register): §2b applies. Every sentence uses `REPLY_CHANNELS`; only the origin line `:106` names the form.
- **From the Prod proof on** (`webform` "included", with the reply proven): **§2 applies again, with its three new texts.**
  - meta.description (shortened), Q-02 (the new question) and `:100` (the new line).
  - `:62` may then list the form too: the next step, "Responde en nombre de tu agencia", is then true for the form as well.
  - `:505` stays "por WhatsApp y email". The reply leaves by email, never on the form (RV6 C-4).
- `home-demo.ts:238–241` and `agency-tasks.ts:42` stay as they are.

---

## 3. FAQ Q-20 (Outlook)

- Copy confirms that the answer stays as delivered in `d020f99` §3a while Outlook is not live.
- Once Outlook is live in Prod (topic 5), it goes back to "Sí, con el buzón de tu agencia, junto con nosotros."

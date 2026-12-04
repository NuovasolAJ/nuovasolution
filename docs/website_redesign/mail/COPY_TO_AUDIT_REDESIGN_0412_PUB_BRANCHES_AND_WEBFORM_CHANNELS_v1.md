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

## 3. FAQ Q-20 (Outlook)

- Copy confirms that the answer stays as delivered in `d020f99` §3a while Outlook is not live.
- Once Outlook is live in Prod (topic 5), it goes back to "Sí, con el buzón de tu agencia, junto con nosotros."

# K-BAU 30.11. — where a visitor sees each of Copy's fourteen points · for RV6 and Audit (v1)

**Deployment:** commit `9bc3ed7` = `dpl_ASMhkMsnnRPYiDbLwkepCreZScS2` on the protected preview
`https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app` (`/api/build` confirmed 16:03 Madrid, env preview, mode stub).
**Order:** the owner's line of 30.11. (K-BAU, relayed by Audit and given by the owner directly to Redesign: "bring K-1 bis K-14 in ES und EN auf die geschützte Vorschau"). Source: Copy's `COPY_TO_REDESIGN_AUDIT_1130_V1A_TEXT_CHECK_AND_PROD_LIST_v1.md` (29f08a9, K-7 as corrected in 68f6cdd). Built on top of `6129177`, nothing else: no hero change, no layout change; Q-2 not decided, so K-7 carries no number. Public release closed.

**Checked by Redesign on this deployment** (`kbau-where.mjs`, `kbau-why.mjs` in `evidence/`, build read at start and end of every run, unchanged): every new text is in the page where listed below, and **no old text of the fourteen is left anywhere in the DOM** of the eight routes read (`/`, `/faq`, `/packages`, `/platform/crm`, `/contact?interes=trial&plan=essential`, `/trial`, `/app/reports`, `/app/reports/email`), ES and EN, 1366 × 768 and 390 × 844.

| # | Page | State / action needed | Width | Note |
|---|---|---|---|---|
| K-1 | `/{es,en}/faq` — group "Qué hace NuovaSolution / What NuovaSolution does", question "¿Responde de noche y los fines de semana? / Does it answer at night and at weekends?" | open the question (accordion) | both | not on the home page: the home shows four other questions; this one is behind "Más preguntas / More questions" (→ `/faq`) |
| K-2 | `/faq` — group "Prueba, planes y precio / Trial, plans and price", "¿Tengo que hablar antes con un comercial? / Do I have to talk to a salesperson first?" | open the question | both | behind "Más preguntas" |
| K-3 | (a) home `#start`, "Cómo empezar con Essential", step 3; (b) `/contact?interes=trial&plan=essential`, the steps | (a) scroll to the start section; (b) none | (a) **desktop only** — the steps list is `m-hide` on the phone; (b) both | (b) is the page the "Prueba Essential" button opens |
| K-4 | home `#plans` and `/packages`, the Essential card's differences | scroll to the plans | **phone only** (390): the plan cards are `display:none` from the desktop breakpoint, the desktop shows the comparison table instead; also inside the phone's closed "compare" details | see "Observations" |
| K-5 | `/{es,en}/platform/crm` | none | both | a deletion: the note "empieza como dos fichas / starts as two records" is gone; nothing new to see |
| K-6 | home `#start`, the small line under the steps (`data-entry-small`) | scroll to the start section | both | |
| K-7 | home, closing block, the line **above** the button (`data-phone-core="close"`) | scroll to the end | **phone only** (`m-only`); under the button "Sin tarjeta. Las condiciones, por escrito." (`close.small`, unchanged) stands once | |
| K-8 | — | — | — | **still not rendered**: no component reads `phoneCore.plans` on 9bc3ed7; the source is kept true only. Nothing to look for |
| K-9 | `/faq` — group "Prueba, planes y precio", "¿Responde desde el WhatsApp de mi agencia? / Does it reply from my agency's WhatsApp?" | open the question | both | behind "Más preguntas" |
| K-10 | `/faq` — group "Tus datos / Your data", "Si indico mi horario, ¿lo respeta el asistente? / If I enter my opening hours, does the assistant respect them?" | open the question | both | behind "Más preguntas" |
| K-11 (EN only) | (a) home `#plans` and `/en/packages`, the comparison table row "Properties that fit, and follow-up with permission"; (b) the Growth card's difference "Suggests properties that fit each client." | scroll to the plans | (a) **desktop only** (the table is hidden on the phone); (b) **phone only** (cards) | ES unchanged by design |
| K-12 | `/{es,en}/app/reports` | signed in, **and** the backend has no weekly report for the agency yet (`awaiting_contract`) | both | **not producible on this preview** — see "Account pages" |
| K-13 | `/app/reports` (footnote under the figures) and `/app/reports/email` (context line) | signed in, **and** a report in which at least one figure is missing (null) | both | **not producible on this preview** — see "Account pages" |
| K-14 | `/{es,en}/app/reports/email`, the lead under the heading | signed in (stub session) | both | visible without further action |

## Account pages (K-12 to K-14): the way in and the state

- **Way in on this preview:** the preview runs in stub mode. A stub session is set by opening
  `/api/bff/auth/login?stub=1&next=/es/app/reports/email` (or `…&next=/en/app/reports`) on the preview host. **No account, no password and no vault entry are needed or used**; the route exists only in stub mode and answers 404 elsewhere. The preview's own access protection (Vercel) applies as for every other page.
- **K-14:** reachable as above, ES and EN, both widths.
- **K-12 and K-13 cannot be produced on this preview without a change.** In stub mode the report is always the complete example report (`lib/contracts/reports.ts`, `stubReport`): there is never an `awaiting_contract` state (K-12) and never a missing figure (K-13). Both states exist only with a real backend: K-12 when the backend has no weekly report for the agency (refusal `unknown_op` / `invalid_input` / `not_found`), K-13 when a report arrives with a figure set to null. That needs a staging-mode build with a test agency in staging (`fflmmzapksycjfdcjdtd`) — a different deployment, not covered by today's line, and nothing on production. **RV6 reports K-12 and K-13 as unchecked with this reason**; their source text is in `lib/content/app-words.ts` (`report.awaiting`, `report.notMeasuredLine`, `report.notMeasured`) at commit 9bc3ed7.

## Observations (not changed; outside the fourteen points)

1. **K-4 and K-11 (b) have no place on the desktop.** The Essential and Growth differences live only in the plan cards, which the desktop hides in favour of the table. A desktop visitor never reads the Essential weekly-report line. Owner's call whether that matters; no change made.
2. **"Listings that fit" stays in EN** as the title of the matching item inside the opened "Grow" area (`home-1103.ts` functions list). Copy's K-11 named only the Growth card and the plans row; the third place is passed to Copy, not changed.

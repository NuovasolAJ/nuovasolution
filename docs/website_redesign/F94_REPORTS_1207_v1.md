# F94 — the weekly report in the agency login: three errors fixed (branch `f94_reports`, base `85d14be`)

Redesign, Monday 07.12.2026. Order: Audit 49ea40af (owner line relayed): fix the three errors on `/es/app/reports` on an own branch
from `85d14be`, prove three contexts (es/en · trial/essential/growth · a week without data) locally with screenshots, give the commit
id to Audit, **no push**.

Status: **implementiert und wartet auf unabhängige technische und finale Prüfung.** Nothing of this is on any deployment. The
branch is not part of K-22 (K-22 = exactly `85d14be`).

## 1. The three errors and what was done

| # | Error as reported | Cause in the code | Fix |
|---|---|---|---|
| 1 | Counts the backend did not send were shown as **0**, while the page's own lead sentence says "lo que no se mide no aparece como cero" | `lib/contracts/reports.ts` `reduce()` wrote `received: num(c.received) ?? 0`, `answered: … ?? 0` (same for `previous`), so the headline figure, the handled line and the trend read a 0 that was never measured | `counts.received` / `counts.answered` and `previous.received` / `previous.answered` are now `number \| null`; `null` renders the existing "No medido / Not measured" word; the trend paragraph renders only when both weeks' `received` are numbers; the email's "Last week" figure and the subject's count follow the same rule |
| 2 | The week ran **Monday to Monday** ("5 oct 2026 – 12 oct 2026"), although the Monday email and the contract name Monday to Sunday | the local stub wrote the end as `Date.UTC(…, 23:59:59).toISOString()` = `…T23:59:59Z`; formatted in `Europe/Madrid` that instant is Monday 01:59:59, so the Sunday became the Monday | (a) the stub now writes the period as the contract names it (`REPORTS_CONTRACT_REQUEST_1010.md` §2: `…T23:59:59+02:00`); (b) a guard in `components/app/weekly-report.tsx` `fmtPeriodEnd()`: if the end instant's local hour in the tenant's timezone is before 12:00, the day before is shown — this catches both a UTC-written end (`…T23:59:59Z`) and an exclusive end (`2026-10-12T00:00:00+02:00`). **API's answer (07.12., via Audit, second commit):** the backend sends `period.last_day` = the Sunday as `YYYY-MM-DD` next to `to` (`…T23:59:59+01:00`, summer `+02:00`). The page now shows `last_day` as named, no instant conversion (`fmtPeriodEnd(…, lastDay)`, contract field `period.last_day`, validated as a bare calendar day). The guard stays as the fallback for a report without `last_day`: API has not read the login report's own payload, and the backend also sends `to_is_exclusive: true` next to a 23:59:59 end, which is contradictory |
| 3 | Broken sentences when a part was missing: "No medido acordadas por el equipo", "en los canales conectados: ." | the handled and chances lines were filled with `{n}` placeholders even when the number was `null`; the basis sentence was filled with an empty channel list | the lines are **recomposed from the existing wording only**: the handled sentence is split at " de " / " out of " and the second half is dropped when `received` is null; the chances sentence is split into its three parts and only the measured parts are joined (` · `), none measured = "No medido"; the basis sentence drops `: {channels}` when the list is empty. No new text; Copy's words unchanged |

Also: the "Last week" line in the email and the trend on the page no longer show when the previous week has no `received`;
open-action dates and the period are formatted in the tenant's timezone (`period.timezone`, default `Europe/Madrid`).

One visible side effect of the recomposition in (3): the chances line joins its three parts with ` · ` throughout; on `85d14be`
the first two parts were joined with `, ` (… "6 visitas pedidas, 4 acordadas por el equipo · 2 valoraciones pedidas"). Words
unchanged, punctuation unified. If Copy wants the comma back, it is one separator in `joinMeasured()`.

## 2. Local stub variants (stub mode only, never on a deployment with a backend)

`/{locale}/app/reports?stub=<variant>` and `/{locale}/app/reports/email?stub=<variant>`, read only when `integrationMode() === "stub"`:

| variant | plan | week |
|---|---|---|
| `growth` (default) · `essential` · `trial` | growth · essential · essential in the trial | the example week 05.10.–11.10.2026 |
| `growth-empty` · `essential-empty` · `trial-empty` | as above | 30.11.–06.12.2026, nothing sent: `counts: {}`, `basis.channels: []`, `previous: null`, `open_actions: []` |
| `growth-utc` · `growth-excl` | growth | the example week with the end written as `2026-10-11T23:59:59Z` / `2026-10-12T00:00:00+02:00` and **no `last_day`** — the two fault encodings of error 2, the guard path |
| `growth-ld` | growth | `last_day: "2026-10-11"` next to `to: "2026-10-12T15:00:00+02:00"` (the guard alone would print the Monday) — precedence check: the named day wins |

The default and `-empty` variants carry `last_day` as API sends it (`2026-10-11` / `2026-12-06`).

The query value is cut to 20 characters and never leaves the page; in `live` mode it is ignored.

## 3. Proof (local production build of the worktree, port 3181, Playwright 1366×900, stub session)

Probe: `evidence/f94_1207/f94-probe.mjs <base> <outDir>`; result `evidence/f94_1207/f94-probe-f94_reports-local.txt`;
36 full-page screenshots `f94-report-<locale>-<variant>.png` / `f94-email-<locale>-<variant>.png` (second commit: 9 variants).

Clauses per row: state = report · period "5 oct 2026 – 11 oct 2026" (or "30 nov 2026 – 6 dic 2026") · empty week: headline value
and handled line = "No medido"/"Not measured", chances line = that word, every `data-report-count` = `null`, no trend, basis
sentence without ": ." · example week: handled value 23, chances line starts with "6 ", trend full · generic: none of the
fragments "No medido acordadas", "No medido recibidas", "de No medido", "out of Not measured", ": ." in the page text · email: text
present, no fragment, period ends on the Sunday ("11 oct"/"6 dic"), never "12 oct"/"7 dic".

**Result (first commit `befc518`): 16 report rows + 16 email rows = 32 JA, findings 0.**
**Result (second commit, `last_day`): 18 report rows + 18 email rows = 36 JA, findings 0** — incl. `growth-ld` printing "11 oct 2026" where the guard alone would print the 12th.

### The probe fails on the fault state (dry run against the unchanged base `85d14be`)

Same probe, same clauses, against a local production build of `85d14be` (worktree `website_enterprise_redesign`, port 3182):
`evidence/f94_1207/base-85d14be/f94-probe-base-85d14be-local.txt`, three screenshots next to it. **Findings 62.** Read honestly:

- Error 2 fails on **every** row of the base: page "5 oct 2026 – 12 oct 2026", email "del 5 oct 2026 al 12 oct 2026" — the clause
  sees the fault.
- Errors 1 and 3 fail on the base only in the six `-empty` rows, and there because the base **cannot** show an empty week (it
  ignores `?stub=`, the old stub has one fixed week). So for errors 1 and 3 the dry run proves that the clauses do not pass
  vacuously on a page without the fix; it does not reproduce the "0" and the "No medido acordadas" rendering itself. Those two
  came from Audit's observation on the deployment and are prevented in the code by the `null` type and the recomposition
  (section 1); the only way to render them locally would have been to add the empty week to the old stub, i.e. to change the base.

## 4. Open

- ~~**API:** which exact string does the backend send as `period.to`?~~ Answered 07.12.: `to` = `…T23:59:59+01:00` plus
  `last_day` = `YYYY-MM-DD`; built in the second commit. Still open on API's side: `to_is_exclusive: true` next to a 23:59:59 end
  (contradictory), and whether the login report's payload carries the same fields — until then the guard stays.
- Copy: the ` · ` separator in the chances line (section 1, side effect) — keep or restore the comma.
- The branch waits for Audit's and RV6's reading; it goes onto a deployment only with the owner's own push line.

## 5. Files

`lib/contracts/reports.ts` · `components/app/weekly-report.tsx` · `components/app/weekly-email.tsx` ·
`app/[locale]/app/reports/page.tsx` · `app/[locale]/app/reports/email/page.tsx` · this note · `docs/website_redesign/evidence/f94_1207/`.
`npx tsc --noEmit` clean, `npm run build` clean.

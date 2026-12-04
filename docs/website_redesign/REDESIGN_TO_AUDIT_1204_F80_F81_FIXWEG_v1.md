# F80 / F81 — Redesign's fix paths, effort and risk (for Audit, Thu 04.12.2026, read-only; nothing built, nothing pushed)

Source: RV6's pre-check `RV6_V1_PUBLIC_PRECHECK_1204_v1.md` (08940bd), Audit's numbers 976f3cc4. Code read = `3446b18` (`dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z`), unchanged in `lib app components`.

## F80 — the public view is not wired (`VIEW_DEFAULT = "target"`, `live()` ignores `view`)

**What the code says, and why.** `live(keys, _view)` (`claims.ts:91`), `resolveSwitches()` returning `VIEW_DEFAULT` for every request (`view.ts:21`), `publicShowsAll = () => true` (`claims.ts:80`) are not an omission: they are commit `32236c1` of 23.11., built on the owner's line of 23.11. and his clarification of 20.11. 16:18 ("no marks, no hidden main functions, no gate as a launch mechanism; the customer pages carry the finished product; what is not proven in production is an open launch point in Audit's register, not a line on the page"). The middleware still reads `?view=` into the cookie `nuova-view` and the header `x-nuova-view` (`middleware.ts:29`); only `resolveSwitches()` no longer reads the header. The 30+ pub variants RV6 lists are the remains of the view that line removed. So F80 has two honest fix paths, and the choice is the owner's, not Redesign's:

### F80-W1 — keep the owner's line of 23.11., make the code say so (Redesign's recommendation unless the owner reverses 23.11.)

Delete the dead branches: the pub variants in `faq.ts`, `capabilities.ts`, `platform-map.ts`, `home-1103.ts`, `product-views.tsx`, the four `view === "public"` checks (`plans-table.tsx:66`, `flow-story.tsx:59`, `home-1103.ts:303`, `platform/[slug]/page.tsx:52`), `publicShowsAll`, the `view` parameter of `live/shows/offered/planCell/planRowShown/plansTableShown/trialLive` (54 call sites, mechanical), the `?view` handling in the middleware and `switchQuery`. `ClaimView` stays as a type only if a caller needs it. The register `claims` stays as it is (API's record). The pub texts stay in git history and in Copy's own files — Copy must agree to their removal from the source (they are Copy's words).
- Visible change on the page: **none** (every deleted branch is unreachable today). Proof: the full page text ES/EN of all routes equal before and after (RV6's "character-equal" criterion, my probe reads the text after the reveal), plus the K-20/K-21 probe as the regression guard.
- Effort: ~3 h code + 1 h proof. Risk for 11/11: none in content; a new build is a new `dpl_…`, so RV6's eleven JA stay bound to 3446b18 and the new state gets the regression probe.
- What it does NOT do: it does not make the public site say less. The 17 unproven keys of RV6 §3.2 stay on the page — by the owner's line. The gap list belongs in his V-1 line (RV6 §8.2), not in the code.

### F80-W2 — wire the public view again (Audit's request; needs the owner's own line, because it reverses 23.11.)

1. `claims.ts:91`: `live = (keys, view) => !HIDDEN_BOTH… && (view === "target" || every key isIncluded)`; `publicShowsAll` → `view === "target"`. (10 min)
2. `view.ts`: on the live build (`integrationMode() === "live"`) `view: "public"`; otherwise read `x-nuova-view` again, default `"target"` so the preview keeps the target view and `?view=public` shows the public one on the same build. `VIEW_DEFAULT` becomes the preview default only. (20 min)
3. `channelOn` stays `isIncluded` (already view-independent, RV6 §3.3 "in order").
4. The dead branches come back to life untested since 23.11. — the known gaps must be checked before anything is named: `planCell` returns `"soon"` for public cells (`claims.ts:167`) and the table markup has no `soon` cell word since Copy D-2 (`planCellWords` = in/out/optional) → either the row is hidden (`planRowShown` must then read the view again) or a word is needed from Copy; `plansTableShown` → false in public → the "Qué incluye" block of Copy §20 P-5, whose code path has to be verified; `/packages` loses the billing section (`live("plans")`), the report loses the extended tier, the FAQ loses 12 questions without pub, the platform map 10 entries; `trialLive` → false → `/signup` redirects (this also closes F81) and the 14-day lines bound to `trial` disappear where they are bound. (verification ~2 h, fixes unknown until verified)
5. Measurement: the public view across ALL routes, ES/EN, 360/390/1366 — RV6 §6.2 says it never measured anything but the home; my probes likewise. (~1 day for Redesign's own run; RV6's run on top)
6. Copy: the 30+ pub variants were last read on 20.11.; Copy must re-read them against today's register before they go public (Copy's effort, not mine).
- Effort: ~0.5 h wiring + ~2 h verification + ~1 day measurement + Copy's review; fixes found in step 4 on top. Risk for 11/11: in the target view none if steps 1–2 are done cleanly (the preview still renders target; my K-20/K-21 probe is the guard). Risk for V-1: the public site becomes visibly smaller (no comparison table, no billing, fewer FAQ, fewer platform entries) — exactly what the owner ruled out on 23.11.; he must see that picture before his V-1 line.

**DECIDED: F80 = W1** (the owner, 04.12. evening, relayed by Audit, c89e582b: "alles zeigen, auch Features, die bis zum Launch live sein werden" — 23.11. confirmed, no gate). Monday order as proposed: (1) F81 + (a) + (c) in one build, one probe, the push line K-22; (2) the W1 clean-up of the dead pub branches (~4 h) as its own build after Copy's consent, proof = the page text of all routes ES/EN character-equal; (3) register catch-up taskList / dailyVoice / model3d, webform only with Copy's ⟦canales⟧ line; (4) (d) and the villa (C on Way 1) on their own lines. No push before the line.

**Copy's consent to the W1 clean-up** (5509702, `mail/COPY_TO_AUDIT_REDESIGN_0412_PUB_BRANCHES_AND_WEBFORM_CHANNELS_v1.md`, relayed by Audit), Redesign's build rules from it: (a) in `byKey` and in every `live(...) ? A : B` the A branch stays word-for-word, B is deleted — no rewording on the way; (b) the register `claims`, `HIDDEN_BOTH` (otherLanguages) and `REPLY_CHANNELS` stay; (c) the deletion commit is named before any push, proof = a text dump of ALL pages ES/EN before and after, identical (the dump probe reads every route after the reveal, both locales, and diffs byte-equal); (d) no pub text returns from the history. **Webform catch-up in ⟦canales⟧:** arrival sentences may name the form; reply sentences must not say the reply goes out via the form (RV6 C-4, the `REPLY_CHANNELS` restriction does that for the replies row — the other reply sentences need the restriction too, to check per site); Copy's three new texts for it are in the file (meta.description, FAQ Q-02 question, `home-1103.ts:100`); the plans table stays "por WhatsApp y email". Audit's own condition: the register line must say that a form enquiry is answered in production and over which channel (Audit clears it with Lead, T34 P1); until then `webform` enters the arrival sentences only (`:62`, `:106`, `:505` of the file's references). Q-20 stays as d020f99.

**Redesign's reading (before the decision):** W1 and W2 are not two fixes for one bug; they are two product decisions. Audit should put the choice to the owner with RV6's §3.2 list: W1 = the finished product with a dated gap list in his V-1 line; W2 = a smaller public site that says only what production proves. Redesign builds either on his line; no build before it.

## F81 — `/signup` reachable, protection hangs on `trialLive()` (always true)

**Fix independent of the view:** `signup/page.tsx:23` → `if (!isIncluded("publicSignup")) redirect(localePath(locale, "/contact"))`; `login/page.tsx:63` → `showCreate={isIncluded("publicSignup")}` (no "Crear cuenta" link); `trialLive` (`claims.ts:195`) → `isIncluded("trial") && isIncluded("publicSignup")` so every other caller follows the register, not the view. `/trial` already redirects to `ESSENTIAL_HREF` (`trial/page.tsx:34`, the request form), which is the 13.11. decision's target — unchanged. The BFF route `/api/bff/signup` stays (the app's own account flow uses it; it is not linked from any public page once the two lines above are in) — Audit/API decide whether it should refuse while `publicSignup` is "soon" (API's route, not mine).
- Proof: ES/EN `/signup` → 302 to `/contact`; `/login` without the create link; `/trial` → the request form; nothing else changes (page-text equality elsewhere).
- Effort: ~30 min + build + probe. Risk for 11/11: none (K-20/K-21 surfaces untouched; regression probe runs anyway). Works the same under W1 and W2.

## Register catch-up (RV6 §3.1: `webform`, `model3d`, `taskList`, `dailyVoice` → "included")

One line each in `claims.ts`. What each one changes on the page **today** (target view, `live` ignores the view):
- `taskList`, `dailyVoice` → nothing visible (no surface reads `isIncluded` for them). 5 min, no probe needed beyond the regression guard.
- `model3d` → nothing visible (`planCell` returns "order" for it regardless; the sub-page `property-experience` stays `publish: "hidden"` in `capabilities.ts`, its own switch). 5 min.
- `webform` → **visible**: `channelOn = isIncluded` (`claims.ts:114`) feeds every ⟦canales⟧ sentence (24 placeholders, 22 render sites) — "por WhatsApp y email" becomes "por WhatsApp, email y formulario web" everywhere a sentence is not restricted to `REPLY_CHANNELS`. That is Copy's wording question (RV6 C-4: a sentence about replies must not name an arrival channel — the restriction handles the replies row, the other sentences change) and the owner's picture; it needs Copy's line before the key moves. 5 min code + Copy + probe of every ⟦canales⟧ sentence ES/EN (~1 h).
- Under W2 the four keys also decide what the public view shows; under W1 they are the register's truth only.

## Order Redesign proposes for Monday (all on the owner's lines, no push without his line)

1. F81 (30 min) and Monday (a) and (c) — small, text-equal elsewhere, one build, one probe, one push line.
2. The owner's decision W1 / W2 for F80, with RV6's §3.2 list in front of him; then the chosen path.
3. The register catch-up: three keys at once; `webform` only with Copy's ⟦canales⟧ line.
4. (d) and the villa ride on their own lines (K-22).

Status: nothing here is built; this is Redesign's reading for Audit's and the owner's decision.

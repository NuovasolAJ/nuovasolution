Step 2 of the owner's evening package (04.12.; order repeated 06.12.): W1 — the dead public-view branches removed. LOCAL build, measured
locally; NOT pushed. Push line still owed by the owner: K-22 (Monday 07.12., ONE push with c5b6b2a + this commit, one dpl_…).
RV6 measures once on the deployment id after the push (w1check.mjs 226/36, w1hrefcheck.mjs 875 with the V-7 list below). A local run is
a pre-check, never a verdict (RV6's probes say so themselves in their output).

Reference states: 3446b18 = dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z (the alias; RV6's before-states mobile-1204-3446b18.json and w1-href-ref-3446b18.json)
and c5b6b2a (step 1, local build, dump taken 06.12. before W1 = scratch `local-step1`).
Local W1 build: `npm run build` + `npx next start -p 3179` on this tree (server PID 4508; /api/build local stub, no commit bound).

WHAT CHANGED (41 files, +390 / -581; `git show <this commit> --stat`)
- lib/claims.ts: `ClaimView`, `publicShowsAll` and the `view` parameter of live / shows / channelKeys / withChannels / planCell / planRowShown /
  plansTableShown / trialLive / entryAction are gone. KEPT word for word (RV6's "works and must survive"; Copy condition 2): the register
  `claims`, `HIDDEN_BOTH = ["otherLanguages"]` (plans table 19 rows), `REPLY_CHANNELS`, `channelOn = isIncluded`.
- lib/view-query.ts, lib/view.ts, middleware.ts, components/site/preview-switch.tsx: `?view=` is no longer read or written (cookie `nuova-view`,
  header `x-nuova-view` gone); the preview switch keeps the headline face. Its links lose `view=target` -> V-7 list (12 links, 6 routes).
- lib/content/home-1103.ts (byKey/V/same, every *Public and `view ===` branch), faq.ts (pub, titlePub, titleKeys), platform-map.ts (pub, linePublic),
  capabilities.ts (leadPublic/h1Public/navLinePublic/scenarioPublic/pubKeys), example-report.ts (view args), plans.ts (view arg),
  components/site/product-views.tsx (*Public rows), lib/i18n/dictionaries/es.ts + en.ts (preview.linePublic, flow.cards.answerPublic,
  demo.channelPublic, platform.leadPublic, contact.leadPublic, footer.brandLine): deleted. The rendered branch stays character for character
  (Copy condition 1); nothing comes back from history (condition 4).
- 25 pages/components: `view` prop removed; the attributes that only echoed it removed (data-view on the page roots, data-fn-view, data-plans-view,
  data-report-view, data-trust-view, data-example-view, data-demo-view on the demo root). Kept: the tabpanel's data-demo-view={channel}
  (hero-demo.tsx:219) and product-views' data-view="conversation|board|…" (different attribute, same name). globals.css targets none of the removed ones.
- NOT touched on purpose (RV6's silent-failure note): `ctaLinePublic` (example-report.ts — it IS the rendered text, page.tsx:69), `faqPublicAnswer`
  (packages/page.tsx, rendered via `trial = false`), `platform-map.ts entryHref` (/es/platform compares 59/59 links unchanged).
- contact/page.tsx keeps `resolveSwitches()` for `s.live` (the form sends only on a live build); example-report and packages keep it for `display`.

INSTRUMENTS (this folder)
- text-dump.mjs <base> <outDir> <routes.txt>   (byte-identical to evidence/step1_1204/text-dump.mjs; textContent incl. <noscript>, reducedMotion, 36 routes x es/en)
- docs/website_review/w1_1207/checks/w1check.mjs (RV6, d9a5155)  -> w1check-lokal-w1.{log,json}
- docs/website_review/w1_1207/checks/w1hrefcheck.mjs (RV6, 3035055) -> w1hrefcheck-lokal-w1.{log,json} (no list) and w1hrefcheck-lokal-w1-mit-liste.{log,json} (with v7-erklaerliste-w1.json)
- v7-ohne-tel-lokal.mjs <base> <refJson> <explJson> <outJson> (mine; RV6's extraction JS copied word for word; drops the reference's tel: links)
  -> v7-ohne-tel-lokal-w1.{log,json}. Needs `playwright` resolvable from the script's directory (run from the scratch pw folder).

RESULTS
1. tsc --noEmit: 0 errors. `npm run build`: clean. Grep for ClaimView / `.view` / *Public fields in app, components, lib, middleware.ts: 0 hits.
2. Text dump c5b6b2a vs W1 (Copy's condition 3): 74/74 files byte-identical, `diff -rq` empty, per-file sha256 in text-dump-step1-vs-w1.txt (74 same, 0 DIFF).
   => W1 changed no character of the rendered text of any route, either locale.
3. RV6 w1check.mjs against 3446b18 (local pre-check): 36/36 rows ran, 224/226 section pairs + 36/36 h1 compared, 20 findings — ALL of them step-1
   (c5b6b2a) or environment deltas already listed in evidence/step1_1204/README-step1-1204.txt, none from W1 (proof = result 2):
     home/rundgang es+en, m390+d1440  section#start.trust  970->957 (es) / 918->907 (en)     = step 1 (a) Gmail-only small line
     home/rundgang es+en, m390+d1440  section#behind       589->513 (es) / 541->470 (en)     = ENVIRONMENT: tel: row + brand-owner line need Vercel env (NUOVA_E14_PHONE); not on the deployment
     packages es+en, m390+d1440       section#plans        5189->5035 (es) / 4931->4789 (en) = step 1 (c) the two pilot lines gated by `headed`
     faq es+en, m390+d1440            section#other        1229->1285 (es) / 1254->1314 (en) = step 1 (a) Q-20 answer (Copy d020f99)
     contact es, m390+d1440           section.contact      598->578                          = ENVIRONMENT: phone row (NUOVA_E14_PHONE)
     signup es, m390+d1440            V-3 sel + V-5 h1 "Crea la cuenta…" -> "Habla con una persona."  = step 1 F81 (/signup -> /contact); the 2 uncompared pairs
   EXPECTED ON THE DEPLOYMENT after the K-22 push (announced here, before the push): the step-1 rows above (start, plans, faq, signup) with exactly
   these numbers; the two ENVIRONMENT rows (behind, contact) will NOT differ there. W1-only deltas expected: 0.
4. RV6 w1hrefcheck.mjs (V-7) against 3446b18, with v7-erklaerliste-w1.json: 13/18 routes compared by RV6's probe (594 pairs), 11 changes explained
   (6 preview-switch links on packages es/en + example-report; 5 F81 links on /es/signup), 0 unexplained href changes on compared routes.
   The 5 routes it skips locally (count differs): /es, /en, /es/rundgang, /es/contact because of the Vercel-only tel: link; /es/login because F81
   removed the create link (38 links, a count change the list cannot explain -> stays an F81 finding against 3446b18, announced here).
   v7-ohne-tel-lokal.mjs on the four tel: routes: 237 pairs compared, 6 explained (the preview-switch links on /es, /en, /es/rundgang),
   0 unexplained, forms and data-buttons unchanged. Together: 831 of 875 pairs compared locally, 17 explained, 0 unexplained; uncompared 44 =
   38 (/es/login, F81) + 4 (tel:, env) + 2 (/es/signup links whose text changed, F81 V-7b).
   Still open against the list ON THE DEPLOYMENT: /es/login V-7a (F81), /es/signup V-7b + V-7d form (F81) — not W1, and not explainable by the list format.
5. Owner rule check: no secret, no env value, no phone number added locally; `.at-strip` not renamed; no text changed (texts are Copy's).

DISCARDED RUNS (named openly): the first w1check / w1hrefcheck / text-dump runs of the afternoon hit a stale `next start` (PID 2348, from before
the session gap) whose .next had just been rebuilt underneath — my new server failed with EADDRINUSE. Symptoms: 0-char pages, 0 links on some
routes, the home with 2.3x text (no hydration -> all scenes open). Those outputs were overwritten; everything above is from PID 4508 on the W1 build,
probes run one at a time.

NOTED FOR AUDIT (not built): /example-report table "Casos abiertos" -> one card per case (RV6 proposal); /es/rundgang publicly serves the home
page (V-1 list; RV6 06.12.: canonical on /es, not duplicate content, nothing to fix in a build).

Status: implementiert und wartet auf unabhaengige technische und finale Pruefung.

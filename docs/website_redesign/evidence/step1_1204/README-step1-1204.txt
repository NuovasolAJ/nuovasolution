Step 1 of the owner's evening package (04.12., built 04.12./06.12.): F81 + Monday (a) + Monday (c) + F87 — LOCAL build, measured locally; not pushed.
Push line still owed by the owner: K-22. RV6 measures once on the deployment id after the push (its own f87check.mjs, 8 clauses, 4bbdce0).

Reference for every comparison: the alias on 3446b18 = dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z (/api/build read before and after the runs: unchanged).
Local build: `npm run build` + `npx next start -p 3179` on the committed working tree (see the commit this folder lands in).

WHAT CHANGED (8 files)
- F81  lib/claims.ts `trialLive` -> isIncluded("trial") && isIncluded("publicSignup"); app/[locale]/signup/page.tsx redirects to /contact unless publicSignup is included;
       app/[locale]/login/page.tsx showCreate = isIncluded("publicSignup"). The view (`resolveSwitches`) is no longer read on these two pages.
- (a)  lib/content/home-1103.ts:559 entry.small "Conectamos contigo tu buzón de Gmail." / "We connect your Gmail mailbox with you." (Copy d020f99 §3a)
       lib/content/faq.ts Q-20 answer "Conectamos buzones de Gmail. Si tu agencia trabaja con Outlook o Microsoft 365, dínoslo y lo vemos contigo." / EN (Copy d020f99 §3a); question unchanged.
- (c)  components/home/plans-table.tsx: the two pilot lines (`data-plans-pilot-line`, `data-plans-pilot-line-phone`) render only with `headed` (home yes, /packages no). Copy d020f99 §3b.
- F87  app/globals.css: at <= 639 px `.at-day-k15 .at-strip` is a grid (overflow visible, scroll-snap none), the six `.at-moment` pile up sticky like plans-cards/trust-lines/rep-cards/ch-extra-row (globals.css:1881-1885). `.at-strip` NOT renamed. components/home/agency-tasks.tsx: comment only.
- F87-4 app/globals.css:2343 (rundgang only, <= 639 px): `[data-tour] section > .container-default` gets `width: calc(100% - 16px)` — on 3446b18 the 8 px side margins on a 100 %-wide container made /rundgang 398 px wide at 390 (pre-existing; RV6's clause F87-4 requires 0 px on /es/rundgang).

INSTRUMENTS (in this folder, copied from the scratchpad where they ran)
- f87-f81-probe.mjs <base> <label> <outDir>  -> f87-f81-step1.txt (local) and f87-f81-ref.txt (alias 3446b18)
- text-dump.mjs <base> <outDir> <routes.txt>  -> 72 page texts per side; text-dump-diff-alias-vs-step1.txt is the full diff
- k20-k21-probe.mjs (evidence/k20-k21-probe.mjs, unchanged) local vs alias -> k20-k21-regression-step1-vs-alias.txt

RESULTS (local build, 06.12. run; the 04.12. run on the same tree read the same)
F87 (RV6's eight clauses, my own probe; RV6's verdict comes on the deployment)
  F87-1 exactly 6 cards: JA on /es, /en, /es/rundgang (and /en/rundgang), 360 and 390.
  F87-2 all 6 inside the box, scrollWidth == clientWidth (358/358 at 390, 328/328 at 360; rundgang 356/326): JA everywhere. Ref: 1821/358, 1 of 6.
  F87-3 the six texts and their order: byte-equal to the ref run (diff of the 8 text rows = empty).
  F87-4 page overflow at four scroll positions: 0,0,0,0 on all routes/widths. Ref: /rundgang 8,8,8,8 (pre-existing) -> fixed by the width line above.
  F87-5 display grid, overflow-x visible, scroll-snap none: JA. Ref: flex / auto / x mandatory.
  F87-6 desktop 1440: strip 1200x918 (rundgang 1198x917), 3 columns, gap 18 px, six cards 388x446 at the same offsets — identical to the ref run (diff of the 4 rows = empty).
  F87-7 no tap target inside the cards (0 found), smallest font 15 px: JA (same as ref).
  F87-8 all three routes: JA.
F81  /signup -> /contact (ES/EN, one redirect), /login without a signup link (ref: "Crea una" / "Create one"), /trial -> /contact?interes=trial&plan=essential (as before).
(a)  home entry.small reads the Gmail-only line ES/EN; FAQ Q-20 opened by click reads Copy's sentence ES/EN (ref: "Sí, con el buzón…" / "Yes, with your agency's mailbox…").
(c)  /packages renders neither pilot line, the table is present; the home renders both (ES/EN).
K-20/K-21 regression (local vs alias): 57 pairs compared, 0 changed, row order same, closing panel dH 0 dW 0, button 0/0, texts same — 6 of 6 cells.

TEXT DUMP, 72 pages: 38 identical, 34 differ. Every differing line is one of:
  (1) F81: "¿Todavía no tienes cuenta? Crea una" / "No account yet? Create one" gone on /login and on the 10 pages that redirect to /login (app, social, onboarding);
      /signup now lands on /contact (title, description, text of the contact page).
  (2) (a): home + rundgang entry.small; /faq Q-20 answer (read from the <noscript> twin).
  (3) (c): /packages the two pilot lines.
  (4) ENVIRONMENT, not code: the Vercel preview carries NUOVA_E14_PHONE and the brand-owner line; the local build has neither -> "Teléfono/Phone +34…" rows on /contact, /trial, home, rundgang and the "NuovaSolution es una marca de …" line differ. These lines are identical between any two builds on the same environment.
No other line differs.

NOTED FOR AUDIT (not built): /example-report table "Casos abiertos" -> one card per case (RV6 proposal); /es/rundgang publicly serves the home page (V-1 list).

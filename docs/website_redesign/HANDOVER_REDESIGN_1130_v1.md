# Redesign handover · Mon 30.11.2026, 16:30 Madrid (Audit's saving plan) · updated Thu 03.12.

**State on the protected preview (04.12.):** `4007231` = `dpl_7jQkaNPzGzus3i8a9bDTD784n2c9` — K-18 (WhatsApp demo: first reply 1.3 s, Marta's task 5.9 s, start and replay; `home-demo.ts` timings only), K-19 ("Sin / Con NuovaSolution" as two separate bordered buttons, gap 12/10 px, chosen one black, `compare-toggle.tsx` + `.cmp-*` CSS), K-17 (manual hero preload removed). Pushed on the owner's pasted line of 04.12. ("gib Audit die neue Vorschau, sobald beides umgesetzt ist"; Audit agreed). Measured on the deployment: `evidence/k18-k19-dpl-4007231.txt`, `k17-dpl-4007231.txt`. RV6 (`nuovasolution-d6`) measures once on Audit's (`nuovasolution-n8n-system-dc`) order; Copy `nuovasolution-fb`; Hosting `nuovasolution-n8n-system-7b`. K-16 closed JA on 903b849 (RV6 2e8b956).
Before that (03.12., evening): `903b849` = `dpl_57Q4Evm5FbQF6f54yUraahN7v8Eg` — K-16 correction after RV6's finding on fec809d (95cdd18: K1, K-11b, K-15, F22a all JA; K-16 EN 1366 the one-line button 48 px against 66): the plans foot row as a subgrid, all three buttons at the shared row's height (CSS only, `app/globals.css` end block "K-16"), pushed on the owner's line "K-16b-PUSH = JA". Measured on the deployment: ES/EN 1366 all 66 px, tops equal (`evidence/k16-dpl-903b849.txt`); fold unchanged. RV6 measures K-16 alone, once, on Audit's order. **K-17 built locally on Audit's order (04.12.), `6a831a9`, NOT pushed:** the manual `preload(PICTURE)` in `hero.tsx` removed — the `<img fetchPriority="high">` already yields the one responsive preload; measured phone-first with fresh contexts against the alias: before 960 + 1920 (45 + 149 kB) on 360/390, after 960 only; desktop unchanged (`evidence/k17-local-1204.txt`, `k17-dpl-903b849-before.txt`). Push only with the owner's own line after the topic-16 acceptance (Audit).
Before that (03.12., afternoon): `fec809d` = `dpl_5J3kh4Chzqdu8ZvpbjfwKpnFja3W` — the owner's line of 03.12. built: hero photo K1 (Pexels 34688219, four WebP widths, credit, licence record; the closing panel's faint picture follows) and K-11b (EN "Properties that fit", `home-1103.ts:107`, title only). The owner also decided the 360-px question: the task card in the first screen is enough, the main action may follow after a short scroll (EN −26 px at 360 × 640 accepted). Checks on the deployment: `evidence/k1-k11b-dpl-fec809d.txt`, fold rows `evidence/fold-es-en-local-k1-1203.txt` (1366 × 768 ES 86 / EN 43 px, unchanged), shots `k1_1203/`. Handed to RV6 (nuovasolution-91); Audit's and Copy's sessions were not listed on 03.12. — the owner relays or they report in. Public release closed.
Before that (30.11., 18:12): `7bfb496` = `dpl_3ZAH5N1yenfLfGvmbiy3foK6UiZE` — K-BAU (9bc3ed7, RV6 ba287be: 44/44, K-12/K-13 unchecked with reason) + K-16 (5c918e6, plan buttons at one height) + K-15 (example day, six cards with pictures from the site's own product views, Copy JA 7bfb496). RV6 has not measured K-16/K-15/K1/K-11b on the deployment; that is Audit's call.
**Local, not pushed:** this handover's update of 03.12. and the candidate record row.

## Done today
- V-1 = A pictures: `v1_1130_100prozent_dpl/` (build-bound to 6129177), `v1_1130_100prozent/` (dev). RV6 picture finding closed (e00c412 → ee939f1).
- F22a = YES on 6129177 (RV6 e4bfde2): 1366 × 768 main action in the first screen, ES 86 / EN 43 px with the preview band.
- Hero candidates without US sockets: K1 Pexels 34688219, K2 Pexels 20200279, licence pages `hero_candidates_1130/licence-*`, side by side `K1-K2-side-by-side-{es,en}.png` (montage, no code), `HERO_KANDIDATEN_1130_v1.md`.
- K-BAU built, pushed on the owner's own line, checked on the deployment: `K_BAU_1130_STELLEN_FUER_RV6_v1.md` (page, state, width per point; `evidence/kbau-where-9bc3ed7.txt`, `kbau-why-9bc3ed7.txt`).
- Own skill `.claude/skills/nuovasolution-website/SKILL.md` (a6ad8eb).

## Next step
RV6 measures the fourteen points once on `dpl_ASMhkMsnnRPYiDbLwkepCreZScS2`. Nothing changes on the branch until then. K-12 / K-13 are not producible on the stub preview (needs a staging build with a test agency) → RV6 reports them unchecked with reason.

## Open owner lines
1. **Hero photo:** decided 03.12. = K1, built in `fec809d` (closed).
2. **360-px button:** decided 03.12.: the task card in the first screen is enough; the main action may follow after a short scroll (closed, nothing to build).
3. **Q-2:** decided by the owner on 30.11. (relayed by Copy): the site names 14 days; the 7 days only once the pilot terms are fixed. K-7 without a number is final — nothing to build.
4. **Desktop has no plan cards:** K-4 and K-11's Growth line are read on the phone only. Copy: no finding, the table carries the same statements.
5. **K-11b (EN title "Listings that fit" → "Properties that fit", `home-1103.ts:107`, title only):** Copy 6e2d5e5; the owner's line 03.12. = JA, built in `fec809d` (closed).
6. **K-12 / K-13 on staging:** a staging-mode preview with a test agency, if the owner wants them checked before launch.
7. **K-16 push (plans table: three black buttons at one height, desktop, layout only):** built and measured locally, `5c918e6`; pushed only after RV6's result on 9bc3ed7 and with the owner's own line. K-15 (owner: A with 11:39-W, push line given, after Copy's picture approval): **blocked on the picture source** — Copy's rule asks for real app crops, and only 08:30 has one today (`/app/brief`); 11:39, 13:20, 16:00, 18:00 and 23:40 have no app view with fictional data reachable without Daily/Hosting on staging. Three ways put to Copy and Audit (17:40): page's own product views (~2 h, relaxes the rule), staging crops with Daily/Hosting (~1 day), or option B (block removed). Nothing built.
8. **Public release (V-1):** a separate owner decision; only the version the owner accepts goes online.

## Sessions (30.11.)
Redesign nuovasolution-5a · RV6 nuovasolution-91 · Copy nuovasolution-fd · Audit nuovasolution-n8n-system-a5.

Status: implementiert und wartet auf unabhängige technische und finale Prüfung.

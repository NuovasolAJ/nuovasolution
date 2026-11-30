# Redesign handover · Mon 30.11.2026, 16:30 Madrid (Audit's saving plan)

**State on the protected preview (18:12):** `7bfb496` = `dpl_3ZAH5N1yenfLfGvmbiy3foK6UiZE` — K-BAU (9bc3ed7, RV6 ba287be: 44/44, K-12/K-13 unchecked with reason) + K-16 (5c918e6, plan buttons at one height) + K-15 (example day, six cards with pictures from the site's own product views, Copy JA 7bfb496). Public release closed. RV6 has not measured K-16/K-15 on the deployment; that is Audit's call.
**Local, not pushed (pushing would move the alias RV6 measures):** `1ca6b7b` (K-BAU location list, probes, hero side-by-side) and this handover.

## Done today
- V-1 = A pictures: `v1_1130_100prozent_dpl/` (build-bound to 6129177), `v1_1130_100prozent/` (dev). RV6 picture finding closed (e00c412 → ee939f1).
- F22a = YES on 6129177 (RV6 e4bfde2): 1366 × 768 main action in the first screen, ES 86 / EN 43 px with the preview band.
- Hero candidates without US sockets: K1 Pexels 34688219, K2 Pexels 20200279, licence pages `hero_candidates_1130/licence-*`, side by side `K1-K2-side-by-side-{es,en}.png` (montage, no code), `HERO_KANDIDATEN_1130_v1.md`.
- K-BAU built, pushed on the owner's own line, checked on the deployment: `K_BAU_1130_STELLEN_FUER_RV6_v1.md` (page, state, width per point; `evidence/kbau-where-9bc3ed7.txt`, `kbau-why-9bc3ed7.txt`).
- Own skill `.claude/skills/nuovasolution-website/SKILL.md` (a6ad8eb).

## Next step
RV6 measures the fourteen points once on `dpl_ASMhkMsnnRPYiDbLwkepCreZScS2`. Nothing changes on the branch until then. K-12 / K-13 are not producible on the stub preview (needs a staging build with a test agency) → RV6 reports them unchecked with reason.

## Open owner lines
1. **Hero photo:** K1, K2 or keep C. A choice = code change (four WebP widths, credit, FOTOS_LIZENZ row) + push line + fold re-measure (F22a EN has 43 px reserve).
2. **360-px button:** at 360 × 640 EN the main action is 26 px below the fold (ES on the edge); the task card stands. Hold the button there too, or not.
3. **Q-2:** decided by the owner on 30.11. (relayed by Copy): the site names 14 days; the 7 days only once the pilot terms are fixed. K-7 without a number is final — nothing to build.
4. **Desktop has no plan cards:** K-4 and K-11's Growth line are read on the phone only. Copy: no finding, the table carries the same statements.
5. **K-11b (EN title "Listings that fit" → "Properties that fit", `home-1103.ts:107`, title only):** Copy 6e2d5e5; built only on the owner's line, which Copy is fetching.
6. **K-12 / K-13 on staging:** a staging-mode preview with a test agency, if the owner wants them checked before launch.
7. **K-16 push (plans table: three black buttons at one height, desktop, layout only):** built and measured locally, `5c918e6`; pushed only after RV6's result on 9bc3ed7 and with the owner's own line. K-15 (owner: A with 11:39-W, push line given, after Copy's picture approval): **blocked on the picture source** — Copy's rule asks for real app crops, and only 08:30 has one today (`/app/brief`); 11:39, 13:20, 16:00, 18:00 and 23:40 have no app view with fictional data reachable without Daily/Hosting on staging. Three ways put to Copy and Audit (17:40): page's own product views (~2 h, relaxes the rule), staging crops with Daily/Hosting (~1 day), or option B (block removed). Nothing built.
8. **Public release (V-1):** a separate owner decision; only the version the owner accepts goes online.

## Sessions (30.11.)
Redesign nuovasolution-5a · RV6 nuovasolution-91 · Copy nuovasolution-fd · Audit nuovasolution-n8n-system-a5.

Status: implementiert und wartet auf unabhängige technische und finale Prüfung.

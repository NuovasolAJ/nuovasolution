# Redesign — continue from here (Sat 12.12.2026, afternoon state, written 14:56 from the clock)

Branch `villa_texte_1012`, worktree `…\scratchpad\wt-villa-texte` (session scratchpad, NOT under Desktop; the shared Desktop tree sits on
`villa_scroll_c` and is never switched). `NUOVA_LAN_PREVIEW=1` at every build, LAN `192.168.1.101`. Public stays `1251ca6`
(`https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app`, `/api/build` names it). No push without the owner's own
line. Times only from the clock. Tell RV6/Audit BEFORE a port they measure on switches builds; otherwise serve on a new port.

## Ports right now (all own scratch worktrees, node_modules symlinked to `…\scratchpad\wt-wer\node_modules`)

| Port | Worktree | Commit | BUILD_ID | Content | Who needs it |
|---|---|---|---|---|---|
| 3189 | `wt-villa-texte` | `6357411` | `gGRw_66LpYkMERmxwT0mn` | preview 5: `?ride=dpr15` and `?ride=vel` (owner: both "sehr gut"; RV6 throttled: dpr15 smoother) | owner Sunday, RV6; keep BOTH links |
| 3190 | `wt-villa-3185` | `3f2abb6` | `w-HPVOccjt9A-xwviJuZn` | **preview 9 (Sun 13.12. 10:17)**: the owner chose B (10:00 via Audit) → B is the CSS default ≥ 1024 px, A and the `?ride=resta/restb` switch removed; caption `1 − 8·ride`. Own probe: 1440 0 of 87 under 4.5:1 (worst 6.31), 390 0 of 89 (worst 4.99), **1920×1080 8 of 105 NEIN (worst 3.57)**: the second "tu" of the headline reads 3.6–4.1 at every roll 0–300 — at 1920 the headline's right edge sits at 56 % of the width, where the percent gradient is already down to 0.4 | RV6 once incl. full width; 1920 fix = `@media (min-width:1680px)` gradient stops shifted right (candidates measured by injection, see evidence `…-dpr15_k1/k2-1920.json`), build only on Audit's word |
| 3191 | `wt-villa-p6` | `5a22f6f` | `rP_JR0G0lTI3njq_Qcgwb` | **preview 7** = preview 6 + hero lead veil; the owner's Sunday address `…:3191/es/villa?ride=vel` | owner Sunday, RV6 once (via Audit) |
| 3192 | `wt-villa-p7` | `7958ed3` | `wiz-mRBSRpyyhfJS2_XJR` | map loader test, `?ride=vel,map` / `?ride=dpr15,map`; rebuilt Sunday after 3D's signal | 3D / owner Sunday ~11:35 |

Restart after a PC restart (no rebuild needed, `.next` stays): in each worktree `(npx next start -p <port> > ../server-<port>.log 2>&1 &)`.

## The day (all local, every build named; evidence in `docs/website_redesign/evidence/{villa_fluss_1212,consin_1212}/`, file names carry the BUILD_ID)

| Preview | Commit | BUILD_ID | What | Owner (iPhone 11, via Audit) |
|---|---|---|---|---|
| 1 | `b39bbf1` | `fS9wmFJonvpaZq-bSQ7gq` | air 36vh, VILLA_SPREAD "phone", hero mark fades, FAQ rewording | "wirklich top" |
| 2 | `77f6edc` + `c8c67c5` | `RWUOjWw_2q1gKqGoXDn_L` | owner's five names, draw-skip, 540 moving / 810 at rest, `?ride=stills` | A "viel besser", B smooth |
| 3 | `6da34d7` | `dtsJ3lTSRb02MJ5SDo4nn` (3190) | `?ride=probe` HUD, `dpr1`, `half`; Copy §6.5 names | RV6: clause S JA, B-1 unchanged (133,7 px phone strict), hero contrast NEIN at roll 250/300 (half-transparent phase) |
| 4 | `bba1a44` | `S2C6CaAOZwl8QPDfn_acT` | `dpr15`, `vel`, `gl`, `blend` switches, hero fade curves | superseded |
| 5 | `6357411` | `gGRw_66LpYkMERmxwT0mn` (3189) | blend removed; loader plans `aheadN` 8–24 in scroll direction, re-plan at 4 frames (Σ 35/36 → 5/4); 30 Hz detection; `?ride=x2` test leg 189–219 from `public/media/villa-m-x2test` (untracked) | dpr15 and vel both "sehr gut"; Audit: working state = `?ride=vel`, one link, no default |
| 6 | `1cd479a` + `09bfa3a` | `mfE3xRKYE87Qwj8JmZvBC` (3191) | `components/report/compare-story.tsx`: Sin/Con without a switch, Maria G.'s night told twice, week below; texts verbatim Copy `d61189a`; `compare-block.tsx`/`compare-toggle.tsx` deleted; hydration fix (`useReduce` in `components/ui/motion.tsx`, `<JsMark />` first in body) — real bug for "reduce motion" visitors on `1251ca6`, RV6 measures there | pictures with the owner, verdict pending |
| map | `cd6f7e8` + `7958ed3` | `wiz-mRBSRpyyhfJS2_XJR` (3192) | `scripts/villa-adaptiv.mjs` (csv + SHA check + WebP + `map.json`), `?ride=map` nearest picture by pos240; probed: 240 entries, drawn files from `villa-ma`, 0 errors, Σ within noise | not yet seen |

Frame density at 390 (px of scroll per picture): hero 16, hall→stairs 252, stairs→gallery 171, gallery→room 372, room→balcony 38,
balcony→pool 92, pool→bird 140. "Hängt" = the sparse legs; this is what 3D's adaptive set fills (517 renders, per pair max(motion 6 %, density)).

## Sunday 13.12. — 3D's plan of 10:18 (replaces the 14:41 order below)

The owner's two findings at ~950 px (black box at the ceiling next to the lamp above "Cada consulta…", dark squares at the stairs at
"Cómo funciona") are IN the delivered pictures `1080/f-082` and `1080/f-076` (old skylight, handrail brackets), not crop or draw — 3D
re-renders 42–100 today. **Block A (73–141, new scene) replaces the base set `mobile_1080x1920` under the same names; 3D rewrites
`SHA256SUMS_mobile_hk.txt` BEFORE the signal `docs/villa/signal/mobile_q5_block_73_141.done` (≈ 13:15) → signal, read the hk list,
`node scripts/villa-frames.mjs --widths 540,810,1080` with SHA check, one build, owner phone link to Audit (owner at the PC until 16:00).
Block B 33–72 ≈ 16:30: there the signal comes first and the hk list ~10 s later → wait one minute (or re-read after a minute on mismatch).
Block C 1–32 in the evening = Monday's build (no night work). Adaptive milestone (`mobile_adaptiv_meilenstein_1130.done`) Monday at the
earliest; its procedure below stays valid.** One build at a time (Audit).

### Older plan (3D 14:41 Sat), kept for the adaptive procedure

3D renders hall 68–82 quarter positions (≈ 11:15), pair 97/98 (≈ 11:33), then signal `docs/villa/signal/mobile_adaptiv_meilenstein_1130.done`
(≈ 11:35); later stairs core 92–98, hall eighths, stairs rest, gallery 108–122 (≈ 21:35); Monday balcony, pool, door, room, via_room, door, front.
Source `C:/src/nuova-3d/deliverables/villa/renders/mobile_1080x1920_adaptiv/` — `scroll_map.csv` (`datei;pos240;t;quelle;etappe`, raster
names `frame-<32·(f−1)+1>.png`), `SHA256SUMS_mobile_adaptiv.txt`, `FUELLSTAND_adaptiv.txt`. Read-only there, never touch 3D's folders.

3D 14:58: lists are written atomically (SHA list first, table last, temp file + rename), so a table on disk means PNGs and sums are complete.
Build points: the milestone signal first (≈ 11:35, after Audit's 09:00 release; owner test ≈ 11:45), then every group signal (g2 stairs ≈ 15:15,
g3 gallery ≈ 21:35, rest Monday); each signal carries time, group and row count. No build before the milestone (table = 240 originals until then).

Procedure after the signal (≈ 3 min):
1. in `wt-villa-texte`: `node scripts/villa-adaptiv.mjs --check` then `node scripts/villa-adaptiv.mjs` (SHA mismatch = hard stop, report to 3D).
2. `wt-villa-p7`: `git checkout -q --detach <current commit of villa_texte_1012>`, `NUOVA_LAN_PREVIEW=1 npm run build`, stop 3192, start again;
   `public/media/villa-ma` is a symlink into `wt-villa-texte`, so the new WebP are served without copying.
3. probe `pw/ride-map-1212.mjs http://127.0.0.1:3192 <BUILD_ID>` (entries count rises above 240, files from `villa-ma`, 0 errors), copy into evidence.
4. ONE message to Audit (copy 3D): commit, BUILD_ID, `http://192.168.1.101:3192/es/villa?ride=vel,map` (and `dpr15,map`).
Open decision (Audit): commit `public/media/villa-ma/` like `villa-m` once the first 3D group is in.

## Preview 7 (built 19:55, reported to Audit 20:1x) — the hero lead veil

`ff561ce` token `--hero-lead-veil` + `[data-villa] .hf-lead::before` (blurred plate, opacity from `--hf-ride`, set by villa-stage.tsx on the
lead itself), `5a22f6f` `html.js [data-villa] .hf-lead { animation-fill-mode: backwards }` (the entrance animation's forward fill left a
stacking context and the plate painted over the headline's descenders), evidence `7231a8f` in `evidence/hero_veil_1212/`
(`hero-kontrast-1212.mjs` = RV6's clause-K method rebuilt; dry run on preview 5 reproduces RV6's 1.84–3.03 / 1.82–2.55).
Result 390×844 DPR 3: 0 of 90 lines under 4.5:1 (lead at 300 13.0–13.7, at 350 6.0–7.4 at opacity 0.74; mark at 200 5.52, at 250 under 0.5).
**Open, outside the order, pre-existing:** 1440 at REST the lead reads 1.99–2.46 and three headline lines 3.06–3.82 (same on preview 5; the veil
is 0 at rest by design) — Audit/owner decide. If the owner dislikes the veil: revert `ff561ce` + `5a22f6f`, the rest stays.
Hydration: no separate push on `website_enterprise_redesign`; it is a release condition (RV6 re-measures with "reduce" on /es and /es/villa).

## Waiting for others

- Audit: owner verdict on preview 6; default switch (vel or dpr15) only with the owner's line; Copy's 22 "Hilfswerkzeug" places (`575bac4`)
  only on Audit's word; `PREVIEW_LINES=false` commit only when ordered; hydration bug on `1251ca6` numbered by Audit, RV6 measures.
- Public push line (when the owner asks): everything on `villa_texte_1012` up to the chosen commit; RV6 once on the dpl and the owner's phone first.
- Cleanup list (own): `.cmpb*`/`.cmp-option*` CSS now unused except `.cmp-label`; `public/media/villa-m-x2test` untracked test leg; stills
  renderers `consin-*.mjs` in evidence are one-off.
- Not mine: `public/media/daily/*` (Laura/Marta still in Daily's recordings), the wood-coloured rectangle behind the lamps (3D, relief_slab),
  hero contrast at roll 250/300 (RV6's finding, Audit decides whether the fade curve changes).

Status of everything above: implementiert und wartet auf unabhängige technische und finale Prüfung.

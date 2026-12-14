# Redesign — continue from here (Sat 12.12.2026, afternoon state, written 14:56 from the clock)

Branch `villa_texte_1012`, worktree `…\scratchpad\wt-villa-texte` (session scratchpad, NOT under Desktop; the shared Desktop tree sits on
`villa_scroll_c` and is never switched). `NUOVA_LAN_PREVIEW=1` at every build, LAN `192.168.1.101`. Public stays `1251ca6`
(`https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app`, `/api/build` names it). No push without the owner's own
line. Times only from the clock. Tell RV6/Audit BEFORE a port they measure on switches builds; otherwise serve on a new port.

## Ports right now (all own scratch worktrees, node_modules symlinked to `…\scratchpad\wt-wer\node_modules`)

| Port | Worktree | Commit | BUILD_ID | Content | Who needs it |
|---|---|---|---|---|---|
| 3189 | `wt-villa-texte` | `6357411` | `gGRw_66LpYkMERmxwT0mn` | preview 5: `?ride=dpr15` and `?ride=vel` (owner: both "sehr gut"; RV6 throttled: dpr15 smoother) | owner Sunday, RV6; keep BOTH links |
| 3190 | `wt-villa-3185` | `3b7ae65` | `B-a5NJ75wPAQWlZVQpD68` | **Block build (Sun 13.12. 15:18, replaces preview 9 there)**: 3D's whole new phone set (240 files, SHA-checked), the owner's decisions of 10:55 (sub-line of 17.11., button plays the WhatsApp demo, status line "María …"), points 6 and 7, k2 gradient ≥ 1680. Measured, see "Block build" below. Owner's phone address `http://192.168.1.101:3190/es/villa?ride=vel`; desktop `http://127.0.0.1:3190/es/villa?ride=dpr15` (localhost and [::1] answer too) | owner phone test (Audit: today until ~16:00, else Monday); RV6 after the Generalprobe of Wed 16.12. (Audit 15:3x) |
| 3191 | `wt-villa-p6` | `b6bd66a` | `f0vWODlhJf7DcbLgW4yPx` | **Monday 14.12. — the dense build (replaces preview 7 there)**: air 20vh/18vh (was 42/36), #pain 16vh on the desktop, caption follows the content column ≥ 1296, task card at 1500 ms, day pictures top-aligned. "Old" for the owner's before/after = 3190. Addresses: desktop `http://127.0.0.1:3191/es/villa?ride=dpr15`, phone `http://192.168.1.101:3191/es/villa?ride=vel` | owner before/after (Audit, "ansehbar bis 13:00"), RV6 measures against it |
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

## Monday 14.12. — the dense build `b6bd66a` / `f0vWODlhJf7DcbLgW4yPx` on 3191 (old build stays on 3190 for the before/after)

The PC was off over night; 3190 and 3191 restarted from `.next` (3189 and 3192 not restarted — nobody asked for them; `(npx next start …)`
in `wt-villa-texte` / `wt-villa-p7` brings them back). Audit's new pipe this morning: `cc-msg-9e5066f17bd0af487a1c89c33155606c`.

**The owner's order (via Audit, two messages):** (1) gaps between the information blocks 40–50 % smaller, first comparison variant,
texts and design decisions stay, ride stays; (2) "Visita en curso" far right on the desktop (his point of Sun 17:48); (3) before/after on
two ports, PC and phone links, a table of old/new gaps in px per transition; then three more points: the example-day pictures start at
unequal heights, the hero's task card comes a tick too late (old/new in ms), the gap after the button "Ver cómo responde". Check
comparable places on the whole site, desktop and phone. One delivery, no interim report; quota 81 %.

**What changed (commit `b6bd66a`, all in `app/globals.css` + `components/home/hero.tsx` + `public/media/day/*.webp`):**
- air `[data-villa][data-air="on"] section` 42vh → **20vh** desktop, 36vh → **18vh** phone (both rules, incl. the band one); `#pain`
  **16vh** ≥ 1024 (the gap after the button; the hero's ride front → hall keeps its 61 frames over the shorter span: 19.1 → 14.5 px per
  frame at 1920), on phones `#pain` keeps 36vh (7 px per frame there already). `.closing` 56vh and the phone's `.closing-view` untouched
  (logo moment, answers 9–11; "ausreichend lang" still open).
- `.hf-mark` ≥ 1296 px: `right: max(var(--gutter), calc((100% - 1200px) / 2))` — flush with the content column (1920: 64 → 360 px from the
  edge; 2560: 64 → 680). Below 1296 nothing changes; the home's hero shares the rule.
- hero task card `--d` 1900 → 1500 ms, lines 2000/2140/2300/2380 → 1600/1740/1900/1980, mark 2400 → 2000; message 900 unchanged.
- the twelve day pictures re-captured with `k15-capture-1412.mjs` (view at the TOP of the 4:3 canvas instead of centred): first content row
  0–3 % in all files (was up to 18 %). The views are unchanged; 3190 served them for the capture.

**Measured** (`abstand-1412.mjs`; old and new, 1920/390 + new 1440/2560, old 2560; the home at 1920 for "comparable places"): full tables in
`docs/website_redesign/evidence/villa_abstand_1412/ABSTAND_1412_TABELLE.md`. Headline numbers, panel to panel: 1920 — 534 → 296 px (−45 %)
for every section gap, hero → pain 536 → 255 (−52 %), faq → closing 685 unchanged; 390 — 384 → 232 (−40 %), hero → pain 344 unchanged,
faq → closing 671 unchanged. Page height 1920: 20972 → 18552 px; 390: 24579 → 23212. The home has no air (64–192 px gaps) — nothing
changed there. Probe lesson of the day: sections with `content-visibility: auto` (globals.css 899) report their placeholder height until
they have been in the window once — the probe scrolls through the page before measuring (first run: "−668 px" gaps = the placeholder).
Hero button probe on the new build at 1440: all true (sub-line, status line, button plays the WhatsApp demo from phase 0).

**Not done / open:** RV6's independent measurement; the owner's verdict on the variant (a second variant only on his word); the contrast
runs (hero-kontrast) were not repeated — the hero's rest state is unchanged, only the delays moved; the logo moment not re-measured
(closing gap unchanged). `public/media/villa-ma` and `villa-m-x2test` still untracked.

## Sunday 13.12. — the Block build `3b7ae65` / `B-a5NJ75wPAQWlZVQpD68` on 3190 (built 15:18, after Audit's 14:38 order)

Preview 9 (`w-HPVOccjt9A-xwviJuZn`) is no longer on any port. Commits: `4eafba7` (texts + CSS), `3b7ae65` (phone frames 1–141), plus the
evidence commit. Evidence folder `docs/website_redesign/evidence/villa_block_1312/` (file names carry the BUILD_ID; probes copied there).
Status: implementiert und wartet auf unabhängige technische und finale Prüfung. No push; public stays `1251ca6`.

**What is in it (all local):**
- **Phone frames:** 3D (nuova-3d-57) confirmed 14:56 that all three blocks of the new scene (C 1–32, B 33–72, A 73–141) lie under the old
  names in `renders/mobile_1080x1920` since 14:55; 142–240 are the files of 10.12. `sha256sum -c SHA256SUMS_mobile_hk.txt` (14:55:53, 240
  lines) → 240 OK. `scripts/villa-frames.mjs --frames 1-141 --widths 540,810,1080` → `public/media/villa-m` (141/141, 42 s); 142–240 not
  rewritten. The separate Block-B build of 16:30 is void (3D). 3D's adaptive milestone renders into `mobile_1080x1920_adaptiv/` (untouched).
- **Hero sub-line** = full text of 17.11. (OWNER_ZEILEN b61f5f09, Audit 10:55), ES and EN as `baa7c8e`; the 08.12. restriction is lifted.
- **Button "Ver cómo responde"** (`[data-demo-end]`) plays the WhatsApp demonstration from phase 0 (hero-demo.tsx `onEnd → run(whatsapp)`).
- **Status line** "María ya tiene respuesta · Llamada pendiente" / "María has her answer · Call still to make" regular on the task card
  (`.hf-scene-status`; the `?ride=status` switch of the morning is gone). The bubbles still spell "Maria" — for Copy.
- **Point 6:** the login sentence is out (example-report.ts es/en lead, home-story.ts inLogin). **Point 7 (NACHT-FRAGE):** the chat's
  suggested question swapped to "¿Cuánto tarda en responder una consulta?" / "How long does it take to answer an enquiry?" (es.ts/en.ts);
  the chat itself stays off. **Point 12:** nothing changed; claims.ts untouched until Audit's list of places.
- **k2:** `@media (min-width: 1680px)` moves the front stop's gradient stops right (0.8@54 %, 0.5@62 %, 0.12@70 %, 0@76 %); < 1680 unchanged.

**Measured on `B-a5NJ75wPAQWlZVQpD68` (own probes, Chromium; RV6 judges):**

| Run | Lines judged | under 4.5:1 | worst | the one left |
|---|---|---|---|---|
| 1440×900 dpr15 | 90 | 0 | 6.31 | — |
| 1680×1050 dpr15 | 108 | 1 | 2.95 | mark "Visita en curso · 11:40" at y 150 while fading (opacity 0.553) — owner-wanted fade, no finding per Audit |
| 1920×1080 dpr15 | 110 | 1 | 3.57 | same mark at y 150 (0.563); the headline's "tu" (3.6–4.1 on preview 9) is healed |
| 2560×1440 dpr15 | 138 | 1 | 3.98 | same mark at y 150 (0.652) |
| 390×844 vel DPR 3 | 85 | 0 | 5.60 | — |

Button / texts probe `hero-knopf-1312.mjs` at 1440 and 390: sub-line = 17.11. text (true), status line = the owner's line and visible
(true), button text "Ver cómo responde", href `#demo`, after the click channel whatsapp, entered "run", phases 0 → 1 → 2 → 9 → 12 (plays from
the start), demo in the window (true). 2 console errors per run = `/_vercel/insights` 404 of the local server.

**Logo moment (`logo-moment-1312.mjs`, STEP 40 px, answers 9–11):** the probe's first run on preview 9 said "0 px" — its own fault: it
counted the page wrappers and the footer that lie BEHIND the stage (`.villa` is `position: fixed; z-index: 0; pointer-events: none`, so hit
testing never returns it and everything returned is in front). Run 3 counts only painted elements in front (own text, background with
alpha, image, border) and compares the frame number (the phone HUD says `540/f-240` moving and `810/f-240` at rest).
- Desktop 1440×900: frame 240 from y 15746; **320 px of scroll (0.36 vh) with the whole logo, nothing in front, no veil, header clear**;
  ends at y 16066 when the footer's top edge reaches the logo box (the closing block's painted parts never touch the logo box at 1440).
- Phone 390×844: frame 240 from y 18753; **320 px (0.38 vh)** clean; ends at y 19073 when `section.closing` (its panel) rises into the box.
- Resolution ±40 px. Whether 320 px is "ausreichend lang" is the owner's call (answer 9 open); the first 2–3 steps after the scan's jump
  are loader warm-up, not a ride finding. Summary `…-logo-moment-summary.json`, per-step logs `…-logo-moment-1440/390.log`.

**Audit 15:3x:** after this report rest until Audit's word; website, RV6 and Copy rest until after the Generalprobe of Wed 16.12., unless the
owner tests on the phone and reports something. Servers stay up for the phone test; the PC goes off at 22:30 (restart lines above).

## Sunday 13.12. — 3D's plan of 10:18 (superseded by the whole-set build above; kept for the record)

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

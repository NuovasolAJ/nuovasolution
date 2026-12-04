# Redesign → Owner, Audit (cc RV6, Copy): the E2 candidate, before/after · 26.11.2026 (v1)

**Status:** implemented locally and waiting for the owner's view and the independent technical check. **Not pushed** — the alias still serves
`bea7d19` = `dpl_H6WfQ1GKkjwRtP8F5wq2ZH3SKjUK`; a push needs the owner's own line.
**Candidate:** `0c3a57d` on `website_enterprise_redesign`; before = `bea7d19`.

## 1. Where the pictures and the videos are

Folder on the owner's machine: `C:\Users\Usuario\Desktop\owner_evidence_1117\website_1123\e2_kandidat_1124\`

| What | Files |
|---|---|
| Every home section, before/after, 390 px and 1440 px (26 pairs) | `alle_abschnitte\<section>-<width>-antes-despues.png` (hero, pain, demo, flow, areas, tasks, report, 3d, plans, start, behind, faq, close) |
| First screen and the agency tasks, numbered pairs | `01…04-*.png` |
| Report and "Cómo funciona", numbered pairs | `05…07-*.png` |
| The living first screen on film | `video-erster-bildschirm-hero-390.webm`, `…-hero-1440.webm`, `…-hero-390-reduced.webm` (reduced motion) |
| Hero background candidates A/B/C beside the current render, WhatsApp look | `..\e2_hero_fotos\` |

## 2. What changed (the owner's E2 order of 24.11.)

| Section | Before (bea7d19) | After (candidate) | Problem it solves |
|---|---|---|---|
| First screen | eyebrow, headline, sentence, scene, two buttons, trial line, three benefits, scroll arrow | headline, one sentence, ONE action, the living picture: Mila's WhatsApp message arrives (0.9 s), Marta's task builds itself (1.9–2.4 s), once; reduced motion = everything stands | too much on the first screen; the product was described, not shown |
| WhatsApp | neutral chat | WhatsApp green bar with the mark, wallpaper, the app's bubble tints (first screen and demo) | the channel was not recognisable at once |
| Demo (R-12) | loops through the channels | plays once, the finished task stays, replay only on click; a reader who scrolls past finds the finished picture | the payoff stood 4 s, then vanished |
| "Cómo funciona" | four steps, each with its product piece repeated under it on the phone | tight list on the phone (the pieces are the demo above); desktop keeps the one frame; no blank band after it | duplicate product views, a blank band on the desktop |
| "Lo que tu agencia gana" | long lines, four points per area, three examples per extra card | Copy 88b2d1a: two points per area, shorter proofs, one/no example | text block |
| Seven cards → agency tasks | seven text cards + day story as text | four stacked cards (Atiende por ti · Gana nuevos clientes · Reactiva tus contactos · Cada mañana, el día claro), each with one product-view proof and one black action; 3D as one line; the day as a strip of six moments | describe → show |
| Report | chart, figures, channels, open items, Sin/Con table | the three cards (figure · meaning · next step) and one action to the report page | the home page carried the whole report |
| Buttons and arrows | arrow icons on every action, a white 3D button | no arrows anywhere, black buttons | the owner's design rule |
| Words | "24 h", "varias oficinas", "Hoy responde…" | gone (Copy final lines 4a549bd, 21830f8, 4fa1412, 6beb985, 88b2d1a, 2ea3453) | register and owner decisions |

## 3. Measured (local candidate vs the alias)

| Width | Section | Before px | After px |
|---|---|---|---|
| 390 | first screen | 757 | 716 |
| 390 | "Cómo funciona" | 1715 | 708 |
| 390 | agency tasks (was seven cards + day) | 1574 | 2048 (each card carries a product view now) |
| 390 | report | 3128 | 927 |
| 390 | whole page | 18153 | 15198 |
| 1440 | report | 2072 | 714 |
| 1440 | "Lo que tu agencia gana" | 1460 | 1304 |
| 1440 | whole page | ≈ 14780 | 13131 |

**F22a (RV6 ab6d143, 1366 × 768):** on the candidate the main action "Ver cómo queda la tarea" ends at y = 694 of 768 WITH the preview band
(before: 839, below the fold); 1280 × 720: 668 of 720; 1440 × 900: 843 of 900. Fixed by the short-window block in `app/globals.css`
(two-line headline, two-line sentence, tighter living picture). **F22b** is no defect by the owner's decision of 23.11. (the check shows plan membership, RV6 3e63452).

**R-13 (RV6 34ebc36, source pre-finding, 26.11.):** the trial link on the first screen was a clipped `sr-only` tab stop, so a sighted keyboard
user's focus vanished there. Fixed on the candidate after `0c3a57d`: the link stays clipped while unfocused and appears as the second button
while it holds keyboard focus (the skip-link pattern). Measured with real Tab presses on the local build: 1366 × 768 = 13 presses, 198 × 44 px
at y = 644 (still above the fold); 390 = 6 presses, 358 × 44 px. Evidence `docs/website_redesign/evidence/r13-probe.mjs` and
`r13-local-34ebc36-plus.json`; pictures `e2_kandidat_1124\r13\`. RV6 measures it again on the deployment. **The candidate for the push is
therefore the commit named at release, not `0c3a57d`.**

**The first screen in ES and EN (RV6's headroom question, 26.11.):** English runs longer (the translation line under Mila's message, a longer
sentence) and on the candidate put the main action below the fold at 390 × 844 (46 px) and 1280 × 720 (22 px). Fixed after `0c3a57d`
(the living picture tight at every width, the phone's slack above the headline gone, the band counted in the phone's minimum height, the
sentence on two lines in the short desktop window). Headroom under the main action, unfocused, with the preview band, local build
(`docs/website_redesign/evidence/fold-es-en.mjs`, `fold-es-en-local-194c6ec-plus.json`; pictures `e2_kandidat_1124\falz_es_en\`):

Two strips sit above the first screen on the preview only (the environment ribbon and the preview switches; 152 px on the phone, 94 px on
the desktop); a released build has neither. So every window is measured twice: with the strips (what RV6 and the owner see on the alias)
and with both removed from the page (what the product shows). Probe v2 `fold-es-en.mjs`, result `fold-es-en-local-00b488e-with-without.json`.

| Window | With the strips: ES task · action | EN task · action | Without: ES task · action | EN task · action |
|---|---|---|---|---|
| 390 × 844 | 132 · 40 | 132 · 40 | 284 · 192 | 284 · 192 |
| 1280 × 720 | 160 · 66 | 117 · 23 | 254 · 160 | 211 · 117 |
| 1366 × 768 | 168 · 74 | 165 · 71 | 262 · 168 | 259 · 165 |
| 1440 × 900 | 168 · 74 | 150 · 56 | 262 · 168 | 243 · 149 |
| 375 × 667 | 29 · −61 | −52 · −142 | 181 · 91 | 100 · 10 |
| 360 × 640 | −17 · −107 | −98 · −188 | 135 · 45 | 54 · −36 |
| 414 × 896 | 132 · 40 | 132 · 40 | 284 · 192 | 284 · 192 |

(after `b8bb2bc` and `49410c1`; the preview marker on the desktop's left edge is removed with the strips; 360 and 414 are the masterprompt's
phone set, measured on RV6's request; JSON `fold-es-en-local-b8bb2bc-plus-7-windows.json`.)

**What this means for the small phones:** on the preview, with the strips, 375 × 667 and 360 × 640 do not fit; on the released page the task
card sits on the first screen at every window in both languages, and the main action too, except at 360 × 640 in English (36 px under
the fold, one short scroll). The 390 × 844 rows are identical in ES and EN because the phone's minimum height sets the hero's height there
and the content is shorter than it in both languages; the scene's containers report scrollHeight = clientHeight (no clipped text).

**The edge to the next section (RV6 3092143, 0f88744):** on the released desktop page the pain line was cut through its letters at the
fold; the first fix (`49410c1`) left 117–128 px of empty sand band there instead, which is the blank band this build set out to remove.
The whole line cannot fit on the desktop first screen (the content sets the hero's height at 1280/1366/1440 in both languages). Rule now
(the commit after `49410c1`): where the line fits it is whole with its mark (390, 414); everywhere else the hero fills the first screen,
words at the top, the living-room picture to the fold — never a sliced line, never a blank band. `peek.mjs` reports whole / under the
fold / sliced per window; result `peek-local-49410c1-plus.json`: 390/414 whole, every other window 0 px of peek, none sliced. Pictures
without the strips: `e2_kandidat_1124\falz_es_en\ohne-streifen-*.png` (360, 375, 390, 414, 1366; ES and EN); the two desktop forms side
by side for the owner's eye in `falz_es_en\kante_desktop\` (variante-1 = the sand band, variante-2 = the hero to the fold, built).
Headroom with the strips rises where the hero was taller than its content (1366 ES 74 → 114, 1440 ES 66 → 99); the table above
keeps the earlier figures for the other rows, the JSON `fold-es-en-local-49410c1-plus-7-windows.json` has all of them.
Where the hero runs to the fold the first screen carried no sign that the page goes on (RV6 f243f62; the scroll arrow left with the
owner's E2 rule), so the picture now dissolves into the next section's ground over its last 72 px, still, no arrow; the caption sits above it.

## 3a. The hero with the owner's text of 17.11. (Copy 36e2e15, the owner's order of 26.11.)

The headline and the subline went back to the owner's text, character for character ("Haz crecer tu inmobiliaria. No tu carga de
trabajo." and the long subline; EN as in 92f873d). The subline is about half as long again as the E2 line, so the whole first screen was
measured once more on this build (JSON `fold-es-en-local-hero-1117-text-7-windows.json`, `peek-local-hero-1117-text.json`; pictures
`e2_kandidat_1124\hero_text_1117\`). Headroom task card · main action, ES | EN:

| Window | With the strips | Without the strips |
|---|---|---|
| 360 × 640 | −62 · −152 \| −110 · −200 | 90 · 0 \| 42 · −48 |
| 375 × 667 | −16 · −106 \| −63 · −153 | 136 · 46 \| 89 · −1 |
| 390 × 844 | 132 · 40 \| 123 · 31 | 284 · 192 \| 275 · 183 |
| 414 × 896 | 132 · 40 \| 132 · 40 | 284 · 192 \| 284 · 192 |
| 1280 × 720 | 132 · 38 \| 89 · −5 | 225 · 131 \| 182 · 88 |
| 1366 × 768 | 180 · 86 \| 137 · 43 | 273 · 179 \| 230 · 136 |
| 1440 × 900 | 161 · 67 \| 156 · 62 | 255 · 161 \| 250 · 156 |

**What the longer text costs, stated before anyone measures it:** on the released page the task card is on the first screen at every
window in both languages; the main action ends under the fold only on the two smallest phones in English (360 × 640: 48 px; 375 × 667:
1 px). On the preview, with the strips, the English action at 1280 × 720 ends 5 px under the fold and the small phones do not fit. The
pain line stays whole at 390/414 (peek 160/151 px), no window sliced; R-13 unchanged.

## 4. The builder's grades (the owner's six criteria; RV6 grades independently)

| Section | Understanding | Little text | Modern | Premium | Sells | Easy trial | Two references |
|---|---|---|---|---|---|---|---|
| First screen | 9 | 9 | 9 | 9 | 9 | 9 | https://linear.app/homepage · https://www.attio.com |
| Agency tasks | 9 | 9 | 9 | 9 | 9 | 9 | https://framer.university/resources/stacking-cards-on-scroll-in-framer · https://ramp.com |
| Report | 9 | 9 | 9 | 9 | 9 | 9 | https://stripe.com · https://linear.app/homepage |
| "Cómo funciona" | 9 | 9 | 9 | 9 | 9 | 9 | https://www.attio.com · https://ramp.com |

The grade "easy trial" on the first screen counts the header button and the phone bar, since the trial button itself left the first screen on the owner's rule.

## 5. Open for the owner

- The hero background: A / B / C (`e2_hero_fotos\hero-hintergrund-aktuell-vs-A-B-C.png`) or the current render; the motion stays in every case.
- The task title: A (the brief's title with the ref. and 17:00) or B (Copy 6beb985, ref. and time in the second line).
- The push release for the candidate once he has seen the pictures.

## 6. Skills used (the owner's point 7)

Taken over as Markdown only into `.claude/skills/` (github.com/emilkowalski/skills @ 64eb3de): emil-design-eng, find-animation-opportunities, animate (+RECIPES), choreograph (+RECIPES), review-animations (+STANDARDS), apple-design. Applied: one entrance per container, lead/support/decoration roles, the strong ease-out curve, transform and opacity only, play once, reduced motion as a gentle fade, press feedback on every action.

Durability note (RV6 8c37c9f, 27.11.): at 390 EN the content, not the minimum height, now sets the hero (9 px over the minimum) and the pain line clears the fold by 31 px — the next line added to the hero slices it there first. Measure peek.mjs after any hero text change.

## 7. For Audit: the restored subline against the register (RV6 10c0da2, Nachtrag 7, 27.11.; source reading, no measurement)

The owner's subline of 17.11. is back on the first screen of every page (baa7c8e). RV6 held its six claims against
`governance/WEBSITE_VERSPRECHEN_REGISTER_1120_v1.md`, whose preamble says that since 32236c1 nothing gates rendering, so every rendered
sentence is a public promise:

| Claim | Register rows | State |
|---|---|---|
| capta clientes | adsLeads (10), instagram (33) | Bau · Ausnahme Meta / externe Freigabe |
| responde consultas | replyEmail (1); over WhatsApp replyWhatsapp (3), whatsappOwnNumber (4) | belegt (email, own agency) / Bau |
| hace seguimiento | followup (27) | Bau · Ausnahme Anwalt |
| Reactiva contactos | matching (26), followup (27) | Bau |
| propone inmuebles | matching (26) | Bau (pm_certified = false) |
| qué merece tu atención | reportTrend (30) by wording; priorityWithReason (12) on a narrower reading | Bau / belegt |

One proven, one arguable, four Bau. The sentence describes the target state; under the owner's decision 2 of 23.11. the preview shows
the product at 100 %. Whether the RELEASED public page may carry it is Audit's and the owner's call. The text is from 17.11. (built in
92f873d); the rule that every rendered sentence is a public promise is from 23.11.; the text returns into a stricter regime than the
one it left. Redesign's part: the hero's subline now carries these keys at source (`brief-1120.ts` `hero.keys`, typed `ClaimKey[]`, not rendered, no
gate), so Audit's instrument sees the hero's claims as it sees the cards' (`strengths.ts` g1/g2).

## 8. The owner's decision of 27.11. ("E2-VORSCHAU = JA") → one state, pushed once to the protected preview

Website content commit `54775b8` (the tip pushed carries this document's update on top). The six points:

| Point | Built | Measured on the local build |
|---|---|---|
| 1 Hero text of 17.11. incl. "past"; hero → pain → solution | unchanged from `baa7c8e`; the order was already so | — |
| 2 Form 2 to the edge; a quiet keyboard-reachable scroll hint to the pain section; the fixed phone bar never over the action or its focus | `.hf-edge` (44 × 44, chevron, still, shown where the hero runs to the fold; `#pain` on the pain section) | hint at 1366: 14 Tab presses, focus ring, Enter lands on the pain section; the bar is hidden at the main action and while the trial link holds focus at 360 / 375 / 390 (`e2-final-local-probe.json`) |
| 3 Photo C, animated background kept, no brown tint, darken only behind the text, black buttons | Pexels 35419464 in four WebP widths (`public/media/photos/hero-c-*.webp`, licence record in `FOTOS_LIZENZ_1124_v1.md`), the 24 s drift kept, no film, a left-side shade only (vertical on the phone) | pictures `e2_kandidat_1124\e2_final_1127\` |
| 4 WhatsApp heads neutral, dark label, the official green mark | both heads (first screen, demo; also the agency-task proof) `#f0f2f5`, label ink, mark `#25d366`; bubbles keep the app's tints | demo head rgb(240, 242, 245), mark rgb(37, 211, 102) |
| 5 Hero card title / demo end title, no time in a title, no promised call-back | "Devolver la llamada por el piso de Nerja" / "Return the call about the flat in Nerja"; demo end "Llamar a Mila por el piso de Nerja" / "Call Mila about the flat in Nerja"; the reference stays in Mila's enquiry; the 17:00 stays on her record ("Pide"), where the shown enquiry names it | old title absent, new present (probe) |
| 6 Stacked tasks, compact report kept; W-10, matrix, score to the next phase; Audit carries V-1 | unchanged | — |

Fold on this state, task card · main action, ES | EN, WITHOUT the preview strips (with them in `fold-es-en-local-e2-final-7-windows.json`):
360 × 640 90 · 0 | 64 · −26; 375 × 667 142 · 52 | 110 · 20; 390 × 844 284 · 192 | 284 · 192; 414 × 896 284 · 192 | 284 · 192;
1280 × 720 225 · 131 | 182 · 88; 1366 × 768 273 · 179 | 230 · 136; 1440 × 900 255 · 161 | 250 · 156. The three English edge cases the owner
accepted for E2 are now one (360 × 640 EN, 26 px). Peek: 390/414 the whole pain line, every other window 0, none sliced. R-13: 1366 13 presses,
390 6, the link 44 px.

Vercel before the push (CLI, 27.11.): the preview project lists its deployments, the newest four days old, nothing accumulating; cost 0.

**Pushed 27.11. (the owner's line E2-VORSCHAU = JA):** tip `dbd14d8` = `dpl_Aap3q2WQn2tDU84Rq5xFQuHoZSY1` on the alias (`/api/build`: commit, id, mode stub). ES `https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app/es`, EN `…/en`. RV6 runs the agreed full pass once on this id; Audit carries V-1. No public launch; that needs the owner's own line.

**Pushed 27.11., second release (E2-VORSCHAU = JA für 43d9cce):** tip `43d9cce` = `dpl_B4BAFStBAfPBKVujC1gniS55JoAX` on the alias. Carries RV6's E-1…E-6 fixes (caption capsule, wider desktop shade, neutral task-proof head, hint 44 px with the visibility rule), the hero register record, and the Rundgang prototype on its own noindex route `/es/rundgang` · `/en/rundgang`. RV6 runs the targeted short run (E-1…E-4, the hint on the small phones, the 360/375 fold rows; 360 × 640 ES accepted by the owner if the button is fully visible and operable). The owner decides the public release separately.

**Pushed 27.11., third release (the owner's line "PUSH-VORSCHAU = JA: 60a38e1 plus Copys Titelzeile als ein Kandidat, nur auf die geschützte Vorschau, nicht öffentlich"):** tip `7a46a59` = `dpl_G44cWgQV64jgPcivJtD2Yix2KJhD` on the alias. Carries RV6's N-1…N-5 fixes since 43d9cce (caption on the dark shade on the short phone; hint and dissolve edge on the desktop only; the 28 px edge; `data-hero-fit` edge/peek so no phone height slices a line; the 100svh probe element, b9b3984) and the owner's hero task title via Copy (be3051c §3): ES "Devolver la llamada por el piso de Nerja" unchanged, EN "Call Mila about the flat in Nerja" (the demo's end words; "Return the call…" left the page). Vercel before the push (CLI): nine deployments listed on the preview project, the newest two hours old, nothing to delete; cost 0. The owner's foot question at 360 / 375 EN: my recommendation, which RV6 measures with the candidate, is no change against 60a38e1 — where the hero's content is taller than the window nothing is added and nothing hidden (no hint, no edge, caption under the fold); the content running past the window is the cue. Measured on the alias without the strips (task card · main action; `evidence/foot-alias-7a46a59.json`): 360 × 640 ES 90 · 0 (the owner's accepted 0 px), EN 64 · −26 (the one accepted English edge case); 375 × 667 ES 158 · 68 with the edge and the caption inside at 627, EN 110 · 20, caption 8 px under; 390 × 844 both 292 · 200; caption contrast on the shade 16.1 / 15.3 ES, 15.8 / 9.2 EN; no hint on any phone, 0 px overlap. RV6's short run on this id: N-1…N-5, the 360/375 rows both languages, the hero foot, the height sweep (fine steps, no JavaScript, early-late flip), the probe's inertness, the EN title. Public release stays closed until the hero claims are live (the owner, V-1; Audit's register). Nothing changes on the build until RV6 has measured.

RV6's short run on 7a46a59 (c389910): N-1, N-2, N-3, N-5 fixed; the owner's condition at 360 × 640 ES re-measured on this commit and met; the probe inert; the foot recommendation behaves as described; nothing in scope open. The EN title now equals the demo's end title while the ES pair differs — RV6 records it as the owner's decision (be3051c §3), not a defect.

**Pushed 27.11., fourth release (the owner's line "PUSH-VORSCHAU = JA für 4daaab3 plus Copys drei Texte (920ce7f), nur geschützte Vorschau. Fuß bei 360/375 EN: in Ordnung so. Öffentlich bleibt zu (V-1). Danach misst RV6."):** tip `2a2abe1` = `dpl_Du3sb6MaJA9QhUrF949bc3TKiUBy` on the alias. Carries the owner's design round of 27.11. (`RUNDGANG_1127_OWNER_ORDER_AND_PLAN_v1.md` §9: the demonstration in the page's column, the hero type from 1440 px, the Rundgang's first screen centred, the 3D caption with air, the day strip large, the week told twice on the home report's sheet, the detail buttons leading to the promised example with focus moves), the area's detail rendered once for the opened detail and the no-JavaScript copy (RV6), and Copy's three texts (920ce7f: card 2 "Ver cómo llega un cliente nuevo / See how a new client comes in", card 3 "Ver cómo propone inmuebles / See how it suggests properties", the invitation "Elige cómo te contacta el cliente. / Choose how your client contacts you."). N-4 closed by the owner (the foot at 360 / 375 EN accepted as it is). Vercel before the push (CLI): ten deployments on the preview project, the newest three hours old, nothing to delete; cost 0. For Audit's register: no claim changes; the fold rows 1280 / 1366 unchanged, 1440 now 219 · 121 ES / 215 · 117 EN (local), the phone rows unchanged. RV6 measures this id as a home change (desktop rows, R-12 in full, Tab order and tap targets, both detail buttons on the deployment incl. keyboard and focus, the noscript diff, the report sheet, the phone rows). Public release stays closed (V-1).

RV6's run on 2a2abe1 (e7f4acd): no finding. Fold 1440 219 · 121 ES / 215 · 117 EN, 1280 and 1366 as announced, every other row pixel-identical to 7a46a59 incl. all eight phone rows; R-12 intact in all five branches through the new container; both detail buttons anchors with real hrefs and Copy's names (263 × 44, 244 × 44), Enter works, focus moves into the opened region and in view, identical at 1366 and 390 in both languages, no-JS targets stand; the noscript diff equal in both directions in all six area pairs; Tab order 6 presses to the trial action, 0 zero-size stops; no new tap target under 44 px; the report sheet with its three cards and the week told twice in both languages. One observation, free choice: card 3's focus landed on the toggle announced "Cerrar / Close" — taken locally (the focus lands on the opened area's heading, which names what opened), not pushed. V-1 unchanged with Audit and the owner.

**The Back-focus refinement under the owner's closing rule of 27.11. (local, not pushed; alias stays 2a2abe1):** the owner's lines of 27.11. — "den 80-ms-Punkt einmal sauber lösen (keine feste Wartezeit), RV6 misst einmal unter gebremstem Prozessor" and the closing rule "genau noch eine Änderung: die Korrektur bricht ab, sobald der Besucher selbst wischt, scrollt, tippt oder eine Taste drückt; der Nachweis prüft den auslösenden Knopf und Telefon-Fenster … Ohne Befund: eingefroren. Mit Befund: die ganze Verfeinerung bleibt draußen, Kandidat bleibt 2a2abe1. Danach keine weitere Runde." Built on top of 2a2abe1: both detail buttons prevent the native fragment jump, push their hash, glide once and focus the opened target (card 2 the channel's tab, card 3 the area's heading `#ch-<key>`, tabIndex −1); `lib/return-focus.ts` returns the focus to the originating button after Back — no fixed delay: asserted two frames after popstate and once more when the restoration's scroll has settled (no scroll event for 100 ms), give-up 1.5 s; the correction ends at the first sign of the visitor (a touch that moves, a wheel, a mouse button, a key), and it moves the focus only while it still sits where our own jump left it (or body / the button) — anything else means the visitor claimed it; a new activation ends a correction in flight. Commits 12b9f4e, be445bf, 9420810, f39f3b2, 71eccb0, 1a98917, 431fde1, **58d1ca6 (the code state named to RV6)**; RV6's yardstick `review_2026-11-16/REVIEWER_MASSSTAB_ZURUECKFOKUS_v1.md` (ca0e66c, A-1 73d1fe1) and RV6's own probe `checks/zurueck1127.mjs` (0c7b471) were written before the run.

Measured by Redesign on the production build of 58d1ca6 (`next build` + `next start` on 3179, sequential, hydration guard), against RV6's B-1 … B-5 before RV6's one run: `evidence/back-probe4.mjs` (B-1 identity of the originating link, B-2 whole rectangle in view with 1 px slack after rest, B-3 Back then a real touch swipe on the phone windows / a wheel on the desktop at 100 ms and 600 ms with |Δy| ≤ 8 px over the next 2 s, B-4 Back then Tab, B-5 state kept, the sequence card 2 → card 3 → Back → Back; windows 360 × 640, 390 × 844, 1366 × 768; es / en; five runs per cell) → **102 / 102 at normal CPU and 102 / 102 at 6× CPU throttling** (`back-probe4-58d1ca6-cpu1.txt`, `-cpu6.txt`). `evidence/back-probe5-b4.mjs` (RV6's B-4 input case: Back, then at 120 ms the visitor taps — CDP touch, no move — or clicks the OTHER detail button; the focus must be the new activation's target at +150 ms and +2 s, never the old link; the tap point is checked with `elementFromPoint` before the tap, otherwise the row is NOT MEASURED, never a pass) → **60 / 60 at normal CPU and 60 / 60 at 6× throttling, no NOT MEASURED row** (`back-probe5-b4-58d1ca6-cpu1-cpu6.txt`). A first attempt of that probe had failed by its own fault (the tap point lay under a neighbouring stacked card's link and navigated away) — the probe was corrected, the case re-measured; the mechanism was not changed for it. What the headless run cannot decide (RV6 §5, §5b): the browser's own restoration path on a real phone and the Android back gesture's touch events — named, not claimed.

Push status: nothing of this is on the alias. Redesign names the state and asks for the owner's own push line; RV6 measures exactly once on the deployment (phone and desktop, normal and throttled, Back-then-swipe, Back-then-tap). Without a finding: frozen. With a finding: the whole refinement stays out, candidate stays 2a2abe1. Public release stays closed (V-1). Status: implementiert und wartet auf unabhängige technische und finale Prüfung.

**Fifth push (29.11., the owner's own line "PUSH-VORSCHAU = JA für 6129177, nur geschützte Vorschau, öffentlich bleibt zu. RV6 misst dort genau einmal. Findet RV6 etwas, stellst du die Vorschau zurück auf dpl_Du3sb6MaJA9QhUrF949bc3TKiUBy (2a2abe1), und die Verfeinerung bleibt draußen. Keine weitere Runde."):** tip `6129177` (code state 58d1ca6 plus RV6's yardstick, A-1 and probe, plus Redesign's evidence) = `dpl_2xTUU8Qk1Dv7iNdEep9yJHToatyC` on the alias; `/api/build` confirmed at 15:29 Madrid. Vercel before the push (CLI): eleven deployments on the preview project, nothing deleted; fast-forward 2a2abe1 → 6129177, no force. Carries no claim change and no text change (Copy: nothing open, 920ce7f stands). For Audit's register: RV6's one run on this id decides — no finding: frozen; finding: alias back to dpl_Du3sb6MaJA9QhUrF949bc3TKiUBy (2a2abe1), the whole refinement out, no further round. Public release stays closed (V-1). Status: implementiert und wartet auf unabhängige technische und finale Prüfung.

RV6's one run on 6129177 / dpl_2xTUU8Qk1Dv7iNdEep9yJHToatyC (29.11., `review_2026-11-16/REVIEWER_ZURUECKFOKUS_1129_EINER_LAUF_URTEIL_v1.md`, 6652c7b): **no finding.** 220 rows, 0 failures, build bound at both ends of all six probes. B-1 identity of the originating anchor in all 120 load runs plus 12 sequence runs; B-2 whole rectangle with 1 px slack; B-3 the largest movement towards the card 0 px in 40 measured rows (the swipe's own run-out points away), desktop still after the wheel; B-4 the focus stayed where the visitor put it to +2600 ms after Back-then-Tab and Back-then-tap/click; B-5 state kept; B-6 0 page errors, 14 of 14 fold rows identical to 2a2abe1, Tab order unchanged, the three tap targets under 44 px the same pre-existing set. Declared, not counted as a pass: 8 B-3 rows compared nothing (card still in view after two swipes), one cell (360 × 640 / en / card 2) without a measured B-3 row in either CPU state. Not decided, named before: the browser's restoration path under throttling, the Android back gesture. Preview-only noise: the CSP refusal of Vercel's feedback bar, kept apart. Under point 3 of the owner's closing rule: the refinement stays in, the state is **frozen**, the alias stays on dpl_2xTUU8Qk1Dv7iNdEep9yJHToatyC, no further round. Open: V-1 only (Audit and the owner). Status: implementiert und wartet auf unabhängige technische und finale Prüfung.

**F22a on 6129177 (Audit's order of 30.11., point 3; RV6 e4bfde2, `review_2026-11-16/REVIEWER_F22A_1130_6129177_v1.md`): YES.** At 1366 × 768 the main action (`[data-hero-cta=task]`) ends inside the first screen in both languages — ES 86 px of air with the preview band (bottom edge 682 / 768), 179 px without; EN 43 px with the band (725 / 768), 136 px without; re-measured on the deployment with the build bound at both ends. RV6's notes: the band is preview furniture a published build does not ship; EN is the tighter case (the translation block) and the place to re-measure after the next text change. Unasked but measured: 360 × 640 EN has the main action 26 px below the fold (ES 0 px, on the edge) while the task card stands in the first screen in both languages (90 / 64 px) as W-1 requires; 1280 × 720 EN −5 px with the band, +88 without; no change against 2a2abe1 in any of the fourteen fold rows. Whether 360 px must also hold the action is the owner's decision, not a measurement question. The page stays frozen.

**Pushes of 30.11. (each on the owner's own line; record in `K_BAU_1130_STELLEN_FUER_RV6_v1.md` and `HANDOVER_REDESIGN_1130_v1.md`):** `9bc3ed7` = `dpl_ASMhkMsnnRPYiDbLwkepCreZScS2` (K-1…K-14, RV6 ba287be 44/44, K-12/K-13 unchecked with reason — not producible on the stub preview), `5c918e6` = `dpl_…` K-16 (plan buttons at one height, desktop), `7bfb496` = `dpl_3ZAH5N1yenfLfGvmbiy3foK6UiZE` K-15 (example day, six cards with pictures from the site's own product views; Copy's picture check JA). V-1 = A: no variant B.

**Sixth push (03.12., the owner's own line "Hero = K1. K-11b = JA … Bei 360 × 640 px genügt die Aufgabenkarte im ersten Bildschirm. Der Hauptknopf darf nach kurzem Scrollen folgen. Bitte auf der geschützten Vorschau umsetzen und den fertigen Stand an Audit und RV6 übergeben."):** tip `fec809d` = `dpl_5J3kh4Chzqdu8ZvpbjfwKpnFja3W` on the alias; `/api/build` confirmed. Vercel before the push (CLI): the preview project lists its deployments, the newest three days old, nothing deleted; fast-forward 7bfb496 → fec809d, no force. Carries: the hero photo K1 (Pexels 34688219, Moussa Idrissi, Pexels License, no US sockets; the free original 5872 × 4000, sha256 467b070e…, cut to `public/media/photos/hero-k1-{960,1280,1920,2560}.webp` q 0.82; credit in the caption title; the closing panel's faint picture follows; photo C's files stay unreferenced; `FOTOS_LIZENZ_1124_v1.md` updated) and K-11b (EN "Grow" area, matching row title "Properties that fit", `home-1103.ts:107`, title only, Copy 6e2d5e5; ES unchanged). The 360-px question is closed by the owner's line, no code. Measured by Redesign on the deployment (fresh contexts): K1 loads at 1366 / 390 / 360 ES + EN, no sideways scroll, "Listings that fit" absent (`evidence/k1-k11b-dpl-fec809d.txt`, shots `k1_1203/`); fold rows on the local production build equal to 6129177's in all fourteen rows (`evidence/fold-es-en-local-k1-1203.txt`). For Audit's register: no claim change. Handed to RV6 (`nuovasolution-af`) and Audit (`nuovasolution-n8n-system-2e`, 03.12.); RV6 measures once on this id on Audit's order. Public release stays closed (V-1). Status: implementiert und wartet auf unabhängige technische und finale Prüfung.

RV6's run on fec809d (95cdd18): hero K1 JA (all three widths, both languages; photo C absent from the delivered document), K-11b JA, K-15 JA, F22a JA on the deployment (14 rows, 0 differences to 6129177). **One finding, K-16 EN 1366 × 768:** equal tops, but the one-line "Book a Growth demo" 48 px against 66 px for its two-line neighbours. Two notes, no finding: the unconditional `preload()` in `hero.tsx:36` makes the phone load the 1920 file beside the shown 960 one (since 6129177; logged as K-17 for the owner, not built); RV6's own first run had a cache-order fault, corrected by RV6.

**Seventh push (03.12., the owner's own line "K-16b-PUSH = JA: CSS-Korrektur der Preisknöpfe auf die geschützte Vorschau, danach Deployment-ID an Audit für RV6"):** tip `903b849` = `dpl_57Q4Evm5FbQF6f54yUraahN7v8Eg` on the alias; `/api/build` confirmed. Vercel before the push: 16 deployments listed, nothing deleted; fast-forward fec809d → 903b849, no force; carries RV6's 95cdd18 and the docs commit 5ccefc2. Page change: `app/globals.css` only, the plans table's foot row ≥ 1024 px — four shared rows (button, line, next, direct way) passed through the action cells and their wrappers as a subgrid, every button stretched to the shared button row; no label, no shared button CSS, hero untouched; fallback without subgrid = the fec809d picture (equal tops, natural heights). Measured by Redesign on the deployment (`evidence/k16-dpl-903b849.txt`): 1366 × 768 ES 66/66/66 px tops 10706, EN 66/66/66 px tops 10804; 390 the stacked cards unchanged. Fold rows on the local production build identical to fec809d in all fourteen (`evidence/fold-es-en-local-k16b-1203.txt`). Handed to Audit (`nuovasolution-n8n-system-2e`) with the id for RV6 (`nuovasolution-af`), who measures K-16 alone, once, on this id. Public release stays closed (V-1). Status: implementiert und wartet auf unabhängige technische und finale Prüfung.

RV6's run on 903b849 (2e8b956, 03.12.): K-16 JA — 66/66/66 px in ES and EN at 1366 × 768, tops identical. Alias free.

**Eighth push (04.12., the owner's own pasted line: "In der WhatsApp-Demo bitte die Wartezeit kürzen … erste Antwort nach ca. 1–1,5 Sekunden, Martas Rückrufaufgabe nach ca. 5–6 Sekunden … Im Wochenbericht … zwei sichtbar getrennte Buttons mit Abstand … Bitte gib Audit die neue Vorschau, sobald beides umgesetzt ist"; Audit: K-18, K-19, the owner's sentence is the push line, K-17 rides along):** tip `4007231` = `dpl_7jQkaNPzGzus3i8a9bDTD784n2c9` on the alias; `/api/build` confirmed. Vercel before the push: 17 deployments listed, nothing deleted; fast-forward 903b849 → 4007231, no force; carries RV6's 2e8b956 and the docs commits. Page changes: **K-18** `lib/content/home-demo.ts` — the WhatsApp channel's `timings` only, [0,400,900,1300,400,700,300,300,300,300,350,300,350]: the first reply (phase 2) at 1.3 s, Marta's task (phase 12) at 5.9 s, on the first run and after "Repetir demo" (was 3.0 / 10.4 s); every message stays on the surface; email, form and phone runs untouched (Copy's condition: no "email in seconds"). **K-19** `components/report/compare-toggle.tsx` + `app/globals.css` — "Sin / Con NuovaSolution", "Without / With NuovaSolution" (the owner's strings, already in `home-1103.ts:349–350`, unchanged) as two visibly separate buttons: gap 12 px (≥ 640) / 10 px (phone), each a bordered white pill, the chosen one black with white text, `aria-pressed`; the sliding thumb removed. **K-17** `components/home/hero.tsx` — the manual `preload(src)` without widths removed (6a831a9, Audit's order of 03.12.); the `<img fetchPriority="high">` already yields the one responsive preload. Copy: no text delta (fb, 04.12.). Measured by Redesign on the deployment (fresh context per row, 390 first; `evidence/k18-k19-dpl-4007231.txt`, `k17-dpl-4007231.txt`, shots `k18_k19_1204/`): K-18 reply 1302–1328 ms, task 5902–5935 ms in all eight cells; 19 items visible at the end. K-19 gap 12 / 10 px, 44 px tall, swap proven both ways. K-17 phone fetches hero-k1-960.webp only (was 960 + 1920), desktop unchanged. First screen untouched by all three. RV6 (`nuovasolution-d6`) measures once on this id on Audit's (`nuovasolution-n8n-system-dc`) order; RV6 notes openly that its yardstick for K-18/K-19 was fixed after the build reached the alias, not before — recorded here the same way. Public release stays closed (V-1). Status: implementiert und wartet auf unabhängige technische und finale Prüfung.
RV6's run on 4007231 (`d51b60c`, 04.12., to Audit): **no finding.** K-17 JA (phone 45 kB instead of 45 + 149), K-18 JA (median 1334–1366 ms / 5933–5967 ms over twelve runs, all in the band, the replay demonstrably restarts), K-19 JA in eight of eight rows, F20 met, F22a 266 field comparisons without a difference. RV6 adds a second clock worth knowing: graded was the START of the fade-in (as Redesign's 1302–1328 ms); fully opaque the reply stands at 1484–1531 ms and the task at 6083–6116 ms — still inside the owner's target, the more honest value for "readable". RV6's correction to Audit's K-19 order text (10 px below 640, 12 px from 640; the range 640–1023 not measured by RV6) is in its report. Alias free for the next push on the owner's line.

**K-19b built locally (04.12., afternoon, the owner's own line: "Im Wochenvergleich stehen „Sin NuovaSolution" und „Con NuovaSolution" zweimal direkt untereinander. Bitte setzt die beiden getrennten Buttons jeweils als sichtbare Überschrift über die passende Zahlenspalte … Die Spaltenzuordnung soll auch für Screenreader erhalten bleiben."), `dfb823a`, NOT pushed:** the two buttons are now the head row of the figures — the control spans the two figure-column tracks of `.cmpb-row` and splits them with the row's own gap, so each button fills exactly its column; the second text line over the columns (`.cmpb-h`) is gone; the group's label stays in the head with the lead (`components/report/compare-block.tsx`, `compare-toggle.tsx`, `app/globals.css` `.cmp-*` / `.cmpb-row`). Columns: phone three equal tracks, the label on two lines inside the 44-px pill (12 px; 11 px below 375 px); desktop figure columns 184 px (was 150), one line at 14 px. Chosen one black + `aria-pressed`, the chosen column's cells lifted as before. Screen reader: the group's name via `aria-labelledby`, every cell keeps its own column prefix ("Sin NuovaSolution: 9"). Labels unchanged — no Copy delta; Copy (`nuovasolution-fb`, 04.12.) read the two components and `home-1103.ts:347–351` in dfb823a and the 390 shot: no wording reason against the buttons as column heads, the label stays correct above the lead, screen-reader wording unchanged (editorial check, not a legal approval). Measured on the local production build, fresh context per row, 360 × 640 / 390 × 844 / 1366 × 768, ES + EN (`evidence/k19b-local-1204.txt`, probes `k19b-probe.mjs` + `k19b-fit.mjs`, shots `k19b_1204/`): button centre = cell centre, edges 0 px apart in all 12 columns; gap 10 px phone / 18 px desktop; 44 px tall; no overflow (widest line 76.8 px in 83 at 360, 83.8 in 89 at 390); swap proven both ways. Selectors for RV6: `.cmpb-row-head .cmp-control [data-compare-option='without'|'with']` (the `.cmp` wrapper no longer exists), cells `[data-compare-row='1'] .cmpb-v-without / .cmpb-v-with`. **Yardstick fixed with RV6 BEFORE any push (04.12.):** |button centre − cell centre| ≤ 1 px and edges ≤ 1 px at 360/390/1366 ES+EN; swap both ways and the start state returns exactly; each label stands exactly once as a visible element's whole text (the explanations "Con NuovaSolution, esas 9 …" carry the phrase inside a sentence and do not count — exact match, not substring); K-19 kept: two `<button>` with their own border, each ≥ 44 px, exactly one `aria-pressed="true"`, labels unchanged, no sideways scroll at 360; the gap is reported, not graded (the column width sets it). Local result for all of it: `evidence/k19b-local-1204.txt` — back-swap true ×6, once-visible 1/1 ×6, buttons 2, pressed 1, 44 px, no side scroll; button widths equal in EN too (89/89, 99/99, 184/184 — RV6's K-19 observation of 176 vs 154 on EN phone is gone because the tracks are `minmax(0, 1fr)`). Correction to the K-19 wording in this record: the 10-px gap applied below 640 px, 12 px from 640 up (not "from 1024"); with K-19b the rule is 10 px below 768, 18 px from 768. The alias stays on `4007231` until RV6's run is in and the owner gives the push line.

**Ninth push (04.12., the owner's own line: "K-19B-PUSH = JA: Redesign veröffentlicht dfb823a (Wochenvergleich: zwei Knöpfe als Spaltenköpfe, Textzeile entfernt) auf die geschützte Vorschau; RV6 prüft nur den Vergleichsblock in ES/EN auf 360/390/1366."):** tip `9fcddb4` = `dpl_3k15XX8pR5CYzLZsPYDiZ6i6TKRD` on the alias; `/api/build` confirmed. Page code = `dfb823a` exactly; the commits above it (85a6184, d3897c7, 974466c, 9fcddb4) are docs and evidence. Fast-forward 4007231 → 9fcddb4, no force; Vercel listed before the push, nothing deleted. Measured by Redesign on the deployment with the pre-fixed yardstick (`evidence/k19b-dpl-9fcddb4.txt`, shots `k19b_1204/k19b-dpl-9fcddb4-*`): centre and edges 0 px in all 12 columns; `.cmpb-h` 0; each label exactly once as a visible element's whole text; swap both ways with the start state returning ×6; two buttons, one `aria-pressed`, 44 px, no side scroll at 360; widths 89/89, 99/99, 184/184; gap 10 / 18 reported. Identical to the local figures. RV6 measures the comparison block alone, once, ES/EN 360/390/1366, on Audit's order. Status: implementiert und wartet auf unabhängige technische und finale Prüfung.

**Tenth push (04.12., the owner's own line: "K-20-K-21-PUSH = JA: Redesign veröffentlicht d55fd22 (Postfachzeile Variante A, Schlussblock ohne Foto) auf die geschützte Vorschau; RV6 prüft nur K-20 und K-21 in ES/EN auf 360/390/1366."):** tip `3446b18` = `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z` on the alias; `/api/build` confirmed. Page code = `d55fd22` exactly (`lib/claims.ts`, `lib/content/home-1103.ts`, `app/globals.css`, `components/home/plans-table.tsx`); the commits above it (6c3f796 evidence, 1c848b5 + d7f8fe4 RV6's yardstick, 3446b18 handover) are docs. Fast-forward 9fcddb4 → 3446b18, no force; Vercel listed before the push (19 deployments, all Ready), nothing deleted. **K-20 A** (Copy `da2d407`): the plans row reads "Conexión con el correo de tu agencia" / "Connection to your agency's mailbox" and `mailboxConnection` is carried by all three plans in `planRows` (it had never entered `planRows` since the row's arrival on 23.11., so every plan showed "–"); the brand names stay in the start section's small line only. The card rows carry `data-plan-row` as a measurement hook (no visible change). **K-21:** the closing panel is a flat `--ink-950` surface — the faint photo (`.closing-panel::before`, hero-k1-960.webp at 0.14, a Redesign choice since the first build 03.11.) and the radial sheen are gone, with the tour's override; the 1-px inset top edge stays (Audit's decision on RV6's K-4, graded as `box-shadow` unchanged); the white main button is the one accent; no text changed. Yardstick fixed with RV6 BEFORE the build and closed by RV6 (`d7f8fe4`, `REVIEWER_K20_K21_MASSSTAB_1204_v1.md`). Measured by Redesign on the deployment against the previous deployment 9fcddb4, still reachable under its own URL (`evidence/k20-k21-dpl-3446b18.txt`, probe `k20-k21-probe.mjs`, shots `k20k21_dpl_1204/`, the reference's as `*-dpl-ref-*`), fresh context per row, 360 × 640 / 390 × 844 / 1366 × 768, ES + EN: name exact in the table and in all three cards; the three cells `included` with "En este plan" / "In this plan"; 57 table cells compared with 9fcddb4 and exactly the three mailbox cells changed (excluded → included), row order equal, Canales 7 rows; card cells = table cells 57/57 in ES and EN on the deployment (the card comparison with 9fcddb4 is empty by construction — the hook did not exist there); "Gmail o de Outlook" / "Gmail or Outlook" no longer in #plans, 2 hits on the page as before (start section + footer line). Closing panel: `::before` and `::after` content none, no background image on the panel or inside it, rgb(14, 14, 15), computed contrast h2 18.18 / line 14.38 / small 6.99, panel 328 × 332 (360) / 358 × 334 (390) / 1200 × 409 (1366) and the main button 244 × 56 ES / 199 × 56 EN — all ±0 against 9fcddb4, texts equal; 1366 requests hero-k1-1920 only (9fcddb4 requested 1920 + 960 after scrolling to the panel), phones request the 960 once as before (K-17 kept). Identical to the local figures of d55fd22. RV6 measures K-20 and K-21 alone, once, ES/EN 360/390/1366, with its own probe and pixel-sampled contrast. Public release stays closed (V-1). Status: implementiert und wartet auf unabhängige technische und finale Prüfung.

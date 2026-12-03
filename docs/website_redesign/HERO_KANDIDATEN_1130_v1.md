# Hero photo — two free candidates without US sockets · 30.11.2026 (v1)

Audit's order of Mon 30.11. (ccb26221), point 2, confirmed by the owner's line of 30.11. ("Hero-Foto ohne US-Steckdosen: 2 Kandidaten mit Lizenzbeleg, nichts kaufen"). The photo in use, C (Pexels 35419464, Peter Vang), shows North-American wall sockets on both walls (visible at 1366 × 768 at the right edge of the first screen, `v1_1130_100prozent/desktop-1366-es-01-hero.png`). Nothing was bought, nothing was built: the page stays frozen on `6129177`; the candidates are shown in the hero by answering the picture's requests with the candidate file in the probe browser (`hero-mock.mjs`, route interception), the code untouched.

## The two candidates

| | K1 | K2 |
|---|---|---|
| Pexels ID | 34688219 | 20200279 |
| Page | https://www.pexels.com/photo/modern-living-room-with-luxurious-decor-34688219/ | https://www.pexels.com/photo/elegant-coffee-table-by-sofa-and-armchairs-in-living-room-20200279/ |
| Photographer | Moussa Idrissi | Ahmet ÇÖTÜR ("photographer in the Mediterranean region") |
| Licence | Pexels License — the page shows "License ✓ Free" (`hero_candidates_1130/licence-K1-pexels-34688219-page.png`) | Pexels License — "License ✓ Free" (`hero_candidates_1130/licence-K2-pexels-20200279-page.png`) |
| Size on Pexels | 5872 × 4000 | 6716 × 4477 |
| Picture | bright white room, marble floor, sheer curtains in front of a window wall, white and sand sofas, one teal sofa; European switch plates; no people, no logos | whitewashed stone villa room, glass doors onto a pool terrace, white sofa, sand armchairs; wooden beamed ceiling (brown, the owner's taste rule), a wall air-conditioner; no people, no logos |
| Fit to the owner's rules | bright and white, no brown; but busier than C — a gold-patterned sofa and armchair in the foreground next to the teal one (RV6's reading of 30.11., corrected here: not "calm like C") | Mediterranean and bright, but the ceiling and the furniture carry brown; shown so the owner can compare |
| Sockets | none of the US type visible | none of the US type visible (a European double socket by the glass door, white) |
| In the hero (local, 6129177, no code change) | `hero_candidates_1130/hero-K1-34688219-d1366-{es,en}.png`, `hero-K1-34688219-m390-{es,en}.png` | `hero_candidates_1130/hero-K2-20200279-d1366-{es,en}.png`, `hero-K2-20200279-m390-{es,en}.png` |

Pexels License (https://www.pexels.com/license/): free to use, commercial use allowed, no attribution required (given anyway, as for photo C in `FOTOS_LIZENZ_1124_v1.md`), no identifiable people in these pictures. The licence page itself answered the probe browser only with Cloudflare's verification screen; the proof here is each photo page's own "License · Free" line in the screenshots above, read on 30.11. 07:39–07:44 Madrid.

**On the phone the choice hardly shows** (RV6, 30.11.): at 390 the shade behind the words and the task cards cover the photo almost completely, so K1 and K2 are barely distinguishable there; the choice works on the desktop. The hero's photo is a desktop decision.

## What was looked at and set aside

Scouted on Pexels on 30.11. (search pages "mediterranean living room", "white living room marble", "modern villa living room", landscape only): 48 pictures, contact sheets in the session's scratchpad. Set aside: 37110043 (warm cove lighting, Persian rug — brown and busy), 28681145 (a rendering, not a photograph; brown slats), 29012619 (the candidate A of 24.11.: nearly square, not a hero format), the second sheet's dark-grey modern flats (not Mediterranean, not bright). Photo B of 24.11. (28586197) was not re-checked for sockets.

## Outcome (03.12.2026)

The owner's line of 03.12.: **Hero = K1.** Built in `fec809d` (preview `dpl_5J3kh4Chzqdu8ZvpbjfwKpnFja3W`): the original downloaded free from the photo page (5872 × 4000, sha256 467b070e…), four WebP widths `public/media/photos/hero-k1-{960,1280,1920,2560}.webp`, credit in the caption title, the closing panel's faint picture follows; the record in `FOTOS_LIZENZ_1124_v1.md`. Fold rows unchanged (1366 × 768 main action ES 86 / EN 43 px with the preview band); at 360 × 640 the owner accepted the task card in the first screen with the main action after a short scroll. Checks: `evidence/k1-k11b-dpl-fec809d.txt`, shots `k1_1203/`. Status: implementiert und wartet auf unabhängige technische und finale Prüfung.

## Next (as written on 30.11.)

The owner chooses, or keeps C. If one is chosen: Redesign downloads the original from the photo page (free), cuts the four WebP widths as for C (`to-webp.mjs`, q 0.82), swaps the file paths and the credit in `components/home/hero-image.tsx` and the record in `FOTOS_LIZENZ_1124_v1.md`, measures the fold rows again (F22a), and names the commit — only on the owner's own push line. Status: implementiert und wartet auf unabhängige technische und finale Prüfung does not apply yet: nothing is built.

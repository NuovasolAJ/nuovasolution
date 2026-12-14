# Gaps between the panels on /es/villa — old build vs new build (Mon 14.12.2026)

Old = `3b7ae65` / BUILD_ID `B-a5NJ75wPAQWlZVQpD68` (port 3190). New = `b6bd66a` / BUILD_ID `f0vWODlhJf7DcbLgW4yPx` (port 3191).
Probe `abstand-1412.mjs` (Chromium, `?ride=dpr15` on the desktop, `?ride=vel` on the phone, one scroll pass before measuring because
`.rep/.m3d/.plans/.trust/.faqs/.closing` carry `content-visibility: auto`). A gap is measured painted panel to painted panel: from the
lower edge of a section's `.container-default` box (the hero: the lower edge of `.hf-content`, i.e. under the button) to the upper edge of the
next one. It contains the section's air (`margin-top`) plus the two sections' 40 px of padding. JSON per run in this folder
(`<BUILD_ID>-abstand-es-villa-<flags>-<width>.json`), stills at 1920 and 390 (`…-nach-knopf / -nach-paketvergleich / -nach-empiezan.png`).
Status: implementiert und wartet auf unabhängige technische und finale Prüfung. RV6 measures independently.

## Desktop 1920 × 1080 (the owner's screenshots)

| transition | old px | new px | change | old vh | new vh |
|---|---|---|---|---|---|
| hero (under the button) → pain | 536 | 255 | −52 % | 49.6 | 23.6 |
| pain → demo | 40 | 40 | — | 3.7 | 3.7 |
| demo → flow | 536 | 256 | −52 % | 49.6 | 23.7 |
| flow → functions | 533 | 296 | −44 % | 49.4 | 27.4 |
| functions → strengths | 534 | 296 | −45 % | 49.4 | 27.4 |
| strengths → report | 534 | 296 | −45 % | 49.4 | 27.4 |
| report → model-3d | 534 | 296 | −45 % | 49.4 | 27.4 |
| model-3d → plans | 534 | 296 | −45 % | 49.4 | 27.4 |
| **plans → start** (the owner's first screenshot) | 534 | 296 | −45 % | 49.4 | 27.4 |
| **start → behind** ("Empiezan tus 14 días" → "Quién está detrás", the second screenshot) | 534 | 296 | −45 % | 49.4 | 27.4 |
| behind → faq | 533 | 296 | −44 % | 49.4 | 27.4 |
| faq → closing (the logo moment, answers 9–11) | 685 | 685 | unchanged | 63.4 | 63.4 |

Air (`margin-top`): 454 px → 216 px for the sections (42vh → 20vh); #pain 454 → 173 px (16vh); closing 605 px (56vh) unchanged.
The demo block (`#demo`) has no air of its own (nested, 40 px) — unchanged. demo → flow is 256 (not 296) because the demo block has no
padding at its foot. Hero ride (front → hall, frames 1–62 over the hero's span to #pain's top): riding distance 1166 px → 885 px,
19.1 → 14.5 px per frame.

## Phone 390 × 844 (DPR 2, `?ride=vel`)

| transition | old px | new px | change | old vh | new vh |
|---|---|---|---|---|---|
| hero (under the button) → pain | 344 | 344 | unchanged (ride density, see below) | 40.8 | 40.8 |
| pain → demo | 40 | 40 | — | 4.7 | 4.7 |
| demo → flow | 344 | 192 | −44 % | 40.8 | 22.7 |
| flow → functions | 384 | 232 | −40 % | 45.5 | 27.5 |
| functions → strengths | 384 | 232 | −40 % | 45.5 | 27.5 |
| strengths → report | 384 | 232 | −40 % | 45.5 | 27.5 |
| report → model-3d | 384 | 232 | −40 % | 45.5 | 27.5 |
| model-3d → plans | 383 | 232 | −39 % | 45.4 | 27.5 |
| plans → start | 384 | 231 | −40 % | 45.5 | 27.4 |
| start → behind | 384 | 232 | −40 % | 45.5 | 27.5 |
| behind → faq | 384 | 232 | −40 % | 45.5 | 27.5 |
| faq → closing (closing-view 591 px + the panel) | 671 | 671 | unchanged | 79.5 | 79.5 |

Air: 304 px → 152 px (36vh → 18vh); #pain keeps 304 px (36vh): the hero's riding span on the phone is 425 px for 61 frames already
(7 px per frame, the band's arrival line lies at 564 px) — a shorter first gap would thin the ride further. Page height 24579 → 23212 px.

## Other widths (new build; the old build at 2560 for the record)

| width | hero → pain old → new | section gap old → new | faq → closing | hero ride px/frame |
|---|---|---|---|---|
| 1440 × 900 | — → 198 | — → 260 | 584 | 12.1 |
| 2560 × 1440 | 866 → 492 | 684 → 368 | 886 (unchanged) | 25.5 → 19.4 |

## The caption "Visita en curso · 11:40" (the owner's point of Sun 13.12.)

| width | old: px from the right edge | new | old: beyond the headline column's right edge | new |
|---|---|---|---|---|
| 1440 × 900 | 64 (the gutter; old build not re-measured at 1440) | 120 | — | 0 |
| 1920 × 1080 | 64 | 360 | 296 | 0 |
| 2560 × 1440 | 64 | 680 | 616 | 0 |
| 390 × 844 | 16 | 16 | 0 | 0 |

New rule (globals.css, after `.hf-mark`): `@media (min-width: 1296px) { .hf-mark { right: max(var(--gutter), calc((100% - 1200px) / 2)); } }` —
the caption's right edge is flush with the content column (`.container-default`, 1200 px + 2 gutters). The headline itself ends at
1260 (1920) / 1580 (2560), i.e. the caption still stands 300 px right of the headline's last letter, inside the column. Home hero unchanged
below 1296 px; above it the same rule applies to the home (same component).

## The three points of Mon 14.12. (Audit's second message)

1. **Example-day pictures** (`public/media/day/*.webp`, 12 files): first content row old 0830 0.2 % · 1121 18.1 % · 1142 0.6 % · 1230 7.5 % ·
   1700 7.7 % · 1830 7.7 % (ES; EN 0.2 / 18.3 / 3.8 / 11.3 / 7.5 / 12.3) → new 0–0.2 % for five, 1830 3.3 % (both languages). Cause: the
   capture (`k15-capture-1212.mjs`) centred a shorter view vertically on the 4:3 canvas; `k15-capture-1412.mjs` puts it at the top. The
   picture boxes themselves were already at one height per row (`picTop` 8083 / 8547 at 1920 in both builds). Sheet
   `f0vWODlhJf7DcbLgW4yPx-day-sheet-es.png`.
2. **Task card timing** (hero.tsx `--d`): card 1900 → 1500 ms; its lines 2000/2140/2300/2380 → 1600/1740/1900/1980 ms; the mark
   2400 → 2000 ms; the message stays at 900 ms (read back from the DOM in both builds, `delays` in the JSONs).
3. **Gap after the button**: see hero → pain above (1920: 536 → 255 px; 2560: 866 → 492 px). The ride stays (61 frames over the hero's span).

## Comparable places on the rest of the site

The home (`/es`, same build) has no air: its panel gaps at 1920 are 64–192 px (`B-a5NJ75wPAQWlZVQpD68-abstand-es-none-1920.json`).
Nothing changed there. The only other page with the air is `/villa`.

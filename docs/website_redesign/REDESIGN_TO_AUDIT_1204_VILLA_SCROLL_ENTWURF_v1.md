# The villa scroll ride · card choreography, scroll engine, effort — Redesign's draft for Audit and the owner (v1, Thu 04.12.2026)

**What this is.** Pre-work on the owner's order (relayed by Audit, 04.12. 16:xx): mockups of where the four cards appear along the 3D lane's 240-frame ride and how they come and go, a technical proposal for the scroll control, and an effort estimate for the build after the render. Nothing is built into the site, nothing deployed, nothing pushed; the protected preview stays on `3446b18` = `dpl_CDv6A5Myx1LtMM38RZRKrf8Fgn6z`. The build itself starts only on the owner's line "K-22" (Audit, 04.12.), and only after the render exists.

**Inputs.** 3D's spec of 04.12. 15:45: 240 PNG frames 1920 × 1080, `frame-001 … frame-240`, order = scroll order, repo `nuova-3d` `deliverables/villa/renders/desktop_1920x1080/` (release zip), constant exposure, no vignette; web sizes / WebP / black-and-white derived by Redesign (the owner's spec of 27.11.); portrait `mobile_1080x1920` later; desktop expected Saturday evening. Stops: 1–21 entrance → door · 22–41 door · 42–61 hall · 62–81 hall → stairs · 82–101 stairs → gallery · 102–121 gallery → bedroom · 122–141 bedroom · 142–161 transition to the balcony · 162–181 balcony → pool · 182–201 pool · 202–219 pan · 220–240 bird's eye with the logo (final picture). At every stop the first ~7 frames stand still.

**Placeholders.** The five preview boards from the 3D chat were not in Redesign's hands this afternoon; the mockups use the licensed black-and-white stills of the Rundgang prototype (`public/media/tour/`, Pexels License, `FOTOS_LIZENZ_1124_v1.md`) as neutral stand-ins, one per stop, each labelled with the frame number it stands for. They show card placement and choreography, not the villa.

## 1. The mockups (`villa_scroll_1204/`)

| File | What it shows |
|---|---|
| `villa-A-kontaktbogen.png`, `villa-B-…`, `villa-C-…` | one contact sheet per variant: desktop 1366 × 768 at the entrance (hero), the hall mid-entry, hall, bedroom, balcony, pool, final picture; phone 390 × 844 at the hall and the pool |
| `villa-mock.html` + `villa-render.mjs` | the mockup page (variant, stop, device as URL parameters) and the Playwright script that rendered it; tokens, card markup and type copied from `app/globals.css` / `.at-card`; the mock never ships. The single frames (`villa-<A|B|C>-<desktop|phone>-halt<0–5>[-enter].png`, 27 files, 17 MB) are not committed — `node villa-render.mjs <mock> <stills dir> <out>` regenerates them in a minute |

**Card texts** are the site's own (Copy's lines in `lib/content/agency-tasks.ts`: "Atiende por ti" with Mila's WhatsApp exchange, "Cada mañana, el día claro" with the 08:30 list, "Reactiva tus contactos" with the Benalmádena match). The "team roles" card has no card on the site yet: the mock uses Copy's existing lines ("Tu equipo y sus roles", `capabilities.ts:291`; "Quién hace qué hoy, y qué ya está hecho.", `platform-map.ts:76`; the FAQ answer on roles, `faq.ts:177`) and marks that Copy chooses the product view. The action label "Ver cómo se reparte el día" is a WORKING placeholder for Copy. Every line stays Copy's to confirm; nothing here is a new claim.

### Where the cards appear (the same in all three variants)

| Stop (frames) | What stands over the picture | Why here |
|---|---|---|
| Entrance 001–021 | the hero as today (words, the finished task card, the main action) | unchanged |
| Door 022–041 | the pain line (B2) on its panel | the threshold = the enquiry left waiting |
| **Hall 042–061** | **card 1 · Posteingang** "Atiende por ti" (Mila's WhatsApp) | the first room: the enquiry arrives, the reply is already there |
| 062–121 (hall → stairs → gallery → bedroom) | nothing new | pure camera moves; short in scroll terms (§2) |
| **Bedroom 122–141** | **card 2 · Aufgaben** "Cada mañana, el día claro" (08:30 list) | the calm room = the morning list |
| 142–161 (to the balcony) | nothing new | |
| **Balcony 162–181** | **card 3 · Teamrollen** "Tu equipo y sus roles" | the overview from above = who does what |
| **Pool 182–201** | **card 4 · Objektvorschlag** "Reactiva tus contactos" (Benalmádena) | the last room before the finale |
| Pan 202–219 | the cards leave (per variant) | |
| Bird's eye with logo 220–240 | the closing panel (K-21, flat `--ink-950`) with "Prueba Essential gratis"; the logo lies in the pool floor from the render | unchanged closing |

The report, the plans table, trust and FAQ are not part of the ride: they follow the ride as normal sections, as today (the owner's rule of 27.11.: the architecture must not force extra scroll distance; see §2 for the two ways to place the ride).

### Variant A — the stack on the right (recommended)

Every card arrives at the same anchor (desktop: right column, vertically centred; phone: above the fixed bar). It rises 24 px and fades in over the stop's seven held frames, stands while the reader reads, and when the next card arrives it slips 12 px up and shrinks to 96.5 % behind the new one, showing only its head line ("01 · Atiende por ti"). By the pool the four tasks stand collected as one stack, the current on top — the same sticky-stack pattern the site already uses for the agency tasks (`.at-card`). In the pan (202–219) the stack slides off to the right and fades; the closing panel rises over the bird's eye. One accent (the black button on white cards), no zigzag (one anchor throughout). Phone: the same anchor at the bottom, stack offsets 8 px; the fixed bar never covers a card (the anchor sits above it).

### Variant B — one card, the calm zone

Exactly one card per stop, always at the same calm place (desktop: lower left, in the "calm readable area" 3D leaves in every frame; phone: bottom). It fades in with a 12 px rise over the held frames and fades out over the first six moving frames when the camera leaves the stop; nothing stacks, the picture does the moving. The quietest of the three; the visitor does not see the four as a set, which the stack gives for free.

### Variant C — the chapter rail · **CHOSEN by the owner (04.12. evening, relayed by Audit, d8c68d09)**

**The owner's note from the comparison:** keep the collapsed heads small so that as much villa as possible stays visible on the left. For the build this means: the closed heads at caption size (13 px, one line, 36 px tall each, the three closed ones ≈ 110 px together), the rail no wider than the open card (≈ 400 px on the desktop, ≤ 30 % of 1366), the panel's own padding 8 px, and nothing else on the rail; on the phone the closed heads sit as one slim row of four short labels under the open card, not as a list. Way 1 / Way 2 is still the owner's, Audit relays it. No build before the render and without his own line (K-22).

A light limestone panel (translucent paper, blur on the desktop; the Rundgang panels' look) stands from the hall to the pool with the four heads 01–04; the current one is open as the full card, the passed ones are ticked, the coming ones wait below. The rail tells the visitor there are four and where they are, at the price of a persistent UI element over the villa and more height on the phone (the rail becomes a bottom sheet). Heads only change state; the open card crossfades, so nothing reflows.

**Redesign's recommendation was A; the owner chose C** (04.12. evening, via Audit, d8c68d09) with the note above. A and B stay in this file as the compared alternatives only.

## 2. Technical proposal — the scroll control

**Frame sequence drawn to a canvas, not video scrubbing.** A scrubbed MP4 needs every frame to be a keyframe to seek exactly (all-intra, 20–30 MB at 1080p), seeking backwards stutters, iOS Safari throttles `currentTime` seeks and needs a gesture to load, and the stop stills would still be extra assets. Frames: exact, both directions, stills are a subset, per-stop loading. The reference pages of 27.11. use both; the one with readable product layers (solstice) uses frames.

**Assets (derived by Redesign from the 240 PNGs with one `sharp` script, committed under `evidence/`).** Desktop: three widths, 1920 / 1366 / 960, WebP, quality ~78, black-and-white per the owner's look; the twelve stop stills additionally as `<img>`-ready files (poster + fallback). Expected sizes for an architectural render (to be measured on the real frames, not promised): ~90–120 kB per 1920 frame → ~24 MB for 240; ~55 kB at 1366 → ~13 MB; ~30 kB at 960 → ~7 MB. Phone: once `mobile_1080x1920` lands, 720 and 1080 wide, every second frame (120 frames; the held frames are duplicates anyway) → ~3 MB at 720. Until then the phone shows the stop stills only (cropped per stop with a focal point) and does not scrub — no desktop frame is cropped into a portrait ride.

**Loading order.** The first frame as the poster at the viewport width (one request, in the first screen's budget); then the twelve stop stills (~0.7 MB desktop) — they are the reduced-motion / Save-Data / slow-connection / error fallback and the thing the reader sees while the in-between frames arrive; then the moving frames in order of distance from the current stop, six in flight, over HTTP/2. Decode budget: a sliding window of at most 32 decoded `ImageBitmap`s around the current frame (240 decoded 1080p frames would be ~2 GB); the compressed files stay in the browser cache. Canvas sized to the viewport × DPR (DPR capped at 2), `drawImage` with cover-fit; the frame index = the scroll progress mapped through the stop table, written from one passive scroll listener + `requestAnimationFrame`, no React state per frame (as `tour-stage.tsx` does today).

**Where the ride sits on the page — the owner's call (one question, §4).**
- *Way 1 — the stage behind the page* (what `/rundgang` does today with eight stills): one fixed full-window layer, the existing sections ride over it; each section span maps to a stop (the held frame while the section is read, the twenty moving frames over the section's last part, as the crossfade zone today). No extra scroll distance, nothing pinned, every section and action stays as it is. The four cards would be the agency-task cards riding where they already are; the choreography of §1 applies to how they enter.
- *Way 2 — the ride as one pinned chapter* between the hero and the report: a sticky `100svh` stage with a track of ~4 000 px on the desktop (240 frames at ~10 px per frame plus a reading hold of ~400 px per stop), the four cards absolutely placed over the canvas as in the mockups, the rest of the page after it. Exact card timing, but it adds that scroll distance (the owner's rule of 27.11. speaks against corridors; the holds carry the reading, the moves are ~200 px each).
Redesign's recommendation: Way 1 for the page, with the ride's stop table as the single mapping (`MAP` in `tour-stage.tsx` already is that table, scenes become frame ranges); Way 2 only if the owner wants the ride as its own chapter with the cards exactly as mocked.

**Widths.** 1366 (and up): the full ride. 390 / 360: stop stills until the portrait set exists, then the 120-frame portrait ride; the fixed bar "Prueba Essential gratis" stays independent of the ride (it is `position: fixed` outside the stage, as today); tap targets ≥ 44 px; the card never under the bar. **Reduced motion / Save-Data / 2g-3g / load error:** the stop stills switch at the stop boundaries, cards appear without the rise, everything readable and every action usable; the page offers all sections without the film (the owner's rule of 27.11.). **Navigation, jump links, keyboard:** untouched by the ride (the stage takes no pointer events, `aria-hidden`).

**Measurement before the state is named (RV6's yardstick fixed before the build):** throttled phone (slow 4G, 4× CPU) first screen and whole ride; frame count and bytes per width; decode memory on the phone; text contrast on the lightest and the darkest frame used, both languages; the stop frames reached at the section edges; back-scroll reaches the same frame; reduced-motion stills; the bar over no action.

## 3. Effort after the render (working days; the owner's viewing round not included)

| Step | Effort |
|---|---|
| Asset pipeline: `sharp` script, three widths + stop stills + poster, black-and-white, size table | 0.5 |
| Frame engine: loader with the stop-first order, decode window, canvas draw, scroll → frame mapping, fallbacks (reduced motion / Save-Data / error), stills mode | 1.5 |
| Card choreography of the chosen variant (A: the stack anchor, enter / slip-back / leave; B or C similar) | 0.5 |
| Phone: stop stills with focal points now; the portrait set when it lands (another 0.5 then) | 0.5 |
| Measurement + evidence (throttled phone, contrast on the lightest/darkest frame, keyboard/nav independence, the probe for RV6) | 1 |
| **Total** | ~~≈ 4 days ± 1~~ → superseded by §6: **4 working days fixed** for C on Way 1, plus 0.5 for the portrait set |

## 4. Open with the owner (nothing decided here)

1. ~~Variant A, B or C (Redesign: A).~~ **Decided: C**, collapsed heads kept small (the owner, 04.12. evening, via Audit).
2. ~~Way 1 (stage behind the page) or Way 2 (pinned chapter) (Redesign: Way 1).~~ **Decided: Way 1** (the owner, 04.12. evening, via Audit, be160ac0) — the stage behind the page as on `/rundgang`, frames instead of stills, the rail of variant C over it. See §6 for the fixed effort and §7 for what Redesign needs from 3D.
3. The team-roles card: Copy's text and product view (the mock marks it).
4. Whether the five preview boards from the 3D chat should replace the Pexels stand-ins in a second mockup round (15 min once they are in `docs/`).

## 6. The build as decided: variant C on Way 1 — fixed effort (Audit's request, for Mon 09:00)

**4 working days after the frame zip is in Redesign's hands, as one named local state; plus 0.5 day when the portrait set lands.** Not ±1: the two unknowns that made the range (which variant, which scroll model) are decided. What the four days contain, in build order:

| Day | Step | Named result |
|---|---|---|
| 1 (0.5) | Asset pipeline: `sharp` script → 1920 / 1366 / 960 WebP, black-and-white, quality 78; the twelve held frames as the stop stills; poster = stop 1 at each width; size table in `evidence/` | `villa-frames.mjs` + the size table (bytes per width, total) |
| 1–2 (1.5) | Frame engine in `tour-stage.tsx`: `MAP` maps each section span to a stop (held frame at the span's top, the stop's remaining frames and the move to the next stop over the span's last part — today's crossfade zone); loader stop-first then by distance; decode window ≤ 32 bitmaps; one canvas, cover-fit, DPR ≤ 2; stills mode for reduced motion / Save-Data / 2g-3g / load error; back-scroll exact | `/rundgang` scrubs the ride on the desktop; the page's sections, actions, bar, keyboard untouched |
| 3 (0.5) | The rail (variant C): `components/home/tour-rail.tsx` + CSS; four heads 01–04 at 13 px / 36 px, the open card = the agency task card (`.at-card` markup reused, same texts, same actions); open/closed crossfade without reflow; appears at the hall, leaves in the pan; phone: open card + one slim row of the four labels; the rail is `aria-hidden` duplicate of nothing — the agency tasks section stays as the real, focusable content | the rail at the four stops, ES/EN, 1366 and 390 |
| 3 (0.25) | Phone until the portrait set: the twelve stop stills with 3D's focal points, no scrubbing | 360/390 show the right still per stop |
| 4 (1) | Measurement + evidence + the yardstick for RV6 (fixed before any push): throttled phone first screen and whole ride; bytes and frame count per width; decode memory; contrast on the lightest and darkest frame used under the rail and the hero, ES/EN; the frame reached at every section edge, both directions; stills mode; the bar over no action; the page text character-equal to the home | `evidence/villa-*.txt`, shots, the handover; then the owner's viewing, then the push on his line |
| later (0.5) | The portrait set `mobile_1080x1920`: 120 frames at 720 / 1080 wide, the phone scrubs | |

Not in the four days: Copy's text and product view for the team-roles card (Copy), the 3D render itself, the owner's viewing round, RV6's run.

## 7. What Redesign needs from 3D (exact list)

1. **The frame zip** `deliverables/villa/renders/desktop_1920x1080/frame-001.png … frame-240.png`: 8-bit sRGB PNG, no alpha, no letterbox, constant exposure, no vignette (as specified), **in colour** — Redesign derives the black-and-white and the web sizes (the owner's spec of 27.11.). A `SHA256SUMS` beside the frames and the release tag/commit of `nuova-3d`, so the state is named.
2. **The stop table as a file** (`stops.json` or `.md`): per stop its name, the first and last frame of the hold (the ~7 identical frames — the exact numbers, not "~7"), and the first frame of the move to the next stop. Redesign takes the first held frame as the stop still; if a stop's held frames are not bit-identical, 3D names the canonical one.
3. **The final frames 220–240 with the logo rendered in** (the original mark from `public/images/`, in the pool floor, in perspective) — no separate logo layer needed; and one note which frame is the "final picture" the closing stands on (Redesign assumes 240).
4. **Focal points for the phone, per stop** (12 rows: stop, x %, y % in the desktop frame) — the point the portrait crop centres on until the portrait set exists; and the **calm readable area at the four card stops** (hall, bedroom, balcony, pool): confirmation that the **left ~30 % of the frame** is quiet during those holds, because variant C's rail stands there (if a hold is busy on the left, say so now; the rail cannot move to the right per stop — one anchor).
5. **The portrait set** `mobile_1080x1920/frame-001 … 240` later, with its own camera crops per the owner's spec, same stop table.
6. **The five preview boards** from the 3D chat into `docs/website_redesign/villa_scroll_1204/boards/` (PNG), for a second mockup round on the real villa (15 min on Redesign's side).
7. **One line for the licence record** (`FOTOS_LIZENZ_1124_v1.md`): own Blender render, CC0 Poly Haven textures, no third-party stock in the scene — so the public use is recorded as 3D states it.

## 5. Audit's Monday list — effort per point, one line each (Audit's addendum of 04.12., Copy's texts in `mail/COPY_TO_AUDIT_0412_TEXTE_v1.md`, d020f99; build only on the owner's line, no push)

- **(a) Gmail line and FAQ Q-20:** `home-1103.ts:559` → "Conectamos contigo tu buzón de Gmail." / "We connect your Gmail mailbox with you."; `faq.ts:334` → Copy's Q-20 answer (ES/EN from the file); text only, no "pronto" — **~20 min + build + probe (text equality ES/EN, register: the FAQ carries `keys: ["outlook"]`, which Audit/API should re-check against the new answer).**
- **(b) `.closing-line` height 0 on the phone:** already measured on `dpl_CDv6A5…`: the desktop line is `m-hide` (height 0 below 640 by design), the phone line `.m-only.closing-line` renders with its own text ("Lo preparamos contigo y lo usas con nosotros al lado.", contrast 14.38) — `evidence/k20-k21-dpl-3446b18.txt` 360/390; **nothing to fix; 15 min to write the proof for RV6 if wanted.**
- **(c) /packages: the 14-day line only as the page's entry (`es.ts:378`):** `PlansTable` already takes `headed={false}` on /packages, but the pilot lines `brief-1120.ts:109/110` render unconditionally at `plans-table.tsx:110–111`; gate them with `headed` (or an own prop `pilotLine`) so the home keeps them and /packages loses both the desktop line and its phone short form; the caption under the closing button and the home untouched — **~20 min + build + probe (line absent on /packages ES/EN 360/1366, present on the home).**
- **(d) platform-map entries without a sub-page (matching, posts, comments, ads → `#functions`):** `platform-map.ts:121` sends an entry to `/platform/<slug>` only when its capability page is published; posts/comments/ads have slugs (social-growth, lead-acquisition) and fall back while those pages are unpublished, matching has no slug. Proposal: keep the link, make it land on the right area opened — `#functions` with `data-chapter-jump="grow"` for all four (the detail buttons already do this, the owner's line of 27.11.) — **~45 min + build + probe (Enter/click lands on "Crece" opened, focus on the area's button)**; publishing the sub-pages is API/Audit's register call, removing the link Copy's/the owner's.

Status: implementiert und wartet auf unabhängige technische und finale Prüfung — applies to nothing here yet; this file is a draft for the owner's decision.

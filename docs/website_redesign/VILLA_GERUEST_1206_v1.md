# The villa scroll ride — scaffold (Way 1, variant C), 06.12.2026

Redesign → Audit, owner. Step 3 of the owner's order of 06.12. ("Villa-Gerüst Weg 1 Variante C mit Platzhalter-Frames auf eigenem Branch. Alles nur lokal committen"). Branch `villa_scroll_c` (from `26e9115`, then on top of RV6's `19116e5`), local only, never part of K-22. Status: **implementiert und wartet auf unabhängige technische und finale Prüfung.** No push without the owner's own line (pattern "PUSH-VORSCHAU = JA für <commit>, nur geschützte Vorschau (villa_scroll_c)").

## 1. What the scaffold is

- **Route** `/es/villa`, `/en/villa` (`app/[locale]/villa/page.tsx`): the SAME eight home sections as `/rundgang` (hero, pain + demonstration, flow, chapters, agency tasks, report, 3D stage, plans, trust/FAQ/closing) over one fixed picture stage. Own route so the stills page (`/rundgang`) and the ride can be looked at side by side; `robots: noindex, nofollow`, not in the sitemap. Once the owner takes the ride, the stage moves to the home.
- **Stage** (`components/home/villa-stage.tsx`, client): one `<canvas>` fixed behind the page, drawn at device pixels (DPR ≤ 2). Scroll position → frame through a span table built from the sections (`lib/content/villa-ride.ts VILLA_MAP`): the reader's focal line (scrollY + 0.34 × window height) decides which span is current; while a section is read its stop's held frame stands; over the section's last part (the crossfade zone = min(0.7 × window height, half the span)) the ride moves from the stop's last held frame to the next stop's first held frame with an ease-out — the in-between frames (3D's "durchgang" rows) are passed on the way. Both directions, symmetric.
- **Stops** (`VILLA_STOPS`): the nine held rows of 3D's halt table (`nuova-3d/docs/villa/halt_tabelle_desktop.csv`, 3D's commit `6f6b41c`, complete): front 1–8, door 22–28, hall 62–68 (card), stairs 82–88, gallery 102–108, room 122–128 (card), balcony 162–168 (card), pool 182–188 (card), bird 220–240 (closing picture, 21 frames still). Focal points and "left third quiet" carried for every row (quiet only at stairs, gallery, room, pool).
- **Section → stop**: hero → front; pain band + hero demonstration → door; flow → hall; chapters → stairs; agency tasks → gallery; report → room; 3D stage → balcony; plans + trust + FAQ → pool; closing → bird.
- **Rail** (`components/home/tour-rail.tsx`, variant C = the owner's choice of 04.12.): one light panel with the four task heads 01–04; the current card open as the full agency-task card (`TaskCard` from `agency-tasks.tsx` — same markup, same texts, same actions), passed heads ticked, coming heads waiting. Appears at the hall, leaves after the pool (the pan). Desktop: left column, ≤ 400 px, heads 36 px / 13 px; side switchable with `--vr-side: right`. Phone: bottom sheet above the fixed bar, open card on top, the four heads as one slim row under it, the card's proof hidden. The rail is a duplicate for the ride only: `aria-hidden`, its links unfocusable; the agency-tasks section on the page stays the real content.
- **Cards at the stops**: hall = "Atiende por ti" (the enquiry arrives), room = "Cada mañana, el día claro", pool = "Reactiva tus contactos". **Balcony = "Gana nuevos clientes" as the WORKING stand-in** for the team-roles card the draft names, which has no card on the site yet — Copy chooses its text and product view; the stand-in is marked in `villa-ride.ts`.
- **Frames: none in the repo.** `VILLA_SOURCE.placeholder = true`: every stop draws one of the licensed Rundgang stills (`public/media/tour/sN-*-{960,1280,1920}.webp`, Pexels licence, FOTOS_LIZENZ_1124_v1.md) and the engine crossfades between stand-ins where it would scrub frames. Monday's asset pipeline writes `/media/villa/<width>/f-NNN.webp` (960 / 1366 / 1920, from 3D's 240 PNG 1920×1080 16-bit → 8-bit sRGB) and flips the flag; nothing else changes. **No new binary enters the repo with the scaffold** (the evidence screenshots excepted).
- **Loading and fallbacks** (built for the real frames, idle under the placeholders): stop frames first, then the window around the current frame, at most 6 requests in flight, at most 32 decoded bitmaps kept; **stills mode** (held frames only, no scrub) under reduced motion, Save-Data, 2g/3g, or after three failed loads. Attributes for probes on `[data-villa-stage]`: `data-villa-mode|stop|frame|t|spans|failed`; the stage dispatches the window event `villa-stop`, the rail listens to it and to nothing else.

## 2. Own check (local production build, placeholder frames — no verdict on the ride, there are no frames yet)

`evidence/villa_1206/villa-scaffold-probe.mjs`, six contexts: 1366×768, 390×844, 1366 reduced motion × ES/EN. Result `villa-scaffold-probe-lokal-gerüst.txt` (run 3, final):

- every section lands on its stop going down and back up (12 anchors each, symmetric);
- mid-move between flow and chapters: stop hall, frame 80, t 0.50 (expected 68 ≤ f ≤ 82, 0 < t < 1); reduced motion: frame 68, t 0 (stills);
- rail shown from hall to pool with the right card open (hall / room / balcony / pool), hidden before and after;
- horizontal overflow 0 px everywhere; failed loads 0; mode `placeholder`, `stills` under reduced motion.

Two findings on the way, both fixed in the scaffold and named here with their runs:

1. **Run 1 (discarded, `…-lauf1-verworfen.txt`)**: the pain band is short, the focal line fell past it into the unmapped hero demonstration and the door stop was skipped (pain → hall). Fix: `#demo` mapped to the door as well; spans on the same stop merge.
2. **Run 2 (`…-lauf2-karte-unsichtbar.txt`, `villa-rail-diag-lokal.txt`)**: the open rail card was invisible on the desktop — the agency card's `Rise` reveal (framer `whileInView`, initial opacity 0) never fired inside the fixed panel at 1366 (the phone showed it). Fix: `TaskCard` renders a plain `li` when it stands in the rail (`noFocus`); the rail crossfades it itself. The page's own agency-tasks section is unchanged (`Rise` as before).

Screenshots (ES, 1366 and 390: hero, flow, report, 3D stage, plans, closing) in `evidence/villa_1206/`.

## 3. Open for the owner's viewing (not changed tonight)

- At 1366 the desktop rail stands in the same left column as the sections' headlines (the flow headline runs under it). With the real frames the sections become narrower readable panels beside the rail, or the rail takes the right side (`--vr-side: right`) where 3D says the left third is busy — the owner decides on the real frames (3D: left third quiet only at stairs, gallery, room, pool; bird: logo at 36–65 % x / 45–55 % y, closing words below or right).
- The open card keeps its two-column layout (words + proof) in a 400 px panel; a stacked single column reads better there — one CSS rule, after the owner has seen the ride.
- The balcony card (team roles) needs Copy's text; until then the WORKING stand-in.
- Phone: the ride uses the desktop frames with the focal-point crop until the portrait set lands (3D: Tue 08.12. ≈17:00; A3, Audit decides).

## 4. Next steps (each only on its own owner line)

| When | What | Line needed |
|---|---|---|
| Mon 07.12. 09:00 | asset pipeline (`sharp`, per frame number, idempotent — 3D's re-render of 1–41 / 142–240 after the owner's OK replaces only those), `VILLA_SOURCE.placeholder = false`, local measurement (bytes per width, contrast, scroll → frame, stills mode) | owner's order of 06.12. covers the build; no push |
| Mon 07.12. ≤ 21:00 | 60-s mp4 of the local ride for the owner | — |
| Tue 08.12. 09:00 | intermediate preview, local `http://localhost:3179/es/villa` (desktop) | — |
| Tue 08.12. ≈ 12:00 | protected preview of `villa_scroll_c` | "PUSH-VORSCHAU = JA für <commit>, nur geschützte Vorschau (villa_scroll_c)" |
| Fri 11.12. 10:00 Madrid | owner viewing, desktop the whole ride; phone scrubs only if the portrait frames are here by Wed 09.12. 12:00, else stills on the phone and the phone ride Mon 14.12. 10:00 | — |
| after the ride | water loop at the bird (3D: 72 frames / 24 fps / 3 s, seamless, ≈ 0.75 day in all) | own line |

Costs: none (no paid media or services; the Rundgang stills are already licensed).

# The villa scroll ride — the real frames (07.12.2026)

Redesign → Audit, owner. Monday step after the scaffold (`VILLA_GERUEST_1206_v1.md`, `842d193`): MONTAG-0712 = JA (owner via Audit, 87273ca0). Branch `villa_scroll_c`, local only, never part of K-22. Status: **implementiert und wartet auf unabhängige technische und finale Prüfung.** No push without the owner's own line ("PUSH-VORSCHAU = JA für <commit>, nur geschützte Vorschau (villa_scroll_c)").

## 1. Pipeline

- Source: 3D's desktop set `C:\src\nuova-3d\deliverables\villa\renders\desktop_1920x1080\frame-001…240.png` (1920 × 1080, RGBA, **16 bit per channel**, 2.3 GB). Delivery checked first: `sha256sum -c` against 3D's `SHA256SUMS_desktop_1206.txt` — **240 OK, 0 failed** (`evidence/villa_1207/sha256-check-1207.txt`, the list copied beside it).
- `scripts/villa-frames.mjs` (new; `sharp` 0.35.6 added as a dev dependency): per frame one decode, 16 → 8 bit sRGB (alpha flattened, the renders are opaque), the site's black-and-white treatment (`--colour` keeps colour), three widths 960 / 1366 / 1920 (lanczos3), WebP q78. **Per frame number and idempotent**: `--frames 1-41,142-240` rewrites exactly those files — 3D's re-render after the owner's OK replaces only its own frames, the size table merges.
- Output `public/media/villa/{960,1366,1920}/f-NNN.webp`, 720 files:

| width | files | total | mean | min–max per frame |
|---|---|---|---|---|
| 960 | 240 | 4.0 MB | 17 kB | see `villa-frames-sizes-1207.json` |
| 1366 | 240 | 6.6 MB | 28 kB | |
| 1920 | 240 | 10.6 MB | 45 kB | |

Run: 240/240 in 62.8 s, 0 errors (`villa-frames-run-1207.log`). `VILLA_SOURCE.placeholder = false` — the stage draws the frames; `true` brings the Rundgang stills back as stand-ins.

## 2. The engine, measured with the frames — one finding, fixed

`evidence/villa_1207/villa-frames-probe.mjs` (what the page requests under `/media/villa/`): 1366 × 768, 1920 × 1080, 390 × 844 at DPR 3, 1366 reduced motion; first paint, a slow ride down the whole page, the way back.

**Run 1 (the scaffold's loader, `…-lauf1-alter-lader.txt`) — finding:** the plan queued **all 240 frames at the first paint** (6.7 MB at 1366, 10.9 MB at 1920, 4.1 MB on the phone), and a frame dropped from the decode window was **requested again** when the ride came back (1 520 repeated requests at 1366, 26 MB cumulative). Not what the draft promised.

**Fix (`villa-stage.tsx`, `VILLA_BUDGET.prefetch = 48`):** two caches — the compressed files are fetched once per visit and kept (the whole set is 4–11 MB), decoded bitmaps only in the window of 32 around the current frame plus the stops' held frames; the plan is a prefetch window of 48 frames to each side, renewed at every stop and whenever a scrub has moved a third of the window; a dropped bitmap is decoded again from its blob, never fetched again.

**Run 3 (`villa-frames-probe-lokal-frames.txt`, final; run 2 had the probe end short of the page bottom — probe artefact, see §3):**

| context | width chosen | first paint | whole ride down | way back | repeated requests | failed |
|---|---|---|---|---|---|---|
| 1366 × 768 | 1366 | 63 files, 1.3 MB | 240 files, 6.7 MB cumulative | 0 | 0 | 0 |
| 1920 × 1080 | 1920 | 63 files, 2.0 MB | 240 files, 10.9 MB | 0 | 0 | 0 |
| 390 × 844, DPR 3 | 960 | 63 files, 0.8 MB | 240 files, 4.1 MB | 0 | 0 | 0 |
| 1366 reduced motion | 1366, stills | 10 files, 265 kB | 18 files, 458 kB | 0 | 0 | 0 |

First paint = the first stop's frame, the nine stops' held frames (the stills fallback) and the window around frame 8. Mode `film` with the frames, `stills` under reduced motion.

## 3. The closing picture is reached

`villa-end-probe.mjs`: at the page end (and 60 / 120 / 240 / 400 / 600 px before it) the stage stands on **bird, frame 240** at 1366, 1920 and 390 (`villa-end-probe-lokal-frames.txt`). The frame-loading probe's first two runs reported "pool, frame 204–211" at the end — the probe's own fault: it stepped to a document height read at the start, and the document grows while the ride passes the `content-visibility` sections (RV6's lesson of 04.12., now mine too). Corrected: the height is read again at the end.

## 4. Scaffold probe with the frames

`villa-scaffold-probe-lokal-frames.txt`, six contexts: unchanged against the scaffold — every section on its stop both ways, mid-move hall → stairs frame 80 / t 0.50 (stills: 68 / 0), rail hall to pool with the right card, 0 px overflow, 0 failed loads. Screenshots (ES, 1366 and 390) in `evidence/villa_1207/`.

## 5. For the owner (Tue 08.12. 09:00 local, Fri 11.12. 10:00)

- **Recording (Mon ≤ 21:00):** `villa-ride-1366-es-local.webm`, 85 s, 21.8 MB, 1366 × 768, 25 fps, ES, a ride down with a pause at every stop, the bird at the end, back up to the hall (`villa-record.mjs`). **WebM, not mp4**: the only encoder on this machine (Playwright's ffmpeg) writes VP9; Edge, Chrome and the Windows Media Player play it. An mp4 needs a free ffmpeg install (`winget install ffmpeg`) — one line from the owner, not done on my own.
- Local page: `http://localhost:3179/es/villa` on the production build of this commit (the dev server is not used for the viewing).
- Open for the viewing (unchanged from the scaffold): the rail stands in the headline column at 1366 (or takes the right side where 3D's left third is busy — `--vr-side: right`); the open card's two columns in the 400 px panel; the balcony card = WORKING stand-in until Copy's team-roles card; the phone rides the desktop frames with the focal-point crop until the portrait set lands.

## 6. Water loop at the bird (plan only — the owner's own step, a moving preview before the build)

- **Build:** a `<video muted loop playsinline preload="none">` layer over the canvas at the bird stop only — 3D's seamless loop (72 frames / 24 fps / 3 s, camera = frame 240, water the only motion; first frame identical to frame 240 so the handover is invisible), WebM VP9 + MP4 H.264 from 3D (I have no H.264 encoder), poster = frame 240. It starts when the ride stands on bird (t = 0) and stops when it leaves; the logo stays the still page element. **Phone: still frame 240, no video. Reduced motion: still.** Fallback on error: the frame.
- **Effort:** 0.5 day (4 h) — component and CSS, the probe (plays only at bird, not on the phone, not with reduced motion, one request, bytes), docs. 3D's render 1–1.5 h is 3D's.
- **Slot:** after the Friday viewing — **Mon 14.12.**, build in the morning, preview to the owner the same afternoon. Before Friday only if 3D's loop is here by Wed 09.12. 12:00 and the owner accepts that Thursday's measurement day then includes it; my recommendation is after Friday, so Friday cannot suffer.
- **Moving preview before the build:** (1) 3D's loop as a plain video file for the owner the moment it exists (nothing built); (2) then the local page `http://localhost:3179/es/villa` at the bird, and a 15-s recording of it. Costs: none.

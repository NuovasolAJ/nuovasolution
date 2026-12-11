# Redesign — weiter ab hier (11.12.2026, Friday — newest section first)

## 0.0b Fri 11.12. 20:22–20:27: the owner's phone look = NEIN (eight points) → what runs first on Monday 14.12.

The owner scrolled `http://192.168.1.101:3189/es/villa` (5353a20) on his iPhone: "an sich … sehr, sehr zufrieden mit der Website", but the ride is still "zu laggie", with eight single points (Audit 20:36 + 20:4x; his stills `…\7b137eec0ae05e74\…\images\1313–1324.png`, outside the repo). **Built tonight (clock 20:48–20:49): `c5b1b81` = point 6 + the "3" of point 4, BUILD_ID `we_gYlZIAZa7zi8w9vH95` on port 3189, LAN switch on, 200 from the LAN address.** Everything else below is Monday's order, in the order it should run (owner window 09–15; the new preview for him by ~13:00). The Wednesday 16.12. date of §0.0a is no longer error-free: the earliest public date is now Thu 17.12./Fri 18.12. (last day of the LAUNCH-VOLLMACHT), and only if Monday's preview passes on his phone.

| # | Owner's point | Suspected cause (from the code) | Fix and effort | What the owner checks on the phone afterwards |
|---|---|---|---|---|
| 6 | **FALSCH:** Growth card promised a demo ("Pide una demo de Growth", two lines, demo form) — "es gibt keine demo für growth, nur das kleinste paket" | `brief-1120.ts` plan actions + 7 lines + the demo interest in the form | **done** `c5b1b81` with Copy's wording `adb074b`: button "Solicitar contratación" → `/contact?interes=contratar&plan=growth`, lines per Copy §1.1/§1.3, `?interes=demo` → contract (growth) / other, demo option not offered, Elena's "3" gone. Open Monday with API: delete `contact.demo`/`done.demo`/`interests.demo`/`subject.demo` (the `PilotInterest` type is read by `app/api/pilot-request/route.ts`); `noPriceBody` last sentence is WORKING TEXT, flagged to Copy. Public `1251ca6` still promises the demo until a push. | Growth card: button "Solicitar contratación", line "Te enviamos el precio y el contrato por escrito."; no "demo" anywhere on /villa, /faq, /contact; the form's interest list without "Demo de Growth" |
| 1 | Ride "noch zu laggie, nicht flüssig" (acceptance = his scrolling only) | Desktop emulation is fixed (RV6: hero median 120→53 ms, no jump), so what remains is iOS-specific: a full-window canvas at DPR 3 (1170×2532 = 3 Mpx) repainted and re-uploaded to the GPU on every scroll step with an 810×1440 bitmap scaled; 32 decoded bitmaps ≈ 150 MB under iOS memory pressure; WebKit's scroll → rAF cadence | Monday: (a) phone draws from the 540 set while moving and sharpens to 810 only at a held stop; (b) canvas backing at DPR ≤ 2 (1.9 Mpx) on phones; (c) decode window 16. Half a day, measurable in emulation, the verdict is his phone. **Threshold:** if that build is still "not smooth" on his iPhone, recommend the light phone version: one still per stop with a crossfade (the engine's `VILLA_SOURCE.placeholder` crossfade path, fed with the held frames of the 810 set, phone only; 2–3 h) — both on one build behind `?ride=stills` so he compares on the same page | Scroll fast and slow through the whole ride: follows the finger, no stutter; at a held stop the picture is sharp; compare `?ride=stills` if offered |
| 2 | "viel zu lange Pausen und ungenutzte Flächen … text dann scroll scroll scroll": living room → mirror → entrance in the mirror before any text; after "Tu equipo llega preparado" much free space until the terrace | Band mode air: `[data-villa][data-air="on"][data-phone="band"] section:not(.hf):not(.closing) { margin-top: 62vh }` (globals.css ≈2512, stage 2 so the band stands whole once) + the hero's own 836 px ride (frames 1–62) + the longest move room→balcony (frames 129–161) | Phone air 62vh → 36vh (the cover value) and the hero's arrival at the hall at ~70 % of its height; keep desktop; measure the gap between two texts at 390 (≤ 1 screen). 2 h incl. probe | Between two texts never more than about one screen of picture; the first text (flow) arrives before the entrance is seen in the mirror |
| 3 | Pictures/cards appear late, card stays white until scrolled further (Elena card, 1321); black box "Cargando el vídeo" (1324) | `Rise` reveal (opacity 0 until the IntersectionObserver fires) + `content-visibility: auto` on the sections; the TurnClip loads only on `useSeen(0.3)` and shows its black loading state until the mp4 has data | Reveal earlier (`rootMargin` ≈ 25 % of the viewport, threshold 0.05) and never leave a card at opacity 0 once it has entered; clip: poster stays visible under the spinner instead of black, `preload="metadata"` one screen ahead; check the mp4 sizes on the LAN. 2–3 h | No white card and no black box when scrolling at normal speed; the video shows its poster until it plays |
| 4 | Elena card: the "3" top right unclear | `functions.tsx` `ps-meta` = rows.length | **done** (Copy §2: leave out) | No number on "Elena · miércoles" |
| 5 | Tab row "01 Plano / 02 Modelo / 03 Vacío y amueblado / 04 Entrega" squeezed on the phone, "Vacío y amueblado" cut; "Tu camino" below says the same | `stage-3d.tsx:164` `ol.m3d-steps[role=tablist]` four columns at 390 px | Phones: no tab row; the stage shows the steps on its own (auto-advance stays if it exists, else the first step) and "Tu camino" carries the list. 1–2 h incl. the panel default; NOT done tonight because the panel's default state needs reading | No four-tab row on the phone; the picture box above "Tu camino" shows one clear state |
| 7 | "a la ficha" with the left-arrow mark (1317): on the phone the direction makes no sense; badge "Estás en una visita · 11:40" scrolls along too long (1313–1316) | Connector check-mark + line + words in the hero demo (`home-demo.ts:118`, `hero-demo.tsx:232`, aria-hidden); the caption (`brief-1120.ts:38`) is not inside `.hf-content`, so the ride's fade does not touch it | Phone: vertical connector or none, words per Copy §3.1 "Se guarda en la ficha"; caption fades with the hero words (same `ride` opacity) and Copy §3.2 "Visita en curso · 11:40". 1 h | Badge disappears as soon as the camera moves; the connector reads as "saved on the record", points nowhere |
| 8 | "Tomar DEMO" on Laura Serrano's card does not react on the iPhone (owner confirmed) | Not found tonight: in Chromium 390 the team surface (`TeamSurface`, `[data-ps-take]`) is not in the DOM after a plain scroll — it renders only once its function is selected, so the tap test needs that path. Suspects: the surface switch re-renders while the `m.li` stagger runs; the sticky bottom bar; the card container's own tap handler on iOS | Monday first: reproduce on the open surface at 390 (`scratchpad\pw\tomar-tap-1211.mjs`, extend with the selection step), then fix; Copy's wording in 60072c3 §4 if it stays a button. 1–2 h | Tap "Tomar": the small Daily view opens |
| 3D | black ceiling rectangle, wood rectangle in the mirror | 3D's points 4/5, new renders | nothing on the page | — |
| names | Rafael D., Antonio D., Alejandro J., María G., Carina D. instead of Marta, Elena, Mila, Laura Serrano | Copy `60072c3` (`COPY_TO_AUDIT_REDESIGN_1112_BEISPIELNAMEN_TOMAR_v1.md`): mapping A or C = the owner's line; 10 sentences change gender (§3) | after the owner's line, with Copy's sentences; also check burned-in names in `public/media/{daily,day}` and the hero media | — |

**Owner's order 21:0x via Audit: "morgen Vollgas" — Saturday 12.12. is the phone round, the owner checks on the device; PC from 08:20; one bundled result per preview, no papers; no push, public stays `1251ca6`.** Quota: week at 49 % on day 2 of 7 — short messages, no re-measuring what the owner will see himself.

- **Preview 1 by Sat 10:00 on 3189:** 8 (Tomar tappable) → 5 (tab row gone on phones) → 2 (air shortened) → 7 (badge only at the start, connector mark per Copy §3.1/§3.2) → 4/6 already in (`c5b1b81`) → `NUOVA_LAN_PREVIEW=1 npm run build` → build id to Audit (clock-read times only).
- **Preview 2 by Sat 15:00:** names mapping C (Copy's file at **`af588c4` or newer**, `COPY_TO_AUDIT_REDESIGN_1112_BEISPIELNAMEN_TOMAR_v1.md`: Marta → Antonio D., Elena Ruiz → Rafael D., Laura Serrano → Carina D., Mila → **Maria** G. without accent, Marta G. → Alejandro J.; 10 gendered sentences in §3 verbatim; Copy runs the file's two grep checks after the build; check `public/media/{daily,day}` and the hero media for burned-in names) + the best jank attempt (row 1 a/b/c) + 3 (reveal/clip) + **the light phone version behind `?ride=stills` on the same build** (Audit: if time remains after preview 1, so the owner compares both on the iPhone at 15:00 and decides).
- **Every preview: commit + BUILD_ID to Audit AND RV6** (RV6 checks each preview before the owner's phone look). Times only from the clock.
- **What the light version needs (for Audit tonight):** nothing new from 3D — it uses the held frame of each stop from the existing 810 portrait set (9 stills, ≈45 kB each) and the engine's crossfade path (`VILLA_SOURCE.placeholder` logic in `villa-stage.tsx`, `cover(a); cover(b, easeOut(t))`), switched on for phones only by one constant plus a `?ride=stills` query for the A/B on one build; no CSS/structure change, the band and B-5 clip stay; 2–3 h. The owner's line afterwards decides whether the phone keeps the full ride or the stills.
- Also in preview 1 (Audit released it for the preview branch, Copy af588c4): `faqPublicAnswer` es.ts:397 + EN → "No hace falta una llamada comercial: escríbenos y te decimos el precio para tu agencia." / "No sales call is needed: write to us and we tell you the price for your agency." (Audit names the place in the push line). Saturday with API between the owner's windows (Audit: not Monday), if API has time: delete the four demo form lines (the `PilotInterest` type is read by `app/api/pilot-request/route.ts` `INTERESTS`), `moduleFilmFallback`, `contact.lead/demoH2/demoBody/demoCta`, the packages FAQ "La demo es opcional", and "en español o en inglés" (Copy's grep check counts the four form lines as no finding until then). `noPriceBody`'s last sentence is final per Copy (drop the WORKING TEXT comment).
- Then: PUSH-VORSCHAU line re-formulated for the accepted preview commit (Audit's point 4); the public page also carries the Growth demo, so the public push line is the owner's.
- Each step its own commit (pathspec); 3189 stopped Fri 21:45 (Audit), restart Sat 08:20 with `cd scratchpad\wt-villa-texte && npx next start -p 3189` (the `.next` build `we_gYlZIAZa7zi8w9vH95` is in place, built with the switch) until the first Saturday build replaces it.

## 0.0a Fri 11.12. evening: the road to "ready for publication" (Audit's order 18:26; owner's phone look moved to the evening)

Status of everything built: **implemented, waiting for the independent technical and final check.** Public stays `1251ca6`, no push, public CSP unchanged. Earliest error-free public date named to Audit at 14:38: **Wed 16.12.**, realistic Thu 17.12., Fri 18.12. last day under the LAUNCH-VOLLMACHT.

| # | What is missing before Wed 16.12. | Who | When |
|---|---|---|---|
| 1 | Owner's phone look at `http://192.168.1.101:3189/es/villa` (ride smooth, end = closing card over the bird picture per B-5, page +231 px from the clip and the slider) | owner via Audit | Fri 11.12. evening (moved from 16:15) |
| 2 | 3D's re-rendered phone blocks 97–141, 33–96, 1–32 into `mobile_1080x1920/_q5_neu/` with `SHA256SUMS_mobile_q5.txt`; folder exists, empty at 18:28; swap = checksum check, then `node scripts/villa-frames.mjs --src <dir> --out public/media/villa-m --widths 540,810,1080 --frames a-b`, one commit per block, no rebuild of 3189 while the owner looks | 3D renders, Redesign swaps | blocks as 3D delivers (Fri evening / Sun / Mon); the swap is a separate push if it lands after the Monday line |
| 3 | Owner line on the ride's place: the home `app/[locale]/page.tsx` does NOT carry the stage, `/villa` is a noindex route; public = move the stage to the home (planned since 06.12., one build step) or release `/villa` as its own page | owner via Audit; Redesign builds | line Mon 14.12. 09–15; build the same day |
| 4 | Tonight's text decisions: the login sentence "El informe real de tu agencia está en tu acceso" (example-report.ts:29/73, home-story.ts:421; not live before 21.12. per Daily) out; the assistant's night sentence; Copy delivers, Redesign builds one commit | owner via Audit → Copy → Redesign | decision Fri evening; commit Mon morning |
| 5 | `PREVIEW_LINES` → `false` in `lib/claims.ts:92` for the public build ("En preparación" lines drop, cards stay; the owner's rule of 08.12.); source carries no "Próximamente" and no ⟦…⟧ on legal pages (checked 11.12.) | Redesign | in the same Monday commit as 4, before the push |
| 6 | The three counsel sentences, if the owner wants to publish without counsel's answer: Q-T3 (`faq.ts`) deletable; step 3 needs a THIRD Copy sentence (the old one was the login promise); the KI-Hinweis is not in the website source | owner via Audit; Copy; Redesign | with 4 |
| 7 | `PUSH-VORSCHAU` line from the owner for the named commit → fast-forward push of `villa_texte_1012` (44+ commits over `1251ca6`, base `1251ca6`) → `/api/build` polled until it returns the commit → commit + `dpl_…` in one line to RV6, Copy, Audit | owner; Redesign | Mon 14.12. 09–15 |
| 8 | RV6 measures exactly once on the deployment id: phone/desktop, normal/throttled, (a)–(d), B-1 on the new state, K-17/K-18 on the home with the frames (phone JS 45 kB; frames via the worker after hydration; 10.6 MB per phone visit of the full set, the owner must know the data load); public CSP unchanged proven on the headers | RV6 | Mon afternoon / Tue 15.12. |
| 9 | Owner's design acceptance on the deployment (not on 3189) | owner via Audit | Tue 15.12. / Wed 16.12. 09–15 |
| 10 | Publication line (V-1 "nothing false, no hole" = Audit's register) → production push by the lane in charge; Redesign pushes nothing public without the line | owner; Audit; Hosting | Wed 16.12. at the earliest |

Not conditions, for the record: RV6's B-1 (logo under `.closing` at frame 240) = the owner's decision; the bird end (ivory clip from y 25 189) = B-5 design, no change proposed (`a18353e`); Copy's sticky-bar hint unmeasured; port 3190 (ef8367c) can go when RV6 says so.

## 0.0 Fri 11.12. morning: the owner's "total laggy" on the iPhone → `a5e2f10`

- The owner scrolled the ride on his iPhone (Chrome on iOS) Thu 21:35–21:41 over the LAN: "total laggy", stutters, blank beige area twice, shade over nothing before the first frame. His stills stay outside the repo (`…\7b137eec0ae05e74\…\images\1296–1304.png`).
- Cause measured (Chrome trace per candidate, `evidence/villa_fluss_1211/villa-trace-1211.mjs`): `--villa-ride` set on `<html>` at every hero step re-resolved the whole document's style (93 ms per step at 4× CPU; 40 ms with the variable on `.villa`/`.hf`; 31 ms without it). Decoding on the page thread (106 ms per 810×1440 frame at 4×) → `villa-worker.ts`. Stop changes drew the stop's still for 2–3 steps (15 jumps) → the last drawn picture is held. Every paint draws + 1 s keep-alive; frame 1 as `.villa` CSS ground.
- **Instrument lesson:** the probe's own in-page hooks (rAF/drawImage/longtask wrappers) inflated the step times (82 vs 9 steps over 50 ms). The comparison that counts is `NOPATCH=1`, interleaved, two runs each, 4× CPU: p99 86 → 52 ms, steps over 50 ms 44/41 → 11/13 of 1075, hero median 78 → 35 ms. Medians at rest unchanged (20.5 ms). Files `…\fluss-1211\{5d35c74-vorher,a5e2f10-nachher}-nopatch-cpu4-lauf{1,2}-ergebnis.json`.
- The blank canvas on the iPhone is NOT reproduced in Chromium (supported reading: iOS drops the canvas content, the old code did not redraw). Acceptance = the owner's own scrolling, 13:00 if RV6 confirms with his own probe on his own build of `a5e2f10`.
- Port 3189 serves build `5YyZz0zQXFFri5u2IzvwD` = code of `a5e2f10`; LAN address today `http://192.168.1.101:3189/es/villa` (DHCP changed overnight; re-read before telling the owner). Do not rebuild 3189 before RV6 and the owner have checked it.
- **13:50 `ef8367c`** (+ evidence `2c75b37`): "Tu camino" step 3 = the turning clip behind its poster, loaded only when the bubble is seen (`PathClip`, `data-model3d-path-clip`), step 4 = `CompareSlider` (`.tc-pair`); Copy's five lines 4340fba2 (step-3/4 texts, `pathLines[3]`, `furnishedAlt` "a escala real", Q-T3 "¿Qué pasa después de los 14 días?" in `faq.ts` and the packages questions in `es.ts`/`en.ts`); hero fade set directly on `.hf-content`/`.hf-edge` (no variable in the hero subtree): hero median 35 → 28 ms at 4×, UpdateLayoutTree 374 → 93 ms. What remains per hero step (~31 ms at 4×) is the canvas commit, intrinsic. Stills for Copy: `Desktop\villa-karte-abc-1207\camino-1211\`. Served on port 3190 (`wt-villa-3185`, detached at ef8367c) while 3189 keeps a5e2f10 until RV6 has measured; then rebuild 3189 on ef8367c with `NUOVA_LAN_PREVIEW=1` and give Audit a fresh LAN address ~16:05 (owner earliest 16:15, only with RV6's independent number). RV6 measures ef8367c on his own build (port 3196) against 5d35c74 (3194), interleaved, then (a)/(b)/(c), (d) maybe later.
- 3D re-renders the mobile set from 15:50 into `_q5_neu/`, swapped in per block (97–141 ≈17:50, 33–96 ≈20:30, 1–32 maybe Sun/Mon) with `SHA256SUMS_mobile_q5.txt`; until then `SHA256SUMS_mobile_hk.txt` holds.
- **14:19 port 3189 rebuilt on `5353a20`** (= ef8367c + Copy's finding: `/packages` picks its questions by position, `packages/page.tsx:85-87`, so the 14-day question moved to the END of the packages `faq` arrays in `es.ts`/`en.ts`; `trial = false` at line 31 hides positions 0 and 3, the 14-day question therefore shows only on `/faq`). BUILD_ID `N4odt8lnAXT0zNVi-mXvn`, built 14:18:38–14:19:02 with `NUOVA_LAN_PREVIEW=1`, server ready 14:19:20, LAN `http://192.168.1.101:3189/es/villa` (200, CSP without the upgrade directive). `/packages` read on it (`evidence/camino_1211/packages-stills-1211.mjs`, `2b48419`): two cards, pay-online answer under the pay question, public sales-call answer under the talk question, ES/EN × 1366/390 identical; pictures `Desktop\villa-karte-abc-1207\camino-1211\5353a20-packages-*.png`. The rebuild (24 s, cache) and the 1-minute probe ran 14:18–14:20 while RV6 was restarting his interleaved runs (he had found two instrument faults: page-level `Network` does not see worker requests; `proc.kill()` left 225 Edge processes as foreign load) — reported to him with the exact times, his call whether round three is discarded. **No build, probe or browser from this lane until RV6 says free.** Port 3190 still serves ef8367c (`wt-villa-3185`), can be stopped once RV6 no longer needs a second build.

---

# Redesign — weiter ab hier (10.12.2026, Thursday evening)

Written at Audit's request (Thu 10.12. 20:10, quota back): the state after the evening's build, what is open, and what runs first on Friday. Status of everything built: **implemented, waiting for the independent technical and final check.** Nothing pushed, nothing public; public stays 1251ca6.

## 0.1 Where things stand (Thu 10.12., ~22:00)

| Item | State | Commit / place |
|---|---|---|
| Branch **`villa_texte_1012`** = texte_0812 (3155f09) + villa_farbe_tuer (b739da9) merged | built, measured, committed, **not pushed** | worktree `scratchpad\wt-villa-texte`, served on **`http://localhost:3189`**, LAN **`http://192.168.1.103:3189/es/villa`** (Wi-Fi, inbound rule for node allowed, listens on all addresses; the DHCP address can change) |
| Merge | one conflict (agency-tasks.tsx: `prep` line kept, `noFocus` of the old rail gone); `model3d.benefit` and `model3d.madeBy` both stay | `65c1b7e` |
| 3D's re-render 142–219 (acceptance green 20:04, 5f711f0) | exactly 78 files differ fein→bg, sha256 -c OK, pipeline 78/78 | `30f0ff9`, sizes `evidence/villa_nachrender_1210/` |
| Owner's variant B for "Cuando un cliente vuelve" (33f0ffa8, Copy's text) | on texte_0812, merged in; Copy accepted (dd40cb7) | `4c221ff` → merge `8ea3307` |
| 3D's portrait set for the phone (mobile_1080x1920, 240 frames, same stop table) | pipeline with `--widths 540,810,1080` → `public/media/villa-m/`; `VILLA_PHONE_SET` "portrait" (one line back to "landscape"); band = full width, 70 % of the portrait height around `VILLA_PORTRAIT_FY` 50 | `174579b` (amended before it was named: the first run was squashed to 16:9 by the pipeline's fixed height — fixed, width-only resize) |
| Owner 4c0c7daf: phone = band (default), final picture **without veil** | `.villa[data-villa-stop="bird"] .villa-veil { background: none }` | `7bd7751` |
| Footer under the fixed ride canvas (page end of /villa showed only ground — pre-existing on 1bcb713) | `footer[data-canvas="deep"] { position: relative; z-index: 1 }` | `ce64301` |
| Evidence (probe scripts, measurement txt/json, size tables) | committed | `b2dbac0` |
| Copy's cosmetic note: EN prep line "in." alone on the last line | `text-wrap: pretty` on `.at-prep`; measured: every prep line ends with ≥ 2 words at 1366/390 ES/EN | **`bdaffde`** (BUILD_ID zLVFDnUwaTBlVTheYrj3f, replaced the same evening, see next row) |
| **21:23 the owner's iPhone got bare HTML** over http on the LAN address: the CSP's `upgrade-insecure-requests` lifted CSS/JS/frames to https where nothing answers (localhost is exempt, so the desk never showed it; Audit's reading) | `NUOVA_LAN_PREVIEW=1` at build time leaves out the directive and HSTS, stub builds only, Vercel never sets it, public CSP unchanged; proven from `192.168.1.103` (not localhost), Chromium 390: 0 https requests, CSS applied, hydrated, 120 portrait frames after the first scroll | **`e64a720`** = the state served on 3189 (**BUILD_ID 75WCdaCzKpnmFsmbVGge1**, built with the switch); `evidence/villa_handy_1210/lan-preview-*` |

## 0.2 Measured locally (ce64301 on 3189; `docs/website_redesign/evidence/villa_handy_1210/handy-hochformat-ce64301-messung.txt`)

8 cells (360/390/412/430 × ES/EN), **0 findings**: at every held stop the band is full width with its top at the header; only `/media/villa-m/` frames are requested on the phone (240 per visit), 0 portrait requests at 1366; the door is passed inside the hero's ride (frames 22–41 drawn, never held — by design since 07.12.); veil = gradient on the way, none at the bird's-eye stop; calm moment at the bird's-eye hold exists at every width (FAQ gone under the header, closing top ≥ band bottom + 16, frame 240); the page end shows the footer on the phone and at 1366/1440. Desktop re-render stills: frames 150/156/168/188/210/217/240 reached.

Owner's stills: `C:\Users\Usuario\Desktop\villa-karte-abc-1207\handy-hochformat-1210\` (per stop at 390 ES: `ce64301-NN-<stop>-es-390.png`, calm moment `ce64301-09b-ruhe-logo-<locale>-<w>.png`, page end, bird per width) and `…\nachrender-1210\7bd7751-fNNN-<stop>-es-1366.png`.

## 0.3 Open

- Owner's phone preview: Fri 11.12. from 09:00, `http://192.168.1.103:3189/es/villa` in the office Wi-Fi (same network as the PC). Start the server first thing (see 0.4). If the address changed: `Get-NetIPAddress -AddressFamily IPv4`.
- RV6: clause (a) 1366 ES unmeasured, A-4 two readings, B-5 on 1bcb713, then (c), (d) — his own builds; the new base for the next measurement is `villa_texte_1012` (tell him the commit and that 3185/3188 are not needed).
- Copy's hint: the fixed "Prueba Essential gratis" bar over a day-card title at 390 — not measured.
- Not released: alt text of the furnished 3D picture, §8a (the owner decides Friday).
- 3D: `_alt_1208` and `_bad_1209_2108` untouched; a portrait focal point per stop (`VILLA_PORTRAIT_FY` is one value for all) only if the owner asks from the pictures.

## 0.4 What runs first on Friday (Thu 10.12. from 20:00 = tonight, done; Fri 09:00 = next)

1. `cd scratchpad\wt-villa-texte` → `git log --oneline -1` (must be `e64a720` or the handover commit on top of it, branch `villa_texte_1012`; the `.next` build 75WCdaCzKpnmFsmbVGge1 is in place, built WITH the switch, no rebuild) → `npx next start -p 3189` → `curl -D - http://192.168.1.103:3189/es/villa` = 200 and the CSP line without `upgrade-insecure-requests` → tell Audit "läuft, Commit <hash>, Port 3189, Adresse …". **If a rebuild is ever needed for the phone preview: `NUOVA_LAN_PREVIEW=1 npm run build`** (without it the phone gets bare HTML again). The owner's phone may have to close the tab and type the address again (cache).
2. No push, no publication without the owner's own line.

---

# Redesign — weiter ab hier (08.12.2026, evening)

Written at Audit's request (quota at 94 %): the state of the villa ride after stage 1 of the owner's order, where the pictures are, what is still open, and what tomorrow starts with. Status of everything built: **implemented, waiting for the independent technical and final check.** Nothing pushed, nothing public.

## 1. Where things stand

| Item | State | Commit / place |
|---|---|---|
| Villa ride, stage 1 (owner's order d9e527f1 §1, §5, §6) | built and measured locally, committed | branch `villa_farbe_tuer`, commit **21a1ba0** (on 8ae4a6c), worktree `scratchpad\wt-villa-card`, served on `http://localhost:3184` |
| F94 bundle (Daily's patch + report open-state + demo wording) | built, measured locally (10/10, regression 36/36), committed, **not pushed** | branch `f94_bundle`, commit **ce57e93** (on 1251ca6), worktree `scratchpad\wt-f94b`, served on `http://localhost:3186` (RV6's pre-check ran there) |
| Audit's release F94-VORSCHAU-0812 (n8n repo c2ae9142) for `f94_bundle` = ce57e93, preview only | received 08.12. evening, **push not done yet** (Audit: only if it goes in one step; otherwise tomorrow first) | see §5 |

## 2. The owner's pictures (clean stills, no bars)

Folder `C:\Users\Usuario\Desktop\villa-karte-abc-1207\stufe1-0812\`

- `vorher\vorher-01…10-{desktop-1366,handy-390}.png` + `vorher-messung.txt` — before (8ae4a6c, rail mode "none")
- `nachher\nachher-01…10-{desktop-1366,handy-390}.png` + `nachher-messung.txt` — after (21a1ba0)
- `nachher\nachher-09b-ruhe-logo-handy-390.png` — the calm moment on the phone (FAQ gone, 4:5 band alone under the header, logo centred, block below)
- `nachher\nachher-3d-satz-{desktop-1366,handy-390}-{es,en}.png` — the 3D sentence above "Pregúntanos por el 3D"
- `variante-d-0812\` — the A+B / D / none comparison of the afternoon (videos + stills), already answered by the owner

Scenes 01–10: 01 front, 02 door, 03 hall, 04 stairs, 05 gallery + room, 06 balcony, 07 pool, 08 plans table over the pool, 09 bird's-eye with logo, 10 closing with CTA.

## 3. What was built (stage 1)

- **§1 no card at all**: `tour-rail.tsx`, `villa-chip.tsx` deleted, `.vr*`/`.vch*` CSS deleted, `card` out of the stops, `VILLA_RAIL`/`VILLA_CHIP_WORDS` out, hero `slot` and task-card `noFocus`/`plain` out. No replacement card.
- **Confirmation G**: the four themes keep their normal page sections (same source `agencyTasks`); no link and no jump target is lost; exactly two strings leave the page: "Ver más"/"See more" and "Ver menos"/"See less". Served HTML of `/es/villa` contains no "Ver más", "Ver menos", rail or chip string (checked with grep on the local build). Stop positions move because the chip anchors are gone (elements without a box are skipped in `measure()`) — intended.
- **§5 closing, phone**: picture drawn as a 4:5 band under the header (`data-villa-draw="band"`), 70vh `.closing-view` spacer for the calm moment, text + CTA block BELOW the band in the page flow (paper, no glass, nothing over the logo), fixed phone button hidden at the closing.
- **§5 closing, desktop**: light glass block right, 350 px wide (was 380), so the logo has room.
- **§6 the 3D sentence**: Copy a9588f0 §9, both sentences (the owner's word), one quiet line directly above the button, phone and desktop: `lib/content/home-1103.ts` `model3d.madeBy`, `components/home/stage-3d.tsx` `[data-model3d-made]`, `.m3d-made` (15 px, muted, max 60ch).

## 4. Measured locally (21a1ba0 on 3184; probe outputs in `docs/website_redesign/evidence/villa_stufe1_1208/`)

| Check | Before (8ae4a6c) | After (21a1ba0) |
|---|---|---|
| desktop 1366: logo x-range / glass block left | 492–888 / 903 | 492–888 / **933** |
| desktop 1366: logo covered by block / header | 0 % / 0 % | 0 % / 0 % |
| phone 390: draw mode | cover | **band** (`-239,60,868,488`) |
| phone 390: logo inside viewport / cut left+right | no / 45 px | **yes / 0 px** |
| phone 390: logo covered by block | 9.6 % | **0 %** |
| phone 390: fixed button at the closing | hidden | hidden |
| phone 390: calm moment | — | FAQ bottom at 60 (header edge), band 60–548, block top at 691 |
| 3D sentence ES/EN | — | directly above the button; 2 lines at 1366, 4/3 lines at 390; 15 px `rgb(95,95,102)` |

Probes: `villa-stills.mjs` (ten scenes + closing geometry), `villa-satz-stills.mjs` (sentence + calm moment). Lesson again: re-find a position right before the picture — the first calm-moment run jumped from the 3D section and landed 487 px too far because the page heights had not settled.

## 5. Tomorrow, in this order

1. **F94 preview push** under Audit's release F94-VORSCHAU-0812 (c2ae9142): re-read the n8n HEAD governance file; confirm that a branch push creates only a protected preview and does not touch the public site (check the Vercel project's production branch with `npx vercel project inspect nuovasolution-design-preview --scope team_xTIb9VCvR1QRDfJCFZnyzjVI` — if that is not certain: do not push, report); `npx vercel ls …`; fetch; push `f94_bundle` (ce57e93) only, no merge to main, public stays 1251ca6; poll `/api/build` until it reports ce57e93; name commit + `dpl_…` to RV6 (`nuovasolution-71`) and Audit (`nuovasolution-n8n-system-3b`). Then RV6's small request: a stub variant that reaches `data-report-open-state="empty"` (measured, zero open tasks) — as a follow-up commit on `f94_bundle` AFTER the push, because the release names ce57e93 exactly; Audit decides whether it gets its own release.
2. **Answer to RV6** (was due tonight, goes with the file): scene mapping as in §2 above is correct (#5 = gallery and room, #6 = the balcony stop itself, #8 = plans over the pool, #9 = bird, #10 = `.closing`); air values: sections 42vh desktop / 36vh phone, closing 56vh desktop, phone closing margin 0 + `.closing-view` 70vh; no information moved out of the card (same source); exactly two strings disappear; stop shifts intended; the fault state for the register switch comes only with the paused switch build (separate local build/port).
3. **Note for Audit (mixed-key card)**: a card stays visible if the filter in `agency-tasks.tsx:84` checks only the card's carrying key, and the unproven sub-claim is a per-line variant chosen by `live(key)` in `lib/content/agency-tasks.ts` (line text with a `when` key and an `alt` text). Register switch stays PAUSED until the owner decides per surface (Copy's table Wed 12:00).
4. **Villa, still open from the order**: §2 desktop spacing where content covers the villa (no blanket shrinking); §3 stage 2 phone composition with the existing frames (2–3 clean phone stills), 3D test frames only with the owner's line after the desktop run; §10 videos A/B (desktop + phone) of the whole ride; hero sub-line only once Copy has replaced it in its file (no language restriction).
5. Then "Tu correo" on `signup_path` (Copy's texts, only the replacement sentence visible while no way is live, BFF route to tenant-api `mailbox.detect` on staging, no push); plans-table switch + "En preparación" only after the owner's per-surface decision; Horario surface after API's step details.

## 5a. Restart in the evening (the owner lifted the pause) — what happened after §5 was written

| Item | State | Commit / place |
|---|---|---|
| F94 preview push (release F94-VORSCHAU-0812, c2ae9142) | done: `ce57e93` → `dpl_44CJ3EUEN6DbA39MoK2U4Xr4cmLN`, preview only, public alias still 1251ca6; **RV6 verdict without finding** (`112ee6c`) | branch `f94_bundle` on the remote |
| RV6's fixture for the "measured, nothing open" state | built: `?stub=growth-clear` (`-clear` on every plan word); **pushed 20:4x under F94-VORSCHAU-0812-B (144a925a)**: `281e1ea` → `dpl_GamQFTyRgvTjUGXEWLVX6gxe7U1m`, public alias re-read = 1251ca6; RV6 judges there | `281e1ea` on `f94_bundle` (remote), local on 3186 |
| Owner's decision 21:37 (99b15048): "Tabelle = JA", "Sätze = A" | Wed: Copy's list is in `docs/website_redesign/mail/COPY_TO_REDESIGN_0812_BAULISTE_v1.md` (Copy `51e32c1` on `villa_scroll_c`, sections A–F: hero line, four task cards with "preview only" lines, the example day with six cards 08:30/11:21/11:42/12:30/17:00/18:30 and four new rendered views, FAQ, home sentences, other pages, platform map; notes in §G); build it as ONE own commit, local/preview only (version A = the restriction without naming a language; also L1, L3, L4, L5, L16 and table rows 1 and 11); the end-of-trial sentence, the phone view and the publication stay with the owner | not started |
| 3D's fine-render frames 1–41, 142–240 (SHA 140/140, 3D acceptance 6258d07) | in the ride; stills before/after in `Desktop\villa-karte-abc-1207\3d-fein-0812\` | `7ab1fcc` on `villa_farbe_tuer`; served for RV6 on **3185** (own worktree `wt-villa-7ab1fcc`) |
| RV6 §4 scene mapping, air values, frame numbers per stop | confirmed line by line; corrections: pool→bird passes 189–219, room→balcony 129–161; re-render range 142–219 (3D 2c75b68) | messages of 08.12. evening |
| Stage 2 phone (owner §3): `VILLA_PHONE` "band" | built: 4:5 band at every stop, focal-x crop, arrival line = band bottom, 62vh air on phones in band mode; measured 5 of 6 stops band free (0–13 px of 488) | `16343b4`, `020a1a1`, `9bb77b8`, evidence `06d1e62`; pictures `stufe2-0812\{handy-cover,handy-band}\` |

Tomorrow: the owner's word on stage 2 from the pictures (cover vs band; 3D's portrait camera stays the preferred way), Audit's release for `281e1ea` if F94 is to close with the fixture, the per-surface register decision, Copy's hero sub-line. 3D's re-render 142–219 only with the owner's line (Wed at the earliest); then the pipeline over exactly those numbers.

## 6. Housekeeping

- Local servers: 3184 = villa worktree (21a1ba0), 3186 = f94 worktree (ce57e93). Own node processes; stop by PID only.
- Shared working tree stays on `villa_scroll_c` — never switch it; all my work lives in the scratch worktrees named above.
- Session names of 08.12.: Audit `nuovasolution-n8n-system-3b`, RV6 `nuovasolution-71`, Copy `nuovasolution-0e`, 3D `nuova-3d-10` (names change at every restart — ask).
- 3D's desktop re-render (140 frames) arrives Wed at the earliest; `scripts/villa-frames.mjs --frames <dir>` replaces only delivered numbers.

# Redesign — continue from here (Sat 12.12.2026, written before Audit's pause until 13:00)

Branch `villa_texte_1012`, worktree `…\scratchpad\wt-villa-texte` (session scratchpad), port 3189, LAN `http://192.168.1.101:3189/es/villa`,
`NUOVA_LAN_PREVIEW=1` at every build. Public stays `1251ca6`. No push without the owner's own line. Times only from the clock.

## The day so far (all local, every build named)

| Preview | Commit | BUILD_ID | What | Owner (iPhone 11, via Audit) |
|---|---|---|---|---|
| 1 | `b39bbf1` | `fS9wmFJonvpaZq-bSQ7gq` | air 36vh, VILLA_SPREAD "phone" (still stretches 4500 → 400 px), hero mark fades, tab row hidden, "Visita en curso · 11:40", FAQ rewording | "wirklich top"; jank, names, white field remain |
| 2 | `77f6edc` (+ `c8c67c5` day pictures) | `RWUOjWw_2q1gKqGoXDn_L` | all names from the owner's five (Copy §6), draw-skip + 540 moving / 810 at rest, decode window 16, `?ride=stills`, white field = villa air + tour padding on the nested `section.cmpb`, Tomar = Copy's fallback label on phones (cause not found), Growth demo deletion list | A "besser als gestern, viel besser", white field gone; B (`?ride=stills`) "läuft flüssig" |
| 3 | this commit | `KjbHXu_qG8qP1-pR65k1J` | `?ride=probe` readout, `?ride=dpr1`, `?ride=half` (comma list), Copy §6.5 names in "Respondidas hoy", two typos | not yet seen — Audit resumes 13:00 |

Evidence per build in `docs/website_redesign/evidence/villa_fluss_1212/` (file names carry the BUILD_ID; scripts beside them, run from `scratchpad\pw\`).

## Next step (13:00, Audit's order of 09:2x)

1. ONE bundled message to Audit and RV6 with commit + `KjbHXu_qG8qP1-pR65k1J` + the switch addresses:
   `…/es/villa?ride=probe` (readout), `…?ride=probe,dpr1`, `…?ride=probe,half`, `…?ride=probe,dpr1,half`, `…?ride=stills` (B).
   The owner scrolls once per address and sends a screenshot of the readout; the numbers decide, not my reading.
   Include: "nicht bei mir" to Audit's question about the "with and without NuovaSolution" comparison chat (no owner message reached this session today).
2. Copy checks only the §6.5 places on `KjbHXu_qG8qP1-pR65k1J` (message sent at the pause).
3. If dpr1 or half is the winner on the device: make it the default on phones (not query-gated) and drop the others; if neither: the remaining
   candidates are the texture upload per frame change (draw the move at 540 only, never sharpen while the ride is inside the hero) and iOS
   memory pressure (decode window 8, close bitmaps eagerly). B stays diagnosis, the ride stays the owner's wish.
4. Open, not mine: `public/media/daily/*` (Daily's recordings still show Laura/Marta; cues already say Carina), 3D blocks (3D silent today),
   the wood-coloured rectangle behind the lamps (3D, relief_slab).
5. Public push line (for Audit, when the owner asks): `c5b1b81` + `77f6edc` + `c8c67c5` + preview 3; RV6 once on the dpl and the owner's
   phone acceptance first; the Daily media's old names are the known hole.

Status of everything above: implementiert und wartet auf unabhängige technische und finale Prüfung.

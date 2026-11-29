---
name: nuovasolution-website
description: The NuovaSolution website's own rules for the Redesign lane (website code incl. BFF routes) — design tokens and type scale from app/globals.css, the owner's taste rules, the status wording, the closing rule of 27.11., commit/push/measurement protocol, and who the lanes are. Load before touching anything under app/, components/, lib/ or docs/website_redesign/, and before any report to the owner.
---

# NuovaSolution website — the lane's own rules

Ordered by the owner on 29.11.2026 ("EIGENER-SKILL = JA"). This is a Markdown skill: it is read, it never ships into the page. The authority order is: the owner's own line in chat → this skill → `CLAUDE.md` → the reports under `docs/website_redesign/`. Where this skill and the live code disagree, the code is measured and this skill is corrected, not the other way round. Facts here were read from `app/globals.css` on 29.11.2026; verify a token before relying on it.

## 1. Who is who

| Lane | Owns | Session (29.11., after the restart; names change on every restart — ask, never assume) |
|---|---|---|
| Redesign | website code, server-side BFF routes, builds, pushes to the protected preview | nuovasolution-b2 |
| Copy | wording and offer logic; delivers text deltas; texts are WORKING until Copy proves them | nuovasolution-31 |
| RV6 (Reviewer) | measures independently on the delivered deployment id, never the local build | nuovasolution-17 |
| Audit | consolidates and documents per promise; register of claims | nuovasolution-n8n-system-3f |
| API | contracts, fixtures, register checks | — |
| Hosting | n8n / assistant (never through n8n MCP tools from this lane) | — |
| 3D | 3D media (villa frames, camera test) | nuova-3d-* |

Replies to the owner in German. Documents returned in English. Owner tests only Mon–Fri 09–15 Madrid.

## 2. Status wording — never "done"

The only status for built work: **"implementiert und wartet auf unabhängige technische und finale Prüfung."** Never "done", "fertig", "production ready", never a "10/10" self-certification. Closed is only what is proven on a named version (commit + `dpl_…`). Report simulation and the owner's view separately. The design verdict stays with the owner. Do not repeat what is already closed.

## 3. The owner's taste rules (design)

- **No brown anywhere** (16.11.): the attention tone is neutral `--signal-attention: #5b5b61`; the gold `--brand-soft: #c9a86a` is the one warm accent and is used sparingly.
- **One accent.** The palette is black and white with greys; one accent colour per surface, never two competing ones.
- **No arrows** as decoration or as "next" hints in copy or UI; no "→" in texts.
- **No accordion** for content that carries the offer or the proof; the areas (Atiende / Organiza / Crece) open as stacked cards with the detail rendered once (same markup for JS and `<noscript>`).
- **No zigzag** layouts (image left / text right alternating). Content runs in one column rhythm inside `.container-default`.
- **Stacked cards** are the pattern for the day strip and the agency tasks; a card's action is a real `<a href>` that leads directly to the promised example (`#demo` with `data-demo-open`, `#functions` with `data-chapter-jump`).
- **Growth as a value**: "Crece / Grow" is a first-class area, not an upsell footnote; the report sheet tells the week twice (before/after) as proof, never as a percentage that was not measured.
- Hero text and the black/white treatment stay (owner, 27.11.). Preview = NuovaSolution at 100 %.
- No invented numbers, no availability promises, no contact-time promises, no "Próximamente" anywhere in source (delete, do not hide; no gate as a launch mechanism). No paid media or services without provider, total price, variants and usage rights — the owner buys.

## 4. Colour tokens (`app/globals.css` `:root`, read 29.11.2026)

| Group | Tokens |
|---|---|
| Ink scale | `--ink-1000 #080808`, `-950 #0e0e0f`, `-900 #18181a`, `-850 #222224`, `-800 #2e2e31`, `-700 #45454a`, `-600 #5b5b61`, `-500 #75757c`, `-450 #88888f`, `-400 #9b9ba2`, `-350 #b1b1b7`, `-300 #c7c7cc`, `-200 #dedee2`, `-100 #ebebee`, `-50 #f4f4f6` |
| Grounds | `--ivory #f8f8f9`, `--paper #ffffff`, `--canvas #ffffff` |
| Brand | `--brand #1a1917`, `--brand-ink #1a1917`, `--brand-wash #efefef`, `--brand-line #d6d6d9`, `--brand-soft #c9a86a` (the one warm accent), `--brand-tint #b9b9bf` |
| Status | `--status-positive #2f7d4f`, `--status-wash #e6f2ea`, `--status-tint #9fd4b4` |
| Signals | `--signal-positive #1f7a4d`, `--signal-attention #5b5b61` (neutral, no brown), `--signal-critical #b4302a` |
| Semantic | `--surface-canvas`, `--surface-raised`, `--surface-sunken`, `--surface-hover`; `--text-primary` (ink-950), `--text-secondary` (ink-700), `--text-muted #5f5f66`, `--text-accent`; `--border-hairline` (ink-100), `--border-strong` (ink-200), `--border-interactive` (ink-350); `--focus-ring` (ink-950) |
| Legacy aliases | `--champagne-*`, `--sage-*`, `--sand-*`, `--sky-*`, `--apricot-*`, `--lavender-*` all resolve to the grey scale — do not add new colour through them |
| Shadows | `--shadow-card`, `--shadow-stage`, `--shadow-overlay`, `--shadow-soft`; `--line-contour rgba(14,14,15,.09)` |
| Rhythm | `--header-h 60/64/72px`, `--gutter 16/32/48px`, `--section-compact 48/56px`, `--section-default 72/88px`, `--section-feature 88/104px`, `--reveal-y 14/18px` (phone / ≥768 / ≥1024) |

Use tokens, never literals, in new CSS. New colour needs the owner's line.

## 5. Type scale (`app/globals.css`)

Body face `var(--font-inter)` with the system stack; the display face `var(--font-fraunces)` applies only under `[data-display="fraunces"]` (owner's switch), weight 400.

| Class | Size | Line height |
|---|---|---|
| `.t-display-xl` | clamp(2.375rem, 1.72rem + 2.8vw, 4.25rem) | 1.04 |
| `.t-display-l` | clamp(2rem, 1.5rem + 2.1vw, 3.4rem) | 1.08 |
| `.t-display-m` | clamp(1.75rem, 1.4rem + 1.5vw, 2.75rem) | 1.12 |
| `.t-heading-l` | clamp(1.375rem, 1.2rem + 0.75vw, 1.875rem) | 1.2 |
| `.t-heading-m` | clamp(1.1875rem, 1.1rem + 0.4vw, 1.4375rem) | 1.28 |
| `.t-heading-s` | clamp(1.0625rem, 1.03rem + 0.15vw, 1.1875rem) | 1.35 |
| `.t-body-l` | clamp(1.0625rem, 1.019rem + 0.19vw, 1.1875rem) | 1.6 |
| `.t-body-m` | clamp(1rem, 0.978rem + 0.09vw, 1.0625rem) | 1.65 |
| `.t-body-s` | 0.9375rem | 1.6 |
| `.t-caption` | 0.8125rem | 1.5 |
| `.hf-h1` (hero) | clamp(2.25rem, 1.5rem + 3.4vw, 4.25rem); ≥1440 clamp(4.25rem, 0.5rem + 4.1667vw, 5.5rem); phone clamp(1.875rem, 0.9rem + 5vw, 2.5rem) | 1.02–1.06 |
| `.hf-lead` | clamp(1.0625rem, 1rem + 0.45vw, 1.3125rem), max 42ch (68ch under `[data-hero-e2]`) | 1.5 |
| `.pain-line` | clamp(1.5rem, 1.1rem + 1.6vw, 2.25rem), max 30ch | 1.2 |
| `.closing-h2` | clamp(1.75rem, 1.3rem + 2vw, 2.75rem), max 22ch | 1.1 |

Headings get `text-wrap: balance`; running text stays under ~65ch; tap targets ≥ 44 px on phones.

## 6. The closing rule of 27.11. (verbatim, owner)

> Abschlussregel Owner 27.11. für die Zurück-Fokus-Verfeinerung: 1. Redesign baut genau noch eine Änderung: Die Korrektur bricht ab, sobald der Besucher selbst wischt, scrollt, tippt oder eine Taste drückt (RV6s Punkt), und der Nachweis prüft genau den auslösenden Knopf und auch Telefon-Fenster. 2. Redesign nennt den Stand. RV6 misst genau einmal: Telefon und Desktop, normal und gebremst, dazu Zurück-dann-Wischen. 3. Ohne Befund: eingefroren. Mit Befund: die ganze Verfeinerung bleibt draußen, Kandidat bleibt 2a2abe1. In beiden Fällen gibt es danach keine weitere Runde. Offen bleibt nur V-1.

Outcome (29.11.): RV6's one run on `6129177` / `dpl_2xTUU8Qk1Dv7iNdEep9yJHToatyC` — no finding (`review_2026-11-16/REVIEWER_ZURUECKFOKUS_1129_EINER_LAUF_URTEIL_v1.md`). The detail buttons and `lib/return-focus.ts` are **frozen**. Do not reopen them. Open: V-1 only (public release stays closed until the hero claims are live; Audit and the owner).

The rule's shape is the template for every future refinement: one named change → Redesign names the state → RV6 measures exactly once on the deployment → frozen or out. No second round.

## 7. Commit, push, measurement protocol

- **Commit only with pathspecs**: `git add <new files>` then `git commit -F <msgfile> -- <paths> </dev/null`. Never `git add .`, never a bare `git commit`. Never stage another lane's files. Commit messages end with `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`. Write long messages with the Write tool, not a heredoc. Commit locally at least hourly.
- **Push only with the owner's own line to Redesign** (pattern: "PUSH-VORSCHAU = JA für <commit>, nur geschützte Vorschau"). A relay by RV6 or another lane of what the owner said is not that line. Before every push: `npx vercel ls nuovasolution-design-preview --scope team_xTIb9VCvR1QRDfJCFZnyzjVI` (storage check), fetch, fast-forward only, never force. Then poll `/api/build` on the alias `https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app` until it returns the pushed commit and name **commit + `dpl_…`** in one line to RV6, Copy, Audit and the owner.
- **RV6 measures exactly once on the deployment id**, never on the local build. Nothing changes on the branch until RV6's verdict. With a finding, the owner's line decides the rollback (the named previous `dpl_…`). Keep `92f873d` reachable.
- Local proof before naming a state: production build (`npm run build` + `npx next start -p 3179`, dev stopped first), sequential probes, hydration guard; probe scripts and result texts copied to `docs/website_redesign/evidence/` and committed with the state. Declare a probe's own fault openly; never change the mechanism to make a probe pass.
- No public release, no deletion of deployments, no production change outside existing approvals. Project `nuovasolution` and the customer domain untouched. Staging only `fflmmzapksycjfdcjdtd`; no real customer sends.
- Secrets only in `C:\Users\Usuario\.nuova-secrets\`; never in chat, repo, logs, screenshots or prompts; no secret in the browser; `service_role` never in the client; environment values only through Vercel; company phone only from the vault, only in `NUOVA_E14_PHONE`.
- Legal texts (`legal.ts`) are not this lane's or Copy's to change; no legal page with ⟦…⟧ marks public. Never `taskkill //IM msedge.exe`.

## 8. Where things live

- Candidate record for Audit: `docs/website_redesign/REDESIGN_TO_OWNER_AUDIT_1126_E2_CANDIDATE_v1.md` §8 (every push with commit + dpl).
- Rundgang order and plan incl. the skills table: `docs/website_redesign/RUNDGANG_1127_OWNER_ORDER_AND_PLAN_v1.md`.
- RV6's yardsticks and probes: `docs/website_redesign/review_2026-11-16/`.
- Motion and design skills (Markdown only, read as checklists): `.claude/skills/{animate,choreograph,animation-performance,apple-design,emil-design-eng,review-animations,find-animation-opportunities,animation-vocabulary}`.
- Local servers: dev `npx next dev -p 3180`, production `npx next start -p 3179`.

# Copy handover · Mon 30.11.2026 (session nuovasolution-fd ends here, Audit's saving plan)

**Status:** an editorial and technical check, not a legal approval. The site is frozen on `6129177` / `dpl_2xTUU8Qk1Dv7iNdEep9yJHToatyC`, and nothing is pushed without the owner's own line to Redesign.

## State
- **V-1 = A** (owner, 30.11.): the texts show NuovaSolution at 100 %, with no variant B and no "Próximamente".
- **Part 1, K-1 to K-14:** written with final ES/EN lines. Redesign builds them only with the owner's line.
- **K-7 corrected:** on the phone, the line above the button is now "Lo preparamos contigo y lo usas con nosotros al lado." / "We set it up with you, and you use it with us alongside." `close.small` stays as it is.
- **K-8:** `plans.proof` is not rendered on `6129177`.
- **Part 2,** the release list for the public release only (37 rows): 15 proven, for our own agency only and 4 of them only partly; 1 owner exception (row 34, "Las condiciones, por escrito", counsel); 21 "noch nicht". Row 19 (escalation step 223184) is open at Audit.
- **F44:** the list of stock phrases and the prompt rule are delivered to MM. MM builds them and runs a staging proof; MM names the date.
- **F19:** the footer draft for counsel (ES/EN, with the new P-3 and the page lines U-1t/U-2t/U-3) is delivered. It waits for:
  - counsel;
  - the F58 page `/baja` (built by Redesign, tested by API);
  - F59 in Prod (API package 9ec1c853).
- **F12:** the texts are done (16.11., N-1 to N-6 and P-0); the owner fixed the position on 27.11. It waits for counsel and for the build by MM, Lead and API.
- **F22a:** RV6 says yes on `6129177` (86 px ES / 43 px EN at 1366×768). After the K build, RV6 measures it again.
- **F16, F27:** closed.
- **Roadmap for Audit (30.11.):** the earliest window for topic 16 is Wed 02.12., if the owner's line comes today. This is Copy's estimate; Redesign confirms.

- **K-15** (the owner's finding on "Un día con NuovaSolution"):
  - rewritten, with a picture from the product views on each card and the label "Demostración del producto · datos ficticios";
  - Copy checked the pictures and gave JA in ES and EN (`7bfb496`);
  - pushed by Redesign as `7bfb496` = `dpl_3ZAH5N1yenfLfGvmbiy3foK6UiZE`; RV6 has not measured it yet;
  - 3 of 6 cards are proven in Prod.
- **K-11b** ("Properties that fit", EN title): waits for the owner's line, after RV6.
- **Pilot terms draft:** `1e8f523`.

## Proofs (commits)
| What | Commit / file |
|---|---|
| V-1 text check + Prod list | `29f08a9`, `affa570` (Audit's correction), `68f6cdd` (K-7/K-8), `COPY_TO_REDESIGN_AUDIT_1130_V1A_TEXT_CHECK_AND_PROD_LIST_v1.md` |
| F44 / F19 | `c715505`, `COPY_TO_MM_AUDIT_1127_F44_REPLY_PHRASES_v1.md`, `COPY_TO_OWNER_AUDIT_1127_F19_MAIL_FOOTER_COUNSEL_DRAFT_v1.md` |
| Task buttons / demo invitation | `920ce7f`, built in `2a2abe1` |
| Hero 17.11. + task title | `36e2e15`, `a2cc12a`/`be3051c`, built in `baa7c8e`/`7a46a59` |
| F22a measurement | `review_2026-11-16/REVIEWER_F22A_1130_6129177_v1.md` |

## Open owner decisions
1. **Counsel:** F12, F19 and the pilot terms. All three wait on counsel, not on Copy.
2. **Q-2, decided by the owner on 30.11.:** the website names 14 days. The extra seven days come in only once the pilot terms are fixed (O-1 in the draft).
3. **The two Voice sentences:** the owner already approved them in the Voice chat (30.11.). Copy does nothing.
4. **The pilot terms:** ordered by the owner on 30.11. The draft for counsel is `COPY_TO_OWNER_COUNSEL_1130_PILOT_TERMS_DRAFT_v1.md`, with open points P-1 to P-8 (counsel) and O-1 to O-4 (owner).
5. **The K build:** the owner says Redesign already has it (30.11.).

## Next session
- Lane: Copy / Product Truth. Write only under `docs/website_redesign/`.
- Commit by path only (`git commit -F <msg> -- <path>`), and never push.
- Session names change after every restart; ask before you assume one. Audit was nuovasolution-n8n-system-a5 on 30.11.

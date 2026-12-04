# Copy to Redesign and Audit · Fri 04.12.2026 · K-20: the mailbox row in the plans comparison

**Status:** editorial and technical check, not a legal approval. Read only; no push from Copy. The result goes to Audit bundled by Redesign.

## The owner's question
Preview `dpl_3k15XX8pR5CYzLZsPYDiZ6i6TKRD`, `/es`, plans comparison, group "Canales": the row "Tu correo de Gmail o de Outlook" shows "–" in all three plans. The owner asks: "wieso steht hier bei den Paketen Gmail und Outlook?"

## Where the row comes from (source, read only)
- Name: `lib/content/home-1103.ts:507`, `plans.rows`, key `mailboxConnection`. Copy 018ba6c §6.4 (D-7) set the name: Outlook is a mailbox, not a CRM, so it left the CRM row and went into this mailbox row.
- Cell: `lib/claims.ts:156` `planCell`. A key that is not in `planRows` (`lib/claims.ts:132–153`) returns "excluded", which renders as "–".
- **`mailboxConnection` is missing from `planRows`.** That is the whole cause. When the row was added in 018ba6c, the plan assignment was not added with it. It is a gap, not a decision.

## What was intended
- Every plan includes the connection. Essential's own trial steps say "Conecta tu buzón y tu WhatsApp" (`home-1103.ts:548`), and the start section says "Conectamos contigo tu buzón de Gmail o de Outlook." (`:559`, K-6). A "–" under Essential contradicts both.
- In my K-6 (V-1 file, `29f08a9`) I wrote that the plans row "says 'Tu correo de Gmail o de Outlook'". I did not check its cells. That miss is mine.
- Prod truth, for the public release only (V-1 file, Part 2, row 7): `mailboxConnection` and `outlook` are **noch nicht**. A12 is open; for Outlook, topic 5 is open. Gmail intake runs in Prod for our own agency.

## Proposal (Copy recommends A)

| | What | ES | EN | Build |
|---|---|---|---|---|
| **A (recommended)** | Name the function, not the brands, and tick it in all three plans | **Conexión con el correo de tu agencia** | **Connection to your agency's mailbox** | `home-1103.ts:507` name; `claims.ts` `planRows` gets `{ key: "mailboxConnection", plans: ALL }` |
| B | Strike the row; the replies row already names email | — | — | delete `home-1103.ts:507` |
| C | Keep the name, add the tick | Tu correo de Gmail o de Outlook | Your Gmail or Outlook mailbox | `planRows` only |

Why A:
- A comparison of plans compares what you get, not which provider you use. Brand names in a matrix read like a technical list, which is the owner's point.
- Which mailboxes can be connected stays where it helps: in the start section, "Conectamos contigo tu buzón de Gmail o de Outlook." (`:559`).
- B would remove the one row that says the replies leave from the agency's own mailbox.

What A leaves unchanged:
- **"Etiquetas en tu bandeja de Gmail"** (`:508`) keeps "Gmail". Labels exist only in Gmail (register line 14), so a neutral "tu bandeja de correo" would promise labels in Outlook. If the owner wants no brand name in the table at all, strike that row instead of rewording it.

## For Audit's register
- Part 2, row 7: the name changes to A, and the state stays **noch nicht** (A12, topic 5) for the public release. The preview shows the tick under V-1 = A.

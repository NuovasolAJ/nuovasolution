// RV6 — offline comparison of the two measured runs (no page visit). K-20 a/b/c and the structural half of K-20 d.
// Inputs: checks/base-9fcddb4.json (baseline, dpl_3k15XX8pR5CYzLZsPYDiZ6i6TKRD) and checks/base-3446b18.json (dpl_CDv6A5My…).
import { readFileSync } from "node:fs";
const DIR = "C:/Users/Usuario/Desktop/Nuovasolution/docs/website_redesign/review_2026-11-16/checks";
const a = JSON.parse(readFileSync(`${DIR}/base-9fcddb4.json`, "utf8"));
const b = JSON.parse(readFileSync(`${DIR}/base-3446b18.json`, "utf8"));
const EXPECT = { es: "Conexión con el correo de tu agencia", en: "Connection to your agency's mailbox" };
const ARIA = { es: "En este plan", en: "In this plan" };
const FORBID = { es: ["Gmail o de Outlook", "Outlook"], en: ["Gmail or Outlook", "Outlook"] };

for (let i = 0; i < 6; i++) {
  const o = a.rows[i], n = b.rows[i], tag = `${n.locale} ${n.viewport}`;
  if (o.locale !== n.locale || o.viewport !== n.viewport) { console.log(`!! row misalignment at ${i}`); continue; }
  console.log(`\n===== ${tag}`);

  // ---- K-20 c: the 57 pairs, pair by pair ----
  const key = (r, c) => `${r.key}|${c.plan}`;
  const mapOf = (row) => { const m = new Map(); for (const r of row.plans.table) for (const c of r.cells) m.set(key(r, c), c.state); return m; };
  const mo = mapOf(o), mn = mapOf(n);
  const changed = [], missing = [], added = [];
  for (const [k, v] of mo) { if (!mn.has(k)) missing.push(k); else if (mn.get(k) !== v) changed.push(`${k}: ${v} -> ${mn.get(k)}`); }
  for (const k of mn.keys()) if (!mo.has(k)) added.push(k);
  console.log(`  pairs compared: ${mo.size} old / ${mn.size} new  (both must be 57 and > 0)`);
  console.log(`  changed: ${changed.length} -> ${JSON.stringify(changed)}`);
  console.log(`  pairs only in old: ${JSON.stringify(missing)} | only in new: ${JSON.stringify(added)}`);
  const orderOld = o.plans.table.map((r) => r.key).join(","), orderNew = n.plans.table.map((r) => r.key).join(",");
  console.log(`  row order identical: ${orderOld === orderNew} (${n.plans.table.length} rows)`);
  console.log(`  groups identical: ${JSON.stringify(o.plans.groups.map((g) => g.rows)) === JSON.stringify(n.plans.groups.map((g) => g.rows))} -> ${JSON.stringify(n.plans.groups.map((g) => g.group + ":" + g.rows))}`);
  // every row name except the mailbox row must be unchanged
  const nameDelta = [];
  for (const r of n.plans.table) { const q = o.plans.table.find((x) => x.key === r.key); if (q && q.name !== r.name) nameDelta.push(`${r.key}: "${q.name}" -> "${r.name}"`); }
  console.log(`  row-name deltas: ${nameDelta.length} -> ${JSON.stringify(nameDelta)}`);

  // ---- K-20 a/b: the mailbox row in the table ----
  const mb = n.plans.table.find((r) => r.key === "mailboxConnection");
  if (!mb) console.log("  TABLE: mailboxConnection row ABSENT");
  else {
    console.log(`  table name exact: ${mb.name === EXPECT[n.locale]}  "${mb.name}"`);
    console.log(`  table cells: ${JSON.stringify(mb.cells.map((c) => `${c.plan}=${c.state}/${c.aria}/svg:${c.svg ? "y" : "n"}/vis:${c.visible}`))}`);
    console.log(`  all included: ${mb.cells.every((c) => c.state === "included")} | aria all "${ARIA[n.locale]}": ${mb.cells.every((c) => c.aria === ARIA[n.locale])} | all have svg: ${mb.cells.every((c) => !!c.svg)}`);
  }

  // ---- K-20 a: the row inside each of the three cards, and card == table for all rows ----
  console.log(`  cards: ${n.plans.cards.length}, folds ${JSON.stringify(n.folds)}, cardsVisible=${n.plans.cardsVisible} tableVisible=${n.plans.tableVisible}`);
  for (const c of n.plans.cards) {
    const hit = c.rows.filter((r) => r.name === EXPECT[n.locale]);
    const tableStates = n.plans.table.map((r) => { const cell = r.cells.find((x) => x.plan === c.plan); return cell ? cell.state : null; });
    const cardStates = c.rows.map((r) => r.cellState);
    const eq = JSON.stringify(tableStates) === JSON.stringify(cardStates);
    console.log(`    card ${c.plan}: open=${c.foldOpen} rows=${c.rows.length} | exact-name hits=${hit.length}${hit.length ? ` aria=${JSON.stringify(hit.map((h) => h.aria))} state=${JSON.stringify(hit.map((h) => h.cellState))} vis=${JSON.stringify(hit.map((h) => h.visible))}` : ""} | card==table: ${eq} (${cardStates.length} vs ${tableStates.length})`);
    if (!eq) { const d = []; for (let j = 0; j < Math.max(cardStates.length, tableStates.length); j++) if (cardStates[j] !== tableStates[j]) d.push(`${j}:${n.plans.table[j] ? n.plans.table[j].key : "?"} table=${tableStates[j]} card=${cardStates[j]}`); console.log(`       deltas: ${JSON.stringify(d)}`); }
  }

  // ---- K-20 d: the forbidden phrases inside #plans, and which rows still carry "Gmail" ----
  const txtO = o.plans.plansSectionText || "", txtN = n.plans.plansSectionText || "";
  const cnt = (s, p) => s.split(p).length - 1;
  console.log(`  #plans text: old ${txtO.length} chars / new ${txtN.length} chars  (0 = NOT MEASURED, V-2)`);
  for (const p of FORBID[n.locale]) console.log(`    "${p}": old ${cnt(txtO, p)} new ${cnt(txtN, p)}`);
  console.log(`    "Gmail": old ${cnt(txtO, "Gmail")} new ${cnt(txtN, "Gmail")}`);
  const gmailRowsOld = o.plans.table.filter((r) => /Gmail|Outlook/i.test(r.name)).map((r) => `${r.key}:"${r.name}"`);
  const gmailRowsNew = n.plans.table.filter((r) => /Gmail|Outlook/i.test(r.name)).map((r) => `${r.key}:"${r.name}"`);
  console.log(`    table rows naming Gmail/Outlook: old ${JSON.stringify(gmailRowsOld)}`);
  console.log(`                                     new ${JSON.stringify(gmailRowsNew)}`);
  const legendSame = o.plans.legend === n.plans.legend;
  console.log(`    legend unchanged: ${legendSame}${legendSame ? "" : ` old="${o.plans.legend}" new="${n.plans.legend}"`}`);

  // ---- K-20 e: the text basis actually used ----
  console.log(`  pageText identical old/new: ${o.pageText === n.pageText} | contains the new row name: ${(n.pageText || "").includes(EXPECT[n.locale])} | contains "Gmail": ${(n.pageText || "").includes("Gmail")}`);
}

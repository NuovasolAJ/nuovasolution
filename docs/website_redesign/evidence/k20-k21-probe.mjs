// K-20 / K-21 (the owner, 04.12., via Audit: "K-20-K-21-BAU = JA"): the mailbox row with Copy's name A and a tick in all three plans; the
// closing panel flat (no photo, no sheen). Yardstick fixed with RV6 before the build. Fresh context per row, phones first; ES and EN.
// Usage: node k20-k21-probe.mjs <base> <label> <outDir> [<refBase>]  — with <refBase> the plan cells and the panel's measures are compared to it.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [base, label, out, ref] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const NAME = { es: "Conexión con el correo de tu agencia", en: "Connection to your agency's mailbox" };
const IN = { es: "En este plan", en: "In this plan" };
const lum = (c) => { const [r, g, bl] = c.match(/\d+/g).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
const ratio = (a, c) => { const [x, y] = [lum(a), lum(c)]; return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100; };
const readPlans = () => {
  const sec = document.querySelector("#plans");
  const row = (scope) => scope.querySelector("[data-plan-row='mailboxConnection']");
  const cells = (r) => [...r.querySelectorAll("[data-plan-cell]")].map((c) => ({ v: c.getAttribute("data-plan-cell"), aria: c.getAttribute("aria-label"), col: c.closest("[data-plan-col]")?.getAttribute("data-plan-col") ?? c.closest("[data-plan-card]")?.getAttribute("data-plan-card") }));
  const table = sec.querySelector("[data-plans-table]");
  const tRow = row(table);
  const cards = [...sec.querySelectorAll("[data-plan-card]")].map((card) => { const r = row(card); return { plan: card.getAttribute("data-plan-card"), name: r?.querySelector(".plans-card-row-name")?.textContent.trim(), cells: r ? cells(r) : null, open: !!r && !!r.getClientRects().length }; });
  const all = {};
  for (const r of table.querySelectorAll("[data-plan-row]")) for (const c of r.querySelectorAll("[data-plan-cell]")) all[`${r.getAttribute("data-plan-row")}/${c.closest("[data-plan-col]")?.getAttribute("data-plan-col")}`] = c.getAttribute("data-plan-cell");
  const cardAll = {};
  for (const card of sec.querySelectorAll("[data-plan-card]")) for (const r of card.querySelectorAll("[data-plan-row]")) cardAll[`${r.getAttribute("data-plan-row")}/${card.getAttribute("data-plan-card")}`] = r.querySelector("[data-plan-cell]")?.getAttribute("data-plan-cell");
  const g1 = table.querySelector("[data-plan-group='1']");
  return {
    tableName: tRow?.querySelector(".plans-cell-name")?.textContent.trim(), tableCells: tRow ? cells(tRow) : null, tableVisible: !!tRow && !!tRow.getClientRects().length,
    cards, allTable: all, allCards: cardAll, canalesRows: g1 ? g1.querySelectorAll("[data-plan-row]").length : null,
    rowOrder: [...table.querySelectorAll("[data-plan-row]")].map((r) => r.getAttribute("data-plan-row")),
    gmailOutlookInPlans: /Gmail o de Outlook|Gmail or Outlook/.test(sec.textContent), labelsRow: !!row(table)?.parentElement.querySelector("[data-plan-row='labels']"),
    gmailOutlookOnPage: (document.body.textContent.match(/Gmail o de Outlook|Gmail or Outlook/g) ?? []).length,
    entrySmall: [...document.querySelectorAll("p, span")].find((e) => /Conectamos contigo tu buzón|We connect your Gmail/.test(e.textContent) && e.children.length === 0)?.textContent.trim(),
  };
};
const readClose = () => {
  const p = document.querySelector(".closing-panel"); const s = getComputedStyle(p), bf = getComputedStyle(p, "::before"), af = getComputedStyle(p, "::after");
  const r = p.getBoundingClientRect(); const t = (sel) => { const e = p.querySelector(sel); if (!e || !e.getClientRects().length) return null; const cs = getComputedStyle(e); const rr = e.getBoundingClientRect(); return { color: cs.color, w: Math.round(rr.width), h: Math.round(rr.height), text: e.textContent.trim().slice(0, 40) }; };
  return { before: { content: bf.content, bg: bf.backgroundImage }, after: { content: af.content, bg: af.backgroundImage }, panel: { bgImage: s.backgroundImage, bgColor: s.backgroundColor, h: Math.round(r.height), w: Math.round(r.width), pad: s.paddingTop + "/" + s.paddingLeft },
    h2: t(".closing-h2"), line: t(".closing-line:not(.m-only)") ?? t(".closing-line.m-only"), small: t(".closing-small"), main: t(".closing-cta-main"), second: t(".closing-cta-second"),
    innerBgImages: [...p.querySelectorAll("*")].filter((e) => getComputedStyle(e).backgroundImage !== "none").length };
};
const run = async (root, w, h, locale, tag = label) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
  const p = await ctx.newPage(); const reqs = [];
  p.on("request", (q) => { if (/hero-k1-\d+\.webp/.test(q.url())) reqs.push(q.url().match(/hero-k1-\d+/)[0]); });
  await p.goto(`${root}/${locale}`, { waitUntil: "networkidle" }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove()));
  await p.evaluate(() => document.querySelector("#plans").scrollIntoView({ block: "start" })); await p.waitForTimeout(500);
  if (w < 640) { for (const btn of await p.locator("[data-plan-card] button").all()) { try { await btn.scrollIntoViewIfNeeded(); await btn.click(); await p.waitForTimeout(300); } catch {} } }
  const plans = await p.evaluate(readPlans);
  const rowShot = w < 640 ? p.locator("[data-plan-card='essential']").first() : p.locator("[data-plan-row='mailboxConnection']").first();
  await rowShot.screenshot({ path: `${out}/k20-${tag}-${locale}-${w}.png` });
  await p.evaluate(() => document.querySelector(".closing-panel").scrollIntoView({ block: "center" })); await p.waitForTimeout(700);
  const close = await p.evaluate(readClose);
  await p.locator(".closing-panel").screenshot({ path: `${out}/k21-${tag}-${locale}-${w}.png` });
  await ctx.close();
  return { plans, close, heroReqs: reqs };
};
for (const [w, h] of [[360, 640], [390, 844], [1366, 768]]) for (const locale of ["es", "en"]) {
  const cur = await run(base, w, h, locale);
  const cr = cur.close, bg = cr.panel.bgColor;
  const k20 = {
    name: cur.plans.tableName === NAME[locale] && cur.plans.cards.every((c) => c.name === NAME[locale]),
    tick: cur.plans.tableCells?.length === 3 && cur.plans.tableCells.every((c) => c.v === "included" && c.aria === IN[locale]) && cur.plans.cards.every((c) => c.cells?.length === 1 && c.cells[0].v === "included" && c.cells[0].aria === IN[locale]),
    cardsOpen: cur.plans.cards.map((c) => c.open), canales: cur.plans.canalesRows, noGmailOutlookInPlans: !cur.plans.gmailOutlookInPlans, gmailOutlookOnPage: cur.plans.gmailOutlookOnPage, labelsRow: cur.plans.labelsRow, entrySmall: cur.plans.entrySmall,
  };
  const k21 = { beforeContent: cr.before.content, beforeBg: cr.before.bg, afterContent: cr.after.content, panelBgImage: cr.panel.bgImage, panelBgColor: bg, innerBgImages: cr.innerBgImages,
    contrast: { h2: cr.h2 && ratio(cr.h2.color, bg), line: cr.line && ratio(cr.line.color, bg), small: cr.small && ratio(cr.small.color, bg) },
    panel: { h: cr.panel.h, w: cr.panel.w, pad: cr.panel.pad }, main: cr.main && { w: cr.main.w, h: cr.main.h }, second: cr.second && { w: cr.second.w, h: cr.second.h }, texts: [cr.h2?.text, cr.line?.text, cr.small?.text], heroReqs: cur.heroReqs };
  let diff = null;
  if (ref) {
    const r = await run(ref, w, h, locale, `${label}-ref`); // the reference's shots carry their own name (a first run had overwritten the local ones)
    const cmp = (a, bb) => { const keys = Object.keys(a); const changed = keys.filter((k) => a[k] !== bb[k]); return { compared: keys.length, changed: changed.map((k) => `${k}: ${bb[k]}→${a[k]}`), onlyInRef: Object.keys(bb).filter((k) => !(k in a)) }; };
    diff = { table: cmp(cur.plans.allTable, r.plans.allTable), cards: cmp(cur.plans.allCards, r.plans.allCards), rowOrderSame: JSON.stringify(cur.plans.rowOrder) === JSON.stringify(r.plans.rowOrder),
      panel: { dH: cur.close.panel.h - r.close.panel.h, dW: cur.close.panel.w - r.close.panel.w, dMain: cur.close.main && r.close.main ? [cur.close.main.w - r.close.main.w, cur.close.main.h - r.close.main.h] : null, dSecond: cur.close.second && r.close.second ? [cur.close.second.w - r.close.second.w, cur.close.second.h - r.close.second.h] : null, textsSame: JSON.stringify(k21.texts) === JSON.stringify([r.close.h2?.text, r.close.line?.text, r.close.small?.text]) },
      refBefore: r.close.before.bg.slice(0, 60), refHeroReqs: r.heroReqs };
  }
  console.log(`K-20 ${label} ${locale} ${w}: ${JSON.stringify(k20)}`);
  console.log(`K-21 ${label} ${locale} ${w}: ${JSON.stringify(k21)}`);
  if (diff) console.log(`DIFF vs ref ${label} ${locale} ${w}: ${JSON.stringify(diff)}`);
}
await b.close();

// K-19b (the owner, 04.12., afternoon): the "Sin / Con NuovaSolution" buttons stand as the head of their figure columns.
// Fresh context per row, phones first (360x640, 390x844), then 1366x768; ES and EN. Per row:
//  - the words are written once: no second head line (.cmpb-h count), the button texts;
//  - each button stands over its column: the button's horizontal centre against the centre of the figure cell below it (row 1),
//    the button's left/right edges against the column's cell edges (the cell fills the column track);
//  - the two buttons share a row, the gap between them, their height (>= 44), the label's lines, no overflow (scrollWidth <= clientWidth);
//  - the chosen one: aria-pressed, colours; the swap on a click of the other one; the chosen column's cells lifted (is-on);
//  - screen reader: the group's accessible name (aria-labelledby), the sr-only column prefix of row 1's two cells.
// Shots of the whole block in both states. Usage: node k19b-probe.mjs <base> <label> <outDir>
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [base, label, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const read = () => {
  const blk = document.querySelector("[data-compare-block]"); if (!blk) return null;
  const ctl = blk.querySelector(".cmp-control"); const [a, bb] = [...ctl.querySelectorAll("[data-compare-option]")];
  const row1 = blk.querySelector("[data-compare-row='1']");
  const cw = row1.querySelector(".cmpb-v-without"), cc = row1.querySelector(".cmpb-v-with");
  const r = (e) => e.getBoundingClientRect();
  const mid = (x) => Math.round((x.left + x.right) / 2);
  const st = (e) => { const s = getComputedStyle(e); return { text: e.textContent.trim(), pressed: e.getAttribute("aria-pressed"), bg: s.backgroundColor, color: s.color, border: s.borderTopColor, h: Math.round(r(e).height), w: Math.round(r(e).width), lines: Math.round(r(e.querySelector(".cmp-option-text")).height / parseFloat(s.lineHeight)), overflow: e.scrollWidth > e.clientWidth + 1 }; };
  const lbl = document.getElementById(ctl.getAttribute("aria-labelledby"));
  return {
    heads: blk.querySelectorAll(".cmpb-h").length, sameRow: Math.abs(r(a).top - r(bb).top) < 2, gapX: Math.round(r(bb).left - r(a).right),
    a: st(a), b: st(bb),
    aOverCol: { btnMid: mid(r(a)), cellMid: mid(r(cw)), dLeft: Math.round(r(a).left - r(cw).left), dRight: Math.round(r(cw).right - r(a).right) },
    bOverCol: { btnMid: mid(r(bb)), cellMid: mid(r(cc)), dLeft: Math.round(r(bb).left - r(cc).left), dRight: Math.round(r(cc).right - r(bb).right) },
    liftedCol: { without: cw.classList.contains("is-on"), with: cc.classList.contains("is-on") },
    sr: { groupName: lbl ? lbl.textContent.trim() : null, cellWithout: cw.querySelector(".sr-only")?.textContent, cellWith: cc.querySelector(".sr-only")?.textContent },
    mode: blk.getAttribute("data-compare-mode"),
    // RV6's additions (04.12.): the words stand exactly once as a VISIBLE element's whole text (the explanations "Con NuovaSolution, esas 9 …"
    // carry the phrase inside a sentence and are not counted); K-19 kept: two <button>, each >= 44 px, exactly one aria-pressed=true; no sideways scroll
    onceVisible: Object.fromEntries([a, bb].map((btn) => { const t = btn.textContent.trim(); const n = [...blk.querySelectorAll("*")].filter((e) => e.textContent.trim() === t && !e.closest(".sr-only") && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && ![...e.children].some((c) => c.textContent.trim() === t)).length; return [t, n]; })),
    buttons: ctl.querySelectorAll("button").length, pressedCount: ctl.querySelectorAll("[aria-pressed='true']").length, minH: Math.min(r(a).height, r(bb).height),
    sideScroll: document.scrollingElement.scrollWidth > window.innerWidth,
  };
};
for (const [w, h] of [[360, 640], [390, 844], [1366, 768]]) for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
  const p = await ctx.newPage();
  await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove()));
  await p.evaluate(() => document.querySelector("[data-compare-block]").scrollIntoView({ block: "start" })); await p.waitForTimeout(600);
  const before = await p.evaluate(read);
  const blk = p.locator("[data-compare-block]").first();
  await blk.screenshot({ path: `${out}/k19b-${label}-${locale}-${w}-a.png` });
  const other = before.a.pressed === "true" ? "with" : "without";
  await p.locator(`.cmp-control [data-compare-option='${other}']`).first().click(); await p.waitForTimeout(600);
  const after = await p.evaluate(read);
  await blk.screenshot({ path: `${out}/k19b-${label}-${locale}-${w}-b.png` });
  // RV6: and back — the start state returns exactly
  await p.locator(`.cmp-control [data-compare-option='${other === "with" ? "without" : "with"}']`).first().click(); await p.waitForTimeout(600);
  const back = await p.evaluate(read);
  const same = JSON.stringify({ a: before.a, b: before.b, lifted: before.liftedCol, mode: before.mode }) === JSON.stringify({ a: back.a, b: back.b, lifted: back.liftedCol, mode: back.mode });
  console.log(`K-19b ${label} ${locale} ${w}: BEFORE ${JSON.stringify(before)}`);
  console.log(`K-19b ${label} ${locale} ${w}: after click on '${other}': mode ${after.mode}, pressed ${after.a.pressed}/${after.b.pressed}, bg ${after.a.bg}/${after.b.bg}, lifted ${JSON.stringify(after.liftedCol)}; back: mode ${back.mode}, start state returned ${same}`);
  await ctx.close();
}
await b.close();

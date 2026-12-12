// Fassung 0 "Con / Sin NuovaSolution" (Audit 12.12. 13:3x, the owner: "ich dachte wir verändern die buttons nur"):
// today's block from the live preview build, wording and figures untouched, only the design injected as CSS —
// Con = check + green, Sin = X + red (variant rg) or X + grey (variant gg); the figure fields below tinted the same way.
// Usage: MSYS_NO_PATHCONV=1 node ./consin-f0-1212.mjs http://127.0.0.1:3189 <outDir>
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const base = process.argv[2] || "http://127.0.0.1:3189";
const out = process.argv[3] || "C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad/consin-1212/f0";
mkdirSync(out, { recursive: true });

const css = (sin) => `
/* Fassung 0 — only colour and marks, no words, no figures changed */
.cmp-option { gap: 8px; font-weight: 600; }
.cmp-option-text::before { content: ""; display: inline-block; vertical-align: -4px; margin-right: 6px; width: 16px; height: 16px; border-radius: 999px; border: 1.5px solid currentColor; background-position: center; background-repeat: no-repeat; background-size: 10px 10px; }
.cmp-option[data-compare-option="with"] .cmp-option-text::before { background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><path d='M1.5 5.2l2.3 2.3 4.7-4.9' fill='none' stroke='%23fff' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>"); }
.cmp-option[data-compare-option="without"] .cmp-option-text::before { background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><path d='M2.5 2.5l5 5M7.5 2.5l-5 5' fill='none' stroke='%23fff' stroke-width='1.8' stroke-linecap='round'/></svg>"); }
.cmp-option[data-compare-option="with"] { color: #1f6b43; border-color: #9fd4b4; background: #fff; }
.cmp-option[data-compare-option="with"] .cmp-option-text::before { background-color: #2f7d4f; border-color: #2f7d4f; }
.cmp-option[data-compare-option="with"].is-on { color: #fff; background: #2f7d4f; border-color: #2f7d4f; }
.cmp-option[data-compare-option="with"].is-on .cmp-option-text::before { background-color: #fff; border-color: #fff; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><path d='M1.5 5.2l2.3 2.3 4.7-4.9' fill='none' stroke='%232f7d4f' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>"); }
.cmp-option[data-compare-option="without"] { color: ${sin.ink}; border-color: ${sin.line}; background: #fff; }
.cmp-option[data-compare-option="without"] .cmp-option-text::before { background-color: ${sin.mark}; border-color: ${sin.mark}; }
.cmp-option[data-compare-option="without"].is-on { color: #fff; background: ${sin.mark}; border-color: ${sin.mark}; }
.cmp-option[data-compare-option="without"].is-on .cmp-option-text::before { background-color: #fff; border-color: #fff; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><path d='M2.5 2.5l5 5M7.5 2.5l-5 5' fill='none' stroke='${encodeURIComponent(sin.mark)}' stroke-width='1.8' stroke-linecap='round'/></svg>"); }
/* the figure fields: the chosen column takes its side's tint, the other column stays quiet */
.cmpb-v.is-on.cmpb-v-with { background: #e6f2ea; color: #1f6b43; }
.cmpb-v.is-on.cmpb-v-with .cmpb-v-figure { color: #1f6b43; }
.cmpb-v.is-on.cmpb-v-without { background: ${sin.wash}; color: ${sin.ink}; }
.cmpb-v.is-on.cmpb-v-without .cmpb-v-figure { color: ${sin.ink}; }
.cmpb-v.is-on.cmpb-v-neutral { background: var(--surface-sunken); color: var(--text-secondary); }
.cmpb-v.is-on.cmpb-v-neutral .cmpb-v-figure { color: var(--text-secondary); }
.cmpb-v.f0-same.is-on, .cmpb-v.f0-same.is-on.cmpb-v-with, .cmpb-v.f0-same.is-on.cmpb-v-without { background: var(--surface-sunken); color: var(--text-secondary); }
.cmpb-v.f0-same.is-on .cmpb-v-figure { color: var(--text-secondary); }
.cmpb-close-text[data-compare-close="with"] { color: #1f6b43; }
.cmpb-close-text[data-compare-close="without"] { color: ${sin.ink}; }
`;
const VARIANTS = {
  rg: { mark: "#b4302a", ink: "#8f2520", line: "#e6b8b5", wash: "#f8e9e8" },
  gg: { mark: "#5b5b61", ink: "#45454a", line: "#c7c7cc", wash: "#ebebee" },
};
const SIZES = [[390, 844, 2], [1440, 900, 1]];

const browser = await chromium.launch();
const log = [];
for (const [w, h, dpr] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, locale: "es-ES" });
  const page = await ctx.newPage();
  await page.goto(`${base}/es/villa?ride=stills`, { waitUntil: "networkidle" });
  const block = page.locator("[data-compare-block]").first();
  await block.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  // the page's fixed bars (sticky CTA, header) would land inside an element capture: hide them for the stills only
  await page.evaluate(() => { for (const el of document.querySelectorAll("body *")) { const cs = getComputedStyle(el); if ((cs.position === "fixed" || cs.position === "sticky") && !el.closest("[data-compare-block]")) el.style.visibility = "hidden"; } });
  const closes = await page.evaluate(() => [...document.querySelectorAll(".cmpb-close-text")].map((p) => ({ hidden: p.hidden, display: getComputedStyle(p).display, h: p.getBoundingClientRect().height })));
  // 1 today's block, untouched (both states), as the reference the owner compares against
  for (const mode of ["without", "with"]) {
    await page.locator(`[data-compare-option="${mode}"]`).first().click();
    await page.waitForTimeout(900);
    await block.screenshot({ path: join(out, `f0-heute-${mode}-${w}.png`) });
  }
  // Copy 12.12. 13:5x: the rows that are equal on both sides carry no colour — red and green would claim a difference that is not there
  await page.evaluate(() => { for (const row of document.querySelectorAll("[data-compare-row]")) { const a = row.querySelector(".cmpb-v-without"), b = row.querySelector(".cmpb-v-with"); if (a && b && a.getAttribute("data-compare-without") === b.getAttribute("data-compare-with")) { a.classList.add("f0-same"); b.classList.add("f0-same"); } } });
  const style = await page.addStyleTag({ content: "/* f0 */" });
  for (const [v, sin] of Object.entries(VARIANTS)) {
    await style.evaluate((el, c) => { el.textContent = c; }, css(sin));
    for (const mode of ["without", "with"]) {
      await page.locator(`[data-compare-option="${mode}"]`).first().click();
      await page.waitForTimeout(900);
      await block.screenshot({ path: join(out, `f0-${v}-${mode}-${w}.png`) });
    }
  }
  const text = await block.evaluate((el) => el.innerText.replace(/\s+/g, " ").trim());
  log.push({ width: w, closes, textChars: text.length, text });
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(log, null, 1));

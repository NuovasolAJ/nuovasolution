import { chromium } from "playwright";
const b = await chromium.launch();
for (const w of [360, 390]) for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); await p.goto(`http://localhost:3179/${locale}`, { waitUntil: "networkidle" });
  const r = await p.evaluate(() => [...document.querySelectorAll(".cmp-control [data-compare-option]")].map((e) => {
    const t = e.querySelector(".cmp-option-text"); const range = document.createRange(); range.selectNodeContents(t);
    const widest = Math.max(...[...range.getClientRects()].map((x) => x.width));
    return { k: e.dataset.compareOption, btnInner: e.clientWidth - 8, widestLine: Math.round(widest * 10) / 10, cellW: Math.round(document.querySelector("[data-compare-row='1'] .cmpb-v-" + e.dataset.compareOption).getBoundingClientRect().width), kW: Math.round(document.querySelector("[data-compare-row='1'] .cmpb-k").getBoundingClientRect().width) };
  }));
  console.log(w, locale, JSON.stringify(r)); await ctx.close();
}
await b.close();

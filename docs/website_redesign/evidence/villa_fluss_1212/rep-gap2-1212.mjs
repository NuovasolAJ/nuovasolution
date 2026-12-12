import { chromium } from "playwright";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.goto(`${process.argv[2]}/es/villa`, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
const top = await page.evaluate(() => document.querySelector("#report").getBoundingClientRect().top + scrollY);
await page.evaluate((y) => scrollTo(0, y), top + 900); await page.waitForTimeout(400);
const out = await page.evaluate(() => {
  const paper = document.querySelector(".rep-paper");
  const cs = (el) => { const s = getComputedStyle(el); return { display: s.display, mt: s.marginTop, mb: s.marginBottom, pt: s.paddingTop, pb: s.paddingBottom, h: Math.round(el.getBoundingClientRect().height), top: Math.round(el.getBoundingClientRect().top) }; };
  const kids = [...paper.children].map((k) => ({ tag: k.tagName, cls: k.className.toString().slice(0, 30), ...cs(k) }));
  const ul = paper.querySelector("ul.rep-cards");
  const ulKids = [...ul.children].map((k) => ({ cls: k.className.toString().slice(0, 20), ...cs(k) }));
  return { paper: cs(paper), kids, ulKids, ulScrollH: ul.scrollHeight, ulClientH: ul.clientHeight };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();

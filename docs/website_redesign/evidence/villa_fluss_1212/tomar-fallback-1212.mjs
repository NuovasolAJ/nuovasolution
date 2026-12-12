// 12.12. preview 2: on the phone (390) the team rows show Copy's fallback label instead of the "Tomar" button; at 1440 the button stays and
// still opens the Daily view. usage: node tomar-fallback-1212.mjs <base>
import { chromium } from "playwright";
const base = process.argv[2];
const browser = await chromium.launch();
const run = async (vp, mobile) => {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: mobile ? 3 : 1, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  const errs = []; page.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
  await page.goto(`${base}/es/villa`, { waitUntil: "networkidle" });
  const btnOpen = page.locator('[data-chapter-open-button="organise"]');
  await btnOpen.scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
  if (mobile) await btnOpen.tap(); else await btnOpen.click();
  await page.waitForTimeout(1200);
  const vis = (sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { text: el.textContent.trim().slice(0, 30), display: cs.display, w: Math.round(r.width), h: Math.round(r.height) }; }), sel);
  const labels = await vis("[data-ps-take-label]"), buttons = await vis("[data-ps-take]"), hint = await vis("[data-ps-take-hint]");
  let after = null;
  if (!mobile && buttons.some((b) => b.display !== "none")) {
    const btn = page.locator("[data-ps-take]").first(); await btn.scrollIntoViewIfNeeded(); await page.waitForTimeout(600); await btn.click(); await page.waitForTimeout(900);
    after = await page.evaluate(() => document.querySelector('[data-ps="team"]')?.getAttribute("data-daily"));
  }
  await ctx.close();
  return { vp, labels, buttons, hint, dailyAfterClick: after, errs };
};
const out = { phone390: await run({ width: 390, height: 844 }, true), desktop1440: await run({ width: 1440, height: 900 }, false) };
console.log(JSON.stringify(out, null, 1));
await browser.close();

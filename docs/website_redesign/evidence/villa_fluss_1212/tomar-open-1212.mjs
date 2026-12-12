// open "Organiza" at 390x844, then tap "Tomar": does the Daily view open? usage: node tomar-open-1212.mjs <base> <chromium|webkit>
import { chromium, webkit } from "playwright";
const base = process.argv[2]; const eng = process.argv[3] === "webkit" ? webkit : chromium;
const browser = await eng.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
const page = await ctx.newPage();
const errs = []; page.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
await page.goto(`${base}/es/villa`, { waitUntil: "networkidle" });
const btnOpen = page.locator('[data-chapter-open-button="organise"]');
await btnOpen.scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
await btnOpen.tap(); await page.waitForTimeout(1200);
const opened = await page.evaluate(() => document.querySelector("[data-chapters]")?.getAttribute("data-chapter-open"));
const n = await page.locator("[data-ps-take]").count();
if (!n) { console.log(JSON.stringify({ opened, n, errs })); await browser.close(); process.exit(0); }
const btn = page.locator("[data-ps-take]").first();
await btn.scrollIntoViewIfNeeded(); await page.waitForTimeout(1200);
const info = await btn.evaluate((el) => {
  const r = el.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const top = document.elementFromPoint(cx, cy);
  const chain = []; let p = el; while (p && p !== document.body) { const s = getComputedStyle(p); if (s.pointerEvents === "none" || s.visibility === "hidden" || s.opacity === "0" || s.display === "contents") chain.push(`${p.tagName.toLowerCase()}.${p.className?.toString().split(" ")[0]}:pe=${s.pointerEvents},vis=${s.visibility},op=${s.opacity}`); p = p.parentElement; }
  return { rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, inView: r.top >= 0 && r.bottom <= innerHeight, topTag: top?.tagName, topClass: top?.className?.toString().slice(0, 60), isSelfOrChild: top === el || el.contains(top), blockers: chain, text: el.textContent.trim().slice(0, 40), liOpacity: getComputedStyle(el.closest("li")).opacity };
});
const before = await page.evaluate(() => document.querySelector('[data-ps="team"]')?.getAttribute("data-daily"));
await page.screenshot({ path: `tomar-open-before-${process.argv[3] || "chromium"}.png` });
let tapErr = null; await btn.tap({ timeout: 5000 }).catch((e) => { tapErr = String(e).slice(0, 160); });
await page.waitForTimeout(900);
const after = await page.evaluate(() => document.querySelector('[data-ps="team"]')?.getAttribute("data-daily"));
await page.screenshot({ path: `tomar-open-after-${process.argv[3] || "chromium"}.png` });
console.log(JSON.stringify({ engine: process.argv[3] || "chromium", opened, n, info, before, tapErr, after, errs }, null, 1));
await browser.close();

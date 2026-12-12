// 12.12. preview 2 (jank attempt): at 390x844 DPR 2 the phone fetches the 540 set while scrolling and the 810 file of the frame at rest;
// the canvas is not redrawn while nothing changed. Counts the villa-m requests per width, reads data-villa-sharp after a rest, and the
// ?ride=stills switch. usage: node sharp-1212.mjs <base>
import { chromium } from "playwright";
const base = process.argv[2];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const reqs = { 540: 0, 810: 0, 1080: 0, other: 0 };
page.on("request", (r) => { const m = r.url().match(/\/media\/villa-m\/(\d+)\//); if (m) reqs[m[1]] = (reqs[m[1]] ?? 0) + 1; else if (r.url().includes("/media/villa")) reqs.other++; });
await page.goto(`${base}/es/villa`, { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
const attrs = () => page.evaluate(() => { const el = document.querySelector("[data-villa-stage]"); const o = {}; for (const a of el.attributes) if (a.name.startsWith("data-villa")) o[a.name] = a.value; return o; });
const atRest0 = await attrs();
const afterLoad = { ...reqs };
// a scrub: 40 steps of 120 px, 60 ms apart (moving), then rest 700 ms
for (let i = 1; i <= 40; i++) { await page.evaluate((y) => scrollTo(0, y), i * 120); await page.waitForTimeout(60); }
const moving = { ...reqs, attrs: await attrs() };
await page.waitForTimeout(700);
const rest = { ...reqs, attrs: await attrs() };
// ?ride=stills
const page2 = await ctx.newPage();
await page2.goto(`${base}/es/villa?ride=stills`, { waitUntil: "networkidle" });
await page2.waitForTimeout(1500);
const stills = await page2.evaluate(() => { const el = document.querySelector("[data-villa-stage]"); return { ride: el.getAttribute("data-villa-ride"), mode: el.getAttribute("data-villa-mode"), stop: el.getAttribute("data-villa-stop"), drawn: el.getAttribute("data-villa-drawn") }; });
console.log(JSON.stringify({ atRest0, afterLoad, moving, rest, stills }, null, 1));
await browser.close();

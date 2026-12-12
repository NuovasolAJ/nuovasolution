// Preview 5 checks (12.12.): (1) `?ride=x2,probe` draws the half-step TEST files inside the leg 189–219 and the normal set outside;
// (2) a page whose requestAnimationFrame fires every 33 ms (the iPhone in low-power mode) is recognised as 30 Hz while scrolling and the
// dpr15 tier draws at 1 instead of 1.5; (3) `blend` is no switch any more (flag ignored, renderer line without it); (4) no page errors.
// Usage: MSYS_NO_PATHCONV=1 node ./ride-flags5-1212.mjs http://127.0.0.1:3189 <outDir>
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const base = process.argv[2] || "http://127.0.0.1:3189";
const outDir = process.argv[3] || "C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad";
const browser = await chromium.launch();
const out = { base, build: null, checks: {} };
const stage = (p) => p.evaluate(() => { const el = document.querySelector("[data-villa-stage]"); const o = {}; for (const a of el.getAttributeNames()) if (a.startsWith("data-villa")) o[a] = el.getAttribute(a); o.hud = document.querySelector("[data-villa-probe]")?.textContent ?? ""; o.canvas = [...document.querySelectorAll("canvas.villa-canvas")].map((c) => `${c.width}x${c.height}${c.hasAttribute("data-villa-gl") ? " gl" : ""}${getComputedStyle(c).display === "none" ? " hidden" : ""}`); return o; });
const scrollTo = async (p, y) => { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(400); };
const ctxOpts = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "es-ES" };

// (1) x2 test leg
{
  const ctx = await browser.newContext(ctxOpts); const page = await ctx.newPage(); const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  const requested = new Set(); page.on("request", (r) => { const u = r.url(); if (u.includes("/media/villa")) requested.add(u.replace(base, "")); });
  await page.goto(`${base}/es/villa?ride=x2,probe`, { waitUntil: "networkidle" });
  out.build = await page.evaluate(() => fetch("/api/build").then((r) => r.json()).catch(() => null));
  // find the scroll y where the frame is ~200 (inside the leg): scan the page
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  let yIn = null, yOut = null;
  for (let y = 0; y < H; y += 200) {
    await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(60);
    const f = Number(await page.evaluate(() => document.querySelector("[data-villa-stage]").getAttribute("data-villa-frame")));
    if (yIn === null && f >= 195 && f <= 212) yIn = y;
    if (yOut === null && f >= 150 && f <= 160) yOut = y;
    if (yIn !== null && yOut !== null) break;
  }
  const rows = [];
  for (const [name, y] of [["out", yOut], ["in", yIn], ["in+40", yIn + 40], ["in+80", yIn + 80]]) {
    await scrollTo(page, y); await page.waitForTimeout(900);
    const s = await stage(page); rows.push({ name, y, frame: s["data-villa-frame"], drawn: s["data-villa-drawn"], sharp: s["data-villa-sharp"], file: (s.hud.match(/file ([^\n·]+)/) || [])[1], rate: s["data-villa-rate"] });
  }
  await page.screenshot({ path: join(outDir, "gGRw-x2-leg-390.png") });
  const x2files = [...requested].filter((u) => u.includes("villa-m-x2test"));
  out.checks.x2 = { rows, x2Requested: x2files.length, x2Sample: x2files.slice(0, 4), errors, pass: errors.length === 0 && rows.some((r) => r.name.startsWith("in") && /^x2test\//.test(r.file ?? "") === false && (r.file ?? "").startsWith("540/f-0") === false) };
  // the pass is decided below from the file names (x2 files are named by their own folder in the HUD)
  out.checks.x2.pass = errors.length === 0 && rows.filter((r) => r.name.startsWith("in")).every((r) => /x2test|^(540|810|1080)\/f-0(0[1-9]|[1-5]\d|6[01]) /.test(r.file ?? "") || (r.file ?? "").includes("x2test")) && (rows[0].file ?? "").match(/f-15\d/);
  await ctx.close();
}
// (2) 30 Hz page
{
  const ctx = await browser.newContext(ctxOpts); const page = await ctx.newPage(); const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await page.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); let last = 0; window.requestAnimationFrame = (cb) => raf((t) => { const wait = Math.max(0, 33 - (performance.now() - last)); setTimeout(() => { last = performance.now(); cb(last); }, wait); }); });
  await page.goto(`${base}/es/villa?ride=dpr15,probe`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const before = await stage(page);
  // scroll steadily for 1.5 s and read the canvas size while moving, then the rate attribute
  const during = await page.evaluate(async () => {
    const el = document.querySelector("[data-villa-stage]"); const sizes = new Set(); const rates = new Set();
    const t0 = performance.now(); let last = t0;
    await new Promise((res) => { const step = () => { const now = performance.now(); scrollBy(0, (now - last) * 0.8); last = now; sizes.add(document.querySelector("canvas.villa-canvas").width); rates.add(el.getAttribute("data-villa-rate")); if (now - t0 < 2500) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
    return { sizes: [...sizes], rates: [...rates], hud: document.querySelector("[data-villa-probe]")?.textContent ?? "" };
  });
  await page.waitForTimeout(700);
  const after = await stage(page);
  out.checks.rate30 = { rateBefore: before["data-villa-rate"], ratesDuring: during.rates, canvasWidthsDuring: during.sizes, rateAfter: after["data-villa-rate"], canvasAtRest: after.canvas, hudDuring: during.hud, errors, pass: during.rates.includes("30") && during.sizes.includes(390) && errors.length === 0 };
  await ctx.close();
}
// (3) blend is no switch; dpr15 and vel still work at 60 Hz
{
  const ctx = await browser.newContext(ctxOpts); const page = await ctx.newPage(); const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await page.goto(`${base}/es/villa?ride=vel,gl,blend,probe`, { waitUntil: "networkidle" }); await page.waitForTimeout(800);
  const src = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter(Boolean));
  const s = await stage(page);
  const during = await page.evaluate(async () => { const sizes = new Set(); const t0 = performance.now(); let last = t0; await new Promise((res) => { const step = () => { const now = performance.now(); scrollBy(0, (now - last) * 1.6); last = now; sizes.add(document.querySelector("canvas[data-villa-gl]")?.width ?? document.querySelector("canvas.villa-canvas").width); if (now - t0 < 1500) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); }); return [...sizes]; });
  await page.waitForTimeout(700); const rest = await stage(page);
  out.checks.noBlend = { renderer: s["data-villa-renderer"], hudFlags: (rest.hud.match(/flags [^\n]+/) || [])[0], glCanvasWidthsDuringFastScrub: during, canvasAtRest: rest.canvas, errors, pass: s["data-villa-renderer"] === "gl" && during.includes(390) && rest.canvas.some((c) => c.startsWith("780x")) && errors.length === 0 };
  await ctx.close();
}
await browser.close();
const file = join(outDir, "gGRw_66LpYkMERmxwT0mn-ride-flags5.json");
writeFileSync(file, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ x2: { pass: out.checks.x2.pass, rows: out.checks.x2.rows, x2Requested: out.checks.x2.x2Requested }, rate30: { pass: out.checks.rate30.pass, rates: out.checks.rate30.ratesDuring, widths: out.checks.rate30.canvasWidthsDuring, rest: out.checks.rate30.canvasAtRest }, noBlend: { pass: out.checks.noBlend.pass, renderer: out.checks.noBlend.renderer, during: out.checks.noBlend.glCanvasWidthsDuringFastScrub, rest: out.checks.noBlend.canvasAtRest } }, null, 1));
console.log(file);

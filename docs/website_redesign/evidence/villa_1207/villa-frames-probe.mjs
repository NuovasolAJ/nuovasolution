// Redesign — what the ride loads with the real frames (07.12.): which width, how many frame requests and bytes at the first paint,
// after a slow ride down the whole page, and after the way back; failed loads; stills mode under reduced motion loads only the stops.
// usage: node villa-frames-probe.mjs <base> <outFile>
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const [base, outFile] = process.argv.slice(2);
const root = base.replace(/\/$/, "");
const out = [];
const log = (s) => { out.push(s); console.log(s); };

const run = async () => {
  const browser = await chromium.launch();
  for (const [label, vp, dpr, reduce] of [["d1366", { width: 1366, height: 768 }, 1, false], ["d1920", { width: 1920, height: 1080 }, 1, false], ["m390", { width: 390, height: 844 }, 3, false], ["d1366-reduced", { width: 1366, height: 768 }, 1, true]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dpr, reducedMotion: reduce ? "reduce" : "no-preference", isMobile: vp.width < 600, hasTouch: vp.width < 600, locale: "es-ES" });
    const page = await ctx.newPage();
    const hits = []; // { url, status, bytes }
    page.on("response", async (r) => {
      const u = r.url();
      if (!u.includes("/media/villa/")) return;
      let bytes = 0;
      try { bytes = (await r.body()).length; } catch { bytes = Number(r.headers()["content-length"] || 0); }
      hits.push({ url: u, status: r.status(), bytes });
    });
    const stat = (list) => {
      const widths = {};
      for (const h of list) { const m = h.url.match(/\/media\/villa\/(\d+)\//); const w = m ? m[1] : "?"; widths[w] = (widths[w] || 0) + 1; }
      return `${list.length} req, ${(list.reduce((n, h) => n + h.bytes, 0) / 1024).toFixed(0)} kB, widths ${JSON.stringify(widths)}, non-200 ${list.filter((h) => h.status !== 200).length}`;
    };
    await page.goto(`${root}/es/villa`, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForTimeout(1500);
    const st = async () => page.evaluate(() => { const s = document.querySelector("[data-villa-stage]"); return { mode: s?.getAttribute("data-villa-mode"), stop: s?.getAttribute("data-villa-stop"), frame: s?.getAttribute("data-villa-frame"), failed: s?.getAttribute("data-villa-failed") }; });
    const s0 = await st();
    log(`${label} (dpr ${dpr}${reduce ? ", reduced" : ""})  first paint: mode=${s0.mode} stop=${s0.stop} frame=${s0.frame} — ${stat(hits)}`);
    const n0 = hits.length;
    // a slow ride down: 120 px steps, 60 ms each
    const total = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    for (let y = 0; y <= total; y += 120) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(60); }
    // end exactly at the bottom: the document grows while the ride passes the content-visibility sections, so the height is read again here
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight - window.innerHeight));
    await page.waitForTimeout(2500);
    const s1 = await st();
    log(`  after the ride down (${Math.ceil(total / 120)} steps): stop=${s1.stop} frame=${s1.frame} failed=${s1.failed ?? 0} — new ${stat(hits.slice(n0))} — cumulative ${stat(hits)}`);
    const n1 = hits.length;
    for (let y = total; y >= 0; y -= 120) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(60); }
    await page.waitForTimeout(2500);
    const s2 = await st();
    log(`  after the way back: stop=${s2.stop} frame=${s2.frame} failed=${s2.failed ?? 0} — new ${stat(hits.slice(n1))} (frames kept are not re-requested; the window beyond the kept set is)`);
    const dup = hits.length - new Set(hits.map((h) => h.url)).size;
    log(`  distinct frames ${new Set(hits.map((h) => h.url)).size}, repeated requests ${dup}`);
    await ctx.close();
  }
  await browser.close();
  writeFileSync(outFile, out.join("\n") + "\n", "utf8");
};
run().catch((e) => { console.error(e); process.exit(1); });

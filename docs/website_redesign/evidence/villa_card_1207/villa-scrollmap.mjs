// Redesign 07.12. — where does the door open today? scroll y -> stop/frame/t at 1366×768 and 390×844, plus phone stills at four stops.
// usage: node villa-scrollmap.mjs <base> <outDir>
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, outDir] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const browser = await chromium.launch();
for (const vp of [{ width: 1366, height: 768, tag: "1366" }, { width: 390, height: 844, tag: "390", mobile: true }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
  const page = await ctx.newPage();
  await page.goto(`${base.replace(/\/$/, "")}/es/villa`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1000);
  const st = () => page.evaluate(() => { const v = document.querySelector(".villa"); const hf = document.querySelector(".hf")?.getBoundingClientRect(); return { stop: v?.getAttribute("data-villa-stop"), frame: Number(v?.getAttribute("data-villa-frame")), t: Number(v?.getAttribute("data-villa-t")), heroBottom: hf ? Math.round(hf.bottom + scrollY) : null }; });
  const s0 = await st();
  say(`[${vp.tag}] hero bottom (document y) = ${s0.heroBottom}; scrollHeight = ${await page.evaluate(() => document.documentElement.scrollHeight)}`);
  let last = "";
  const firsts = {};
  for (let y = 0; y <= 12000; y += 40) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(16);
    const s = await st();
    const key = `${s.stop}|${s.frame}`;
    if (key !== last) { last = key; if (s.frame >= 2 && !firsts.moveFront) firsts.moveFront = y; if (s.stop === "door" && !firsts.door) firsts.door = y; if (s.frame >= 29 && !firsts.doorOpening) firsts.doorOpening = y; if (s.stop === "hall" && !firsts.hall) firsts.hall = y; if (s.frame >= 62 && !firsts.inside) firsts.inside = y; }
    if (s.stop === "hall" && s.t <= 0 && firsts.hall && y > firsts.hall + 200) break;
  }
  say(`[${vp.tag}] first frame > 1 (camera starts moving) at y=${firsts.moveFront}; door stop (frame 22) at y=${firsts.door}; door opening frames (>=29) at y=${firsts.doorOpening}; hall stop (frame 62) at y=${firsts.hall}; hero height = ${s0.heroBottom}`);
  if (vp.mobile) {
    const stopAt = async (key) => { for (let y = 0; y < 40000; y += 60) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); const s = await st(); if (s.stop === key && s.t <= 0) { await page.waitForTimeout(1200); return y; } } return -1; };
    for (const [i, key] of ["front", "hall", "room", "pool", "bird"].entries()) {
      const y = await stopAt(key);
      const r = await page.evaluate(() => { const r = document.querySelector("[data-villa-rail]"); if (!r) return null; const b = r.getBoundingClientRect(); const cs = getComputedStyle(r); return { w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top), visible: cs.visibility !== "hidden" && Number(cs.opacity) > 0.01, cover: Math.round((b.width * b.height) / (innerWidth * innerHeight) * 1000) / 10 }; });
      const f = `handy-390-heute-${i + 1}-${key}.png`;
      await page.screenshot({ path: join(outDir, f), fullPage: false });
      say(`[390] ${key} y=${y} rail=${JSON.stringify(r)} -> ${f}`);
    }
  }
  await ctx.close();
}
await browser.close();
writeFileSync(join(outDir, "scrollmap.txt"), out.join("\n") + "\n", "utf8");

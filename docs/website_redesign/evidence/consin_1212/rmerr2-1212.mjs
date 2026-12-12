import { chromium } from "playwright";
const base = process.argv[2]; const b = await chromium.launch(); const out = [];
for (const [url, w, rm] of [["/es/villa", 1440, "reduce"], ["/es/villa", 390, "reduce"], ["/es", 1440, "reduce"], ["/es/example-report", 390, "reduce"], ["/es/villa", 390, "no-preference"]]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: rm }); const p = await c.newPage(); const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 80)));
  await p.goto(base + url, { waitUntil: "networkidle" }); await p.waitForTimeout(900);
  const r = await p.evaluate(() => ({ cls: document.documentElement.className.includes(" js") || document.documentElement.classList.contains("js"), closeOther: [...document.querySelectorAll(".cmpb-close-text")].length, storyBlocks: document.querySelectorAll("[data-compare-story]").length, villaMode: document.querySelector("[data-villa-stage]")?.getAttribute("data-villa-mode") ?? null }));
  out.push({ url, w, rm, errors: errs.length, ...r }); await c.close();
}
await b.close(); console.log(JSON.stringify(out));

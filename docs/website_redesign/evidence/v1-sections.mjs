// The owner's decision of 30.11. (V-1 = A): one picture per section of the 100 % version, ES and EN, desktop 1366×768 and phone 390×844,
// plus one stitched sheet per locale and window. Preview furniture (env marker, switches) removed before each shot. The demonstration is
// shown with the finished task (the hero's task button pressed), the areas with "Crece" opened as the detail buttons promise.
// Usage: node v1-sections.mjs <base> <outDir>
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const base = process.argv[2] ?? "http://localhost:3180";
const out = process.argv[3];
mkdirSync(out, { recursive: true });
const STOPS = [
  ["01-hero", ".hf", "start"], ["02-pain", "#pain", "start"], ["03-demo", "#demo", "start"], ["04-functions", "#functions", "start"],
  ["05-tasks", "#strengths", "start"], ["06-day", ".at-day", "center"], ["07-report", "#report", "start"], ["08-compare", "[data-compare-block]", "start"],
  ["09-plans", "#plans", "start"], ["10-faq", "#faq", "start"], ["11-closing", ".closing-panel", "start"], ["12-footer", "footer", "end"],
];
const b = await chromium.launch();
const index = [];
for (const [w, h, name] of [[1366, 768, "desktop-1366"], [390, 844, "phone-390"]]) for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 }); const p = await ctx.newPage();
  await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForFunction(() => document.readyState === "complete" && !!window.__next_f); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove()));
  const build = await (await p.request.get(`${base}/api/build`)).text().catch(() => "");
  const shots = [];
  for (const [key, sel, block] of STOPS) {
    const ok = await p.evaluate(([sel, block]) => { const e = document.querySelector(sel); if (!e) return false; e.scrollIntoView({ block, behavior: "auto" }); if (block === "start") window.scrollBy(0, -72); return true; }, [sel, block]);
    if (!ok) { index.push(`${name} ${locale} ${key}: section not found (${sel})`); continue; }
    if (key === "03-demo") { await p.evaluate(() => document.querySelector("[data-hero-cta='task']")?.click()); await p.waitForTimeout(600); await p.evaluate(() => { document.querySelector("#demo").scrollIntoView({ block: "start" }); window.scrollBy(0, -72); }); }
    if (key === "04-functions") { await p.evaluate(() => document.querySelector("[data-task-action='reactivar']")?.click()); await p.waitForTimeout(1200); await p.evaluate(() => { document.querySelector("#functions").scrollIntoView({ block: "start" }); window.scrollBy(0, -72); }); }
    await p.waitForTimeout(900);
    // RV6 (30.11.): a block that rises into view (whileInView, amount 0.12) can still be at opacity 0 when the stop leaves only its top
    // in the window (the plans table at 1366 × 768). If anything in the window is still hidden, the visitor's own motion is imitated
    // once — 400 px down, back up — and the shot waits for the rise; the frame itself stays the stop's.
    const hidden = () => p.evaluate(() => [...document.querySelectorAll("[style*='opacity']")].some((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).opacity === "0"; }));
    if (await hidden()) { await p.evaluate(() => window.scrollBy(0, 400)); await p.waitForTimeout(400); await p.evaluate(() => window.scrollBy(0, -400)); await p.waitForTimeout(1200); index.push(`${name} ${locale} ${key}: nudged (a hidden block in the window; still hidden after: ${await hidden()})`); }
    const file = `${name}-${locale}-${key}.png`;
    const png = await p.screenshot(); writeFileSync(`${out}/${file}`, png); shots.push({ key, b64: png.toString("base64") });
    index.push(`${name} ${locale} ${key}: ${file}`);
  }
  const sheet = await p.evaluate(async ({ shots, w, h }) => {
    const c = document.createElement("canvas"); c.width = w; c.height = (h + 12) * shots.length; const g = c.getContext("2d"); g.fillStyle = "#1a1917"; g.fillRect(0, 0, c.width, c.height);
    let y = 0; for (const s of shots) { const img = new Image(); img.src = "data:image/png;base64," + s.b64; await img.decode(); g.drawImage(img, 0, y); y += h + 12; }
    return c.toDataURL("image/png").split(",")[1];
  }, { shots, w, h });
  writeFileSync(`${out}/${name}-${locale}-sheet.png`, Buffer.from(sheet, "base64"));
  index.push(`${name} ${locale} sheet: ${name}-${locale}-sheet.png (build ${build})`);
  await ctx.close();
}
await b.close();
writeFileSync(`${out}/INDEX.txt`, index.join("\n") + "\n");
console.log(index.join("\n"));

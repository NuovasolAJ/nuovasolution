// Redesign — one still per card stop (hall, room, balcony, pool) per rail variant, 1366×768, for the owner's decision (Audit 07.12. 16:27).
// usage: node villa-stops-stills.mjs <base> <outDir> <mode>   mode = c | a | b | ab  (forced on the built page; the build ships all four CSS modes)
// Also one still between hall and stairs (t ≈ 0.5) so the "between stops" behaviour is in the set.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [base, outDir, mode] = process.argv.slice(2);
if (!base || !outDir || !mode) { console.error("usage: node villa-stops-stills.mjs <base> <outDir> <mode>"); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(`${base.replace(/\/$/, "")}/es/villa`, { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(800);
// keep the forced mode even when React re-renders the aside
await page.evaluate((m) => {
  const apply = () => { const r = document.querySelector("[data-villa-rail]"); if (r && r.getAttribute("data-rail-mode") !== m) r.setAttribute("data-rail-mode", m); };
  apply();
  new MutationObserver(apply).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-rail-mode"], childList: true });
}, mode);
const state = () => page.evaluate(() => ({ stop: document.querySelector(".villa")?.getAttribute("data-villa-stop"), t: Number(document.querySelector(".villa")?.getAttribute("data-villa-t")), held: document.querySelector(".villa")?.getAttribute("data-villa-held") }));
const stopAt = async (key) => {
  for (let y = 0; y < 40000; y += 60) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(16);
    const s = await state();
    if (s.stop === key && s.t <= 0) { await page.waitForTimeout(1200); return y; }
  }
  throw new Error(`stop ${key} not reached`);
};
const measure = async () => page.evaluate(() => {
  const r = document.querySelector("[data-villa-rail]"); if (!r) return { rail: "none" };
  const cs = getComputedStyle(r), b = r.getBoundingClientRect();
  const visible = cs.visibility !== "hidden" && Number(cs.opacity) > 0.01;
  const cards = r.querySelector(".vr-cards"); const cardsShown = cards ? getComputedStyle(cards).display !== "none" : false;
  const cover = visible ? Math.round((b.width * b.height) / (innerWidth * innerHeight) * 1000) / 10 : 0;
  return { mode: r.getAttribute("data-rail-mode"), held: r.getAttribute("data-rail-held"), stop: document.querySelector(".villa")?.getAttribute("data-villa-stop"), frame: document.querySelector(".villa")?.getAttribute("data-villa-frame"), visible, cardsShown, w: Math.round(b.width), h: Math.round(b.height), coverPct: cover };
});
const names = { hall: "halle", room: "zimmer", balcony: "balkon", pool: "pool" };
let i = 0;
for (const key of ["hall", "room", "balcony", "pool"]) {
  const y = await stopAt(key);
  i++;
  const m = await measure();
  const file = `karte-${mode}-${i}-${names[key]}-1366.png`;
  await page.screenshot({ path: join(outDir, file), fullPage: false });
  say(`${mode} ${key} y=${y}: ${JSON.stringify(m)} -> ${file}`);
  if (key === "hall") {
    // between hall and stairs: the first y where the ride has moved (t ≥ 0.45)
    for (let yy = y; yy < y + 6000; yy += 20) {
      await page.evaluate((v) => window.scrollTo(0, v), yy);
      await page.waitForTimeout(16);
      const s = await state();
      if (s.stop !== "hall") break;
      if (s.t >= 0.45) { await page.waitForTimeout(900); const mb = await measure(); const fb = `karte-${mode}-zwischen-halle-treppe-1366.png`; await page.screenshot({ path: join(outDir, fb), fullPage: false }); say(`${mode} between hall/stairs y=${yy}: ${JSON.stringify(mb)} -> ${fb}`); break; }
    }
  }
}
await browser.close();
writeFileSync(join(outDir, `karte-${mode}-messung.txt`), out.join("\n") + "\n", "utf8");

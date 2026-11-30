// K-15 inventory: every product view the page renders with example data — the scene surfaces in the three opened areas, the task
// cards' proofs, the demo's WhatsApp end state, and the morning brief's task block on /app/brief — one PNG each, ES, 1366 wide.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [base, out, locale = "es"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 2 }); const p = await ctx.newPage();
await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
const shoot = async (sel, name) => { const el = p.locator(sel).first(); if (!(await el.count())) { console.log("missing", sel); return; } await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(700); await el.screenshot({ path: `${out}/${name}.png` }); console.log("shot", name); };
for (const k of ["chat", "record", "match", "day"]) await shoot(`[data-task-proof='${k}']`, `task-${k}`);
for (const area of ["attend", "organise", "grow"]) {
  await p.evaluate((a) => { const btn = document.querySelector(`[data-chapter='${a}'] [data-chapter-open-button]`) || document.querySelector(`[data-chapter='${a}'] button`); btn?.click(); }, area);
  await p.waitForTimeout(1400);
  const keys = await p.evaluate(() => [...document.querySelectorAll("[data-fn-surface-inline]")].filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.getAttribute("data-fn-surface-inline")));
  for (const k of keys) await shoot(`[data-fn-surface-inline='${k}']`, `scene-${area}-${k}`);
}
// the demo on WhatsApp, run to its end
await p.evaluate(() => document.querySelector("[data-demo-tab='whatsapp']")?.click()); await p.waitForTimeout(400);
await p.evaluate(() => document.querySelector("[data-hero-cta='task']")?.click()); await p.waitForTimeout(6000);
await shoot("#demo", "demo-whatsapp-end");
await p.evaluate(() => document.querySelector("[data-demo-tab='email']")?.click()); await p.waitForTimeout(6000);
await shoot("#demo", "demo-email-end");
// the morning brief in the account area (stub session)
await p.goto(`${base}/api/bff/auth/login?stub=1&next=/${locale}/app/brief`, { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
await p.screenshot({ path: `${out}/app-brief-full.png`, fullPage: true }); console.log("shot app-brief-full", p.url());
await b.close();

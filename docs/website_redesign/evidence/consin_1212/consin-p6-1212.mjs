// Preview 6: the new "Sin / Con NuovaSolution" block on the live build — one picture 390 and one 1440 (ES) of the block on /es/villa,
// the line count of every night step at 390 (Copy d61189a: no line longer than 47 characters, so two lines at 390 — counted, not
// rendered; this renders), text of the block, and the same block on /es/example-report. Usage: node ./consin-p6-1212.mjs <base> <outDir> <build>
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const base = process.argv[2] || "http://127.0.0.1:3191";
const out = process.argv[3] || "C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad/consin-1212/p6";
const build = process.argv[4] || "build";
const browser = await chromium.launch();
const res = { base, build, pages: [] };
for (const [path, w, h, dpr] of [["/es/villa", 390, 844, 2], ["/es/villa", 1440, 900, 1], ["/es/example-report", 390, 844, 2], ["/en/villa", 390, 844, 2]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, locale: "es-ES" });
  const page = await ctx.newPage(); const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await page.goto(`${base}${path}?ride=stills`, { waitUntil: "networkidle" });
  const block = page.locator("[data-compare-story]").first();
  const count = await block.count();
  if (!count) { res.pages.push({ path, w, count: 0, errors }); await ctx.close(); continue; }
  await block.scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
  await page.evaluate(() => { for (const el of document.querySelectorAll("body *")) { const cs = getComputedStyle(el); if ((cs.position === "fixed" || cs.position === "sticky") && !el.closest("[data-compare-story]")) el.style.visibility = "hidden"; } });
  const info = await block.evaluate((el) => {
    const steps = [...el.querySelectorAll(".cmps-step")].map((s) => { const t = s.querySelector(".cmps-text"); const inner = t.querySelector(".cmps-chip") ?? t; const lh = parseFloat(getComputedStyle(inner).lineHeight); const r = inner.getBoundingClientRect(); const pad = inner.classList.contains("cmps-chip") ? 18 : 0; return { text: t.textContent.trim(), lines: Math.round((r.height - pad) / lh), chars: t.textContent.trim().length }; });
    const marks = [...el.querySelectorAll(".cmps-chip .cmps-mark, .cmps-dot .cmps-mark, .cmps-v .cmps-mark")].map((m) => Math.round(m.getBoundingClientRect().width));
    const sides = [...el.querySelectorAll("[data-compare-side]")].map((a) => ({ side: a.getAttribute("data-compare-side"), x: Math.round(a.getBoundingClientRect().left), y: Math.round(a.getBoundingClientRect().top + scrollY), w: Math.round(a.getBoundingClientRect().width) }));
    return { steps, marks: [...new Set(marks)], sides, text: el.innerText.replace(/\s+/g, " ").trim(), overflow: el.scrollWidth > el.clientWidth + 1 };
  });
  const file = join(out, `${build}-consin-p6-${path.replace(/\//g, "_").slice(1)}-${w}.png`);
  await block.screenshot({ path: file });
  res.pages.push({ path, w, count, file, errors, ...info });
  await ctx.close();
}
await browser.close();
writeFileSync(join(out, `${build}-consin-p6.json`), JSON.stringify(res, null, 1));
for (const p of res.pages) console.log(p.path, p.w, "blocks", p.count, "errors", p.errors.length, "marks", JSON.stringify(p.marks), "overflow", p.overflow, "\n  sides", JSON.stringify(p.sides), "\n  steps>2 lines:", (p.steps ?? []).filter((s) => s.lines > 2).map((s) => `${s.lines}: ${s.text}`).join(" | ") || "none", "\n  lines:", (p.steps ?? []).map((s) => s.lines).join(","));

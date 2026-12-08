// Redesign 08.12. — the F94 bundle on branch f94_bundle (Daily's patch 46f64d74 + Copy's W-1 + W-4), local stub production build.
// Clauses, each able to fail (the base build 1251ca6 answers NEIN to W-1 and W-4 by construction):
//  W-1  empty week (neither tasks_open nor open actions): the "next" figure reads "No medido"/"Not measured", carries NO line, and the
//       open-actions box says the no-data sentence (data-report-open-state="no-data"); the example week still reads 2 / "2 cosas…" / "empty".
//  W-4  the demonstration label is the new wording and no longer names the home page's example week.
//  D-1  Daily: a login without an agency (stub cookie nuova_stub_registered=0) is sent to /onboarding from /app/reports and /app/reports/email.
//  D-2  Daily: with an agency, /app/reports renders the report (no error box) — the page no longer depends on the onboarding operations.
//  D-3  without a session cookie /app/reports goes to the login.
// usage: node f94-bundle-probe.mjs <base> <outDir>
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, outDir] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const root = base.replace(/\/$/, "");
const out = [];
const log = (s) => { out.push(s); console.log(s); };
let findings = 0;
const NO_DATA = { es: "No tenemos datos de tareas pendientes de esta semana.", en: "We have no data on open tasks for this week." };
const DEMO = { es: "Datos de demostración. No son datos de ninguna agencia.", en: "Demonstration data. Not any agency's data." };
const NM = { es: "No medido", en: "Not measured" };
const browser = await chromium.launch();
for (const locale of ["es", "en"]) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.addCookies([{ name: "nuova_session", value: "stub", url: root }, { name: "nuova_stub_case", value: "1", url: root }]);
  const page = await ctx.newPage();
  for (const v of ["growth", "growth-empty"]) {
    const r = await page.goto(`${root}/${locale}/app/reports?stub=${v}`, { waitUntil: "networkidle", timeout: 60000 });
    const d = await page.evaluate(() => {
      const next = document.querySelector("[data-report-key='next']");
      const dds = next ? [...next.querySelectorAll("dd")] : [];
      return {
        state: document.querySelector("[data-reports-state]")?.getAttribute("data-reports-state"),
        nextValue: dds[0]?.textContent?.trim() ?? null, nextLine: dds[1]?.textContent?.replace(/\s+/g, " ").trim() ?? null, nextDds: dds.length,
        openState: document.querySelector("[data-report-open-state]")?.getAttribute("data-report-open-state") ?? null,
        openText: document.querySelector("[data-report-open-state]")?.textContent?.trim() ?? null,
        openItems: document.querySelectorAll("[data-report-open] li").length,
        demo: document.querySelector("[data-report-demo]")?.textContent?.trim() ?? null,
        error: !!document.querySelector("[data-reports-state='error'], [data-reports-problem]"),
        text: document.body.innerText.replace(/\s+/g, " "),
      };
    });
    const bad = [];
    if (r.status() !== 200 || d.state !== "report" || d.error) bad.push(`D-2 state ${r.status()} ${d.state} error=${d.error}`);
    if (v.endsWith("empty")) {
      if (d.nextValue !== NM[locale]) bad.push(`W-1 next value "${d.nextValue}"`);
      if (d.nextLine) bad.push(`W-1 next line present "${d.nextLine}"`);
      if (d.openState !== "no-data" || d.openText !== NO_DATA[locale]) bad.push(`W-1 open box ${d.openState} "${d.openText}"`);
      if (/\b0 cosas|\b0 things|Nada pendiente|Nothing open/.test(d.text)) bad.push(`W-1 a zero or "nothing open" is on the page`);
    } else {
      if (d.nextValue !== "2") bad.push(`next value "${d.nextValue}" (example week has tasks_open 2)`);
      if (!/^2 /.test(d.nextLine ?? "")) bad.push(`next line "${d.nextLine}"`);
      if (d.openItems !== 2 || d.openState !== null) bad.push(`open list ${d.openItems} items, state ${d.openState}`);
    }
    if (d.demo !== DEMO[locale]) bad.push(`W-4 demo label "${d.demo}"`);
    if (/página de inicio|home page example/.test(d.text)) bad.push(`W-4 old wording still on the page`);
    findings += bad.length;
    log(`${locale} ${v.padEnd(12)} next="${d.nextValue}" line="${d.nextLine ?? "-"}" open=${d.openState ?? "list"}(${d.openItems}) demo="${d.demo}" -> ${bad.length ? "NEIN " + bad.join("; ") : "JA"}`);
    await page.screenshot({ path: join(outDir, `f94b-report-${locale}-${v}.png`), fullPage: true });
  }
  // D-1: no agency -> onboarding, from both pages
  await ctx.addCookies([{ name: "nuova_stub_registered", value: "0", url: root }]);
  for (const path of ["/app/reports", "/app/reports/email"]) {
    const r = await page.goto(`${root}/${locale}${path}?stub=growth`, { waitUntil: "networkidle", timeout: 60000 });
    const u = new URL(page.url()).pathname;
    const ok = r.status() === 200 && u === `/${locale}/onboarding`;
    if (!ok) findings++;
    log(`${locale} D-1 ${path} without agency -> ${u} ${r.status()} ${ok ? "JA" : "NEIN"}`);
  }
  await ctx.close();
  // D-3: no session at all
  const ctx2 = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const p2 = await ctx2.newPage();
  await p2.goto(`${root}/${locale}/app/reports`, { waitUntil: "networkidle", timeout: 60000 });
  const u2 = new URL(p2.url()).pathname;
  const ok2 = /\/login$/.test(u2);
  if (!ok2) findings++;
  log(`${locale} D-3 no session -> ${u2} ${ok2 ? "JA" : "NEIN"}`);
  await ctx2.close();
}
await browser.close();
log(`\nfindings: ${findings}`);
writeFileSync(join(outDir, "f94-bundle-probe.txt"), out.join("\n") + "\n", "utf8");
process.exit(findings ? 1 : 0);

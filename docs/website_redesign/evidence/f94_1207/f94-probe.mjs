// Redesign — F94 (Audit 49ea40af, 07.12.): the weekly report and the Monday email in the agency login, local stub build, three
// contexts × two languages: growth / essential / trial, each with the example week and with an empty week (nothing measured).
// Checks the three findings: (1) no "0" where nothing was measured, (2) the week ends on the Sunday, (3) no broken sentence
// ("No medido acordadas…", "canales conectados: ."). Screenshots per context. usage: node f94-probe.mjs <base> <outDir>
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [base, outDir] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const root = base.replace(/\/$/, "");
const out = [];
const log = (s) => { out.push(s); console.log(s); };
// growth-utc / growth-excl: the week's end as "2026-10-11T23:59:59Z" / "2026-10-12T00:00:00+02:00" — the fault state of F94 (2); the page must still print the Sunday
// growth-ld: last_day "2026-10-11" next to a `to` of Monday 15:00 — the named day must win over the guard (precedence check)
const VARIANTS = ["growth", "essential", "trial", "growth-empty", "essential-empty", "trial-empty", "growth-utc", "growth-excl", "growth-ld"];
let findings = 0;

const run = async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  // the stub session: any value in the session cookie signs the stub agency in (lib/contracts/server.ts hasSession)
  await ctx.addCookies([{ name: "nuova_session", value: "stub", url: root }, { name: "nuova_stub_case", value: "1", url: root }]);
  const page = await ctx.newPage();
  for (const locale of ["es", "en"]) {
    for (const v of VARIANTS) {
      const url = `${root}/${locale}/app/reports?stub=${v}`;
      const r = await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
      const data = await page.evaluate(() => {
        const q = (s) => document.querySelector(s)?.textContent?.replace(/\s+/g, " ").trim() ?? null;
        const meaning = [...document.querySelectorAll("[data-report-key]")].map((e) => ({ key: e.getAttribute("data-report-key"), value: e.querySelector("dd")?.textContent?.trim(), line: e.querySelectorAll("dd")[1]?.textContent?.replace(/\s+/g, " ").trim() }));
        const counts = [...document.querySelectorAll("[data-report-count]")].map((e) => `${e.getAttribute("data-report-count")}=${e.getAttribute("data-report-value")}`);
        return { state: document.querySelector("[data-reports-state]")?.getAttribute("data-reports-state"), plan: document.querySelector("[data-weekly-report]")?.getAttribute("data-report-plan"), meaning, period: q("[data-report-period]"), basis: q("[data-report-basis]"), basisKind: document.querySelector("[data-report-basis]")?.getAttribute("data-report-basis"), trend: document.querySelector("[data-report-trend]")?.getAttribute("data-report-trend") ?? "none", missing: q("[data-report-missing]"), counts, text: document.body.innerText.replace(/\s+/g, " ") };
      });
      const empty = v.endsWith("empty");
      const bad = [];
      if (r.status() !== 200 || data.state !== "report") bad.push(`state ${r.status()} ${data.state}`);
      const nm = locale === "es" ? "No medido" : "Not measured";
      // tolerant lookups so the probe also runs against the base build (85d14be), which lacks some of the data attributes
      const handled = data.meaning.find((m) => m.key === "handled") ?? { value: null, line: null }, chances = data.meaning.find((m) => m.key === "chances") ?? { value: null, line: null };
      if (data.period == null) data.period = ""; if (data.basis == null) data.basis = "";
      if (empty) {
        if (handled.value !== nm) bad.push(`(1) handled value "${handled.value}" not "${nm}"`);
        if (handled.line !== nm) bad.push(`(1)/(3) handled line "${handled.line}"`);
        if (chances.line !== nm) bad.push(`(3) chances line "${chances.line}"`);
        if (/:\s*\./.test(data.basis)) bad.push(`(3) basis "${data.basis}"`);
        if (!/30 nov\.? 2026 – 6 dic\.? 2026|30 Nov 2026 – 6 Dec 2026/.test(data.period)) bad.push(`(2) period "${data.period}"`);
        if (data.counts.some((c) => !c.endsWith("=null"))) bad.push(`(1) a count is not null: ${data.counts.join(" ")}`);
        if (data.trend !== "none") bad.push(`trend shown on no data: ${data.trend}`);
      } else {
        if (!/5 oct\.? 2026 – 11 oct\.? 2026|5 Oct 2026 – 11 Oct 2026/.test(data.period)) bad.push(`(2) period "${data.period}"`);
        if (handled.value !== "23") bad.push(`handled value ${handled.value}`);
        if (!/^6 /.test(chances.line ?? "") || /No medido|Not measured/.test(chances.line ?? "")) bad.push(`chances line "${chances.line}"`);
        if (data.trend !== "full") bad.push(`trend ${data.trend}`);
      }
      // (3) generic: no sentence fragment that starts or ends with the not-measured word glued to other words
      const broken = [`${nm} acordadas`, `${nm} agreed`, `${nm} recibidas`, `${nm} received`, `: .`, `de ${nm}`, `out of ${nm}`].filter((s) => data.text.includes(s));
      if (broken.length) bad.push(`(3) broken: ${broken.join(" | ")}`);
      if (bad.length) findings += bad.length;
      log(`${locale} ${v.padEnd(15)} plan=${data.plan} period="${data.period}" handled="${handled.value} / ${handled.line}" chances="${chances.line}" basis=${data.basisKind} trend=${data.trend} missing="${data.missing ?? "-"}" -> ${bad.length ? "NEIN " + bad.join("; ") : "JA"}`);
      await page.screenshot({ path: join(outDir, `f94-report-${locale}-${v}.png`), fullPage: true });
      // the Monday email for the same week
      const e = await page.goto(`${root}/${locale}/app/reports/email?stub=${v}`, { waitUntil: "networkidle", timeout: 60000 });
      const mail = await page.evaluate(() => ({ subject: document.querySelector("[data-email-subject-text]")?.getAttribute("data-email-subject-text"), text: document.querySelector("[data-weekly-email]")?.innerText.replace(/\s+/g, " ") ?? "" }));
      const mbad = [];
      if (e.status() !== 200 || !mail.text) mbad.push(`email state ${e.status()}`);
      const mbroken = [`${nm} acordadas`, `${nm} agreed`, `: .`, `( )`, `()`].filter((s) => mail.text.includes(s));
      if (mbroken.length) mbad.push(`(3) broken: ${mbroken.join(" | ")}`);
      if (empty ? !/30 nov|30 Nov/.test(mail.text) || /7 dic|7 Dec/.test(mail.text) : !/11 oct|11 Oct/.test(mail.text) || /12 oct|12 Oct/.test(mail.text)) mbad.push(`(2) email period: ${mail.text.match(/del .{0,40}|from .{0,40}/)?.[0]}`);
      if (mbad.length) findings += mbad.length;
      log(`   email subject="${mail.subject}" -> ${mbad.length ? "NEIN " + mbad.join("; ") : "JA"}`);
      await page.screenshot({ path: join(outDir, `f94-email-${locale}-${v}.png`), fullPage: true });
    }
  }
  await browser.close();
  log(`\nfindings: ${findings}`);
  writeFileSync(join(outDir, "f94-probe.txt"), out.join("\n") + "\n", "utf8");
  process.exit(findings ? 1 : 0);
};
run().catch((e) => { console.error(e); process.exit(2); });

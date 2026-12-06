// F87 + F81 + (a) + (c) probe. usage: node f87-f81-probe.mjs <base> <label> <outDir>
// F87: at 390 (and 360) the six `.at-moment` cards of `ol.at-strip` stand under each other: every card's box lies inside the viewport width
//      (left >= 0, right <= width), the strip has nothing to scroll (scrollWidth == clientWidth), 6 cards; ES/EN on / and on /rundgang.
// F81: /signup -> /contact (ES/EN), /login has no "create account" link, /trial -> the request form.
// (a): entry.small on the home reads the Gmail-only line; FAQ Q-20 answer (opened by click) reads Copy's text ES/EN.
// (c): /packages renders neither [data-plans-pilot-line] nor [data-plans-pilot-line-phone]; the home renders both.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, label, outDir] = process.argv.slice(2);
if (!base || !label || !outDir) { console.error("usage: node f87-f81-probe.mjs <base> <label> <outDir>"); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const root = base.replace(/\/$/, "");
const lines = [];
const say = (s) => { lines.push(s); console.log(s); };
const run = async () => {
  const browser = await chromium.launch();
  for (const locale of ["es", "en"]) {
    // F87
    for (const w of [360, 390]) {
      for (const route of ["", "/rundgang"]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
        const p = await ctx.newPage();
        await p.goto(`${root}/${locale}${route}`, { waitUntil: "networkidle" });
        await p.evaluate(() => document.querySelector(".at-strip")?.scrollIntoView({ block: "start" })); await p.waitForTimeout(600);
        const r = await p.evaluate((vw) => {
          const strip = document.querySelector(".at-day-k15 .at-strip"); if (!strip) return { found: false };
          const cards = [...strip.querySelectorAll(".at-moment")].map((c) => { const b = c.getBoundingClientRect(); return { l: Math.round(b.left), r: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height) }; });
          const cs = getComputedStyle(strip);
          return { found: true, n: cards.length, display: cs.display, overflowX: cs.overflowX, scrollW: strip.scrollWidth, clientW: strip.clientWidth, allInside: cards.every((c) => c.l >= 0 && c.r <= vw), cards };
        }, w);
        const ok = r.found && r.n === 6 && r.allInside && r.scrollW === r.clientW && r.display === "grid";
        say(`F87 ${label} ${locale} ${w} ${route || "/"}: ${ok ? "JA" : "NEIN"} ${JSON.stringify(r)}`);
        // F87-4: 0 px page overflow at four scroll positions; F87-7: no tap target < 44 px and no font < 12 px inside the cards; F87-3: order + texts
        const extra = await p.evaluate(async (vw) => {
          const h = document.documentElement.scrollHeight; const over = [];
          for (const f of [0, 0.33, 0.66, 1]) { window.scrollTo(0, Math.floor((h - innerHeight) * f)); await new Promise((r) => setTimeout(r, 120)); over.push(document.documentElement.scrollWidth - vw); }
          const cards = [...document.querySelectorAll(".at-day-k15 .at-moment")];
          const taps = cards.flatMap((c) => [...c.querySelectorAll("a,button,[role=button],input,summary")]).map((e) => { const b = e.getBoundingClientRect(); return Math.round(Math.min(b.width, b.height)); });
          const fonts = cards.flatMap((c) => [...c.querySelectorAll("*")]).filter((e) => e.textContent.trim()).map((e) => parseFloat(getComputedStyle(e).fontSize));
          const texts = cards.map((c) => c.textContent.replace(/\s+/g, " ").trim());
          return { overflowAtFour: over, tapTargets: taps, minTap: taps.length ? Math.min(...taps) : null, minFont: Math.min(...fonts), texts };
        }, w);
        say(`F87-4/7/3 ${label} ${locale} ${w} ${route || "/"}: overflow=${JSON.stringify(extra.overflowAtFour)} taps=${extra.tapTargets.length} minTap=${extra.minTap} minFont=${extra.minFont} texts=${JSON.stringify(extra.texts)}`);
        if (route === "" && w === 390) await p.screenshot({ path: join(outDir, `f87-${label}-${locale}-390.png`), fullPage: false });
        await ctx.close();
      }
    }
    // F87-6: the desktop at 1440 — strip box and the six cards' geometry (compared against the ref run's line by eye / by diff of the txt files)
    {
      const c6 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const p6 = await c6.newPage();
      for (const route of ["", "/rundgang"]) {
        await p6.goto(`${root}/${locale}${route}`, { waitUntil: "networkidle" });
        await p6.evaluate(() => document.querySelector(".at-strip")?.scrollIntoView({ block: "start" })); await p6.waitForTimeout(600);
        const g = await p6.evaluate(() => { const s = document.querySelector(".at-day-k15 .at-strip"); if (!s) return null; const b = s.getBoundingClientRect(); const cs = getComputedStyle(s); return { strip: { w: Math.round(b.width), h: Math.round(b.height) }, display: cs.display, cols: cs.gridTemplateColumns.split(" ").length, gap: cs.gap, cards: [...s.querySelectorAll(".at-moment")].map((c) => { const r = c.getBoundingClientRect(); return [Math.round(r.left - b.left), Math.round(r.top - b.top), Math.round(r.width), Math.round(r.height)]; }) }; });
        say(`F87-6 ${label} ${locale} 1440 ${route || "/"}: ${JSON.stringify(g)}`);
      }
      await c6.close();
    }
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const p = await ctx.newPage();
    // F81
    const su = await p.goto(`${root}/${locale}/signup`, { waitUntil: "networkidle" });
    let r0 = su.request(); const chain = []; while (r0.redirectedFrom()) { r0 = r0.redirectedFrom(); chain.push(r0.url()); }
    say(`F81 ${label} ${locale} /signup: ${new URL(p.url()).pathname === `/${locale}/contact` ? "JA" : "NEIN"} final=${new URL(p.url()).pathname} from=${chain.map((u) => new URL(u).pathname).join(">") || "-"}`);
    await p.goto(`${root}/${locale}/login`, { waitUntil: "networkidle" });
    const create = await p.evaluate(() => [...document.querySelectorAll("a")].filter((a) => /signup/.test(a.getAttribute("href") || "")).map((a) => a.textContent.trim()));
    say(`F81 ${label} ${locale} /login: ${create.length === 0 ? "JA" : "NEIN"} signupLinks=${JSON.stringify(create)}`);
    await p.goto(`${root}/${locale}/trial`, { waitUntil: "networkidle" });
    say(`F81 ${label} ${locale} /trial: ${/\/contact\?interes=trial&plan=essential$/.test(p.url()) ? "JA" : "NEIN"} final=${p.url().replace(root, "")}`);
    // (a) home small line + FAQ Q-20
    await p.goto(`${root}/${locale}`, { waitUntil: "networkidle" });
    const small = await p.evaluate(() => document.querySelector("[data-entry-small], .entry-small, .entry .sec-core ~ p, .entry p.t-caption")?.textContent?.trim() ?? null);
    const smallAny = await p.evaluate(() => [...document.querySelectorAll("p,span,small")].map((e) => e.textContent.trim()).filter((t) => /Gmail/.test(t)));
    say(`(a) ${label} ${locale} home Gmail lines: ${JSON.stringify(smallAny)} (first selector: ${JSON.stringify(small)})`);
    const home1120 = await p.evaluate(() => ({ line: !!document.querySelector("[data-plans-pilot-line]"), phone: !!document.querySelector("[data-plans-pilot-line-phone]") }));
    say(`(c) ${label} ${locale} home pilot lines: ${home1120.line && home1120.phone ? "JA (both rendered)" : "NEIN"} ${JSON.stringify(home1120)}`);
    await p.goto(`${root}/${locale}/faq`, { waitUntil: "networkidle" });
    const q20 = locale === "es" ? "¿Funciona con Outlook o Microsoft 365?" : "Does it work with Outlook or Microsoft 365?";
    const btn = p.locator("[data-accordion] button", { hasText: q20 }).first();
    await btn.scrollIntoViewIfNeeded(); await btn.click(); await p.waitForTimeout(600);
    const ans = await p.evaluate(() => document.querySelector('[data-accordion-item="open"] [role="region"]')?.textContent?.trim() ?? null);
    const want = locale === "es" ? "Conectamos buzones de Gmail. Si tu agencia trabaja con Outlook o Microsoft 365, dínoslo y lo vemos contigo." : "We connect Gmail mailboxes. If your agency works with Outlook or Microsoft 365, tell us and we look at it with you.";
    say(`(a) ${label} ${locale} FAQ Q-20: ${ans === want ? "JA" : "NEIN"} answer=${JSON.stringify(ans)}`);
    // (c) packages
    await p.goto(`${root}/${locale}/packages`, { waitUntil: "networkidle" });
    const pk = await p.evaluate(() => ({ line: !!document.querySelector("[data-plans-pilot-line]"), phone: !!document.querySelector("[data-plans-pilot-line-phone]"), table: !!document.querySelector("[data-plans-table]") }));
    say(`(c) ${label} ${locale} /packages pilot lines: ${!pk.line && !pk.phone && pk.table ? "JA (none rendered, table present)" : "NEIN"} ${JSON.stringify(pk)}`);
    await ctx.close();
  }
  writeFileSync(join(outDir, `f87-f81-${label}.txt`), lines.join("\n") + "\n", "utf8");
  await browser.close();
};
run().catch((e) => { console.error(e); process.exit(1); });

// K-18 / K-19 (the owner, 04.12.): fresh context per row, 390x844 first, then 1366x768, ES and EN.
// K-18: the WhatsApp demonstration's run — the time from the surface entering view to phase 2 (the first reply) and to phase 12
//       (Marta's call-back task), then the same after a click on "Repetir demo"; the four chat turns visible at the end; a shot of the end state.
// K-19: the "Sin / Con NuovaSolution" buttons on the home's report sheet — two separate buttons, the gap between them, the active one's
//       colours and aria-pressed, the swap on a click; a shot of the control in both states. Usage: node k18-k19-probe.mjs <base> <label> <outDir>
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [base, label, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const phaseTimes = (p, root, wanted, t0) => p.evaluate(({ root, wanted, t0 }) => new Promise((res) => {
  const el = document.querySelector(root); const got = {}; const left = new Set(wanted);
  const check = () => { const ph = Number(el.getAttribute("data-demo-phase")); for (const w of wanted) if (ph >= w && got[w] === undefined) { got[w] = Math.round(performance.now() - t0); left.delete(w); } if (!left.size) { mo.disconnect(); res(got); } };
  const mo = new MutationObserver(check); mo.observe(el, { attributes: true, attributeFilter: ["data-demo-phase"] }); check();
  setTimeout(() => { mo.disconnect(); res({ ...got, timeout: true }); }, 15000);
}), { root, wanted, t0 });
for (const [w, h] of [[390, 844], [1366, 768]]) for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
  const p = await ctx.newPage();
  await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove()));
  const root = "[data-demo-phase]";
  // K-18 first run: scroll the surface's top to the window's upper part (the observer starts the run at 30 % visibility, top >= -80)
  const t0 = await p.evaluate((root) => { const el = document.querySelector(root); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 90); return performance.now(); }, root);
  const first = await phaseTimes(p, root, [2, 12], t0);
  await p.waitForTimeout(400);
  const turnsEnd = await p.evaluate(() => [...document.querySelectorAll("[data-demo-phase] [data-at]")].filter((e) => { const s = getComputedStyle(e); return s.visibility !== "hidden" && Number(s.opacity) > 0.5; }).length);
  await p.screenshot({ path: `${out}/k18-${label}-${locale}-${w}-end.png` });
  // replay
  const t1 = await p.evaluate(() => { document.querySelector("[data-demo-replay]").click(); return performance.now(); });
  const replay = await phaseTimes(p, root, [2, 12], t1);
  console.log(`K-18 ${label} ${locale} ${w}: first run reply ${first[2]} ms, task ${first[12]} ms${first.timeout ? " TIMEOUT" : ""}; replay reply ${replay[2]} ms, task ${replay[12]} ms${replay.timeout ? " TIMEOUT" : ""}; items visible at the end ${turnsEnd}`);
  // K-19: the first compare control on the page
  const info = await p.evaluate(() => {
    const c = document.querySelector(".cmp-control"); if (!c) return null; c.scrollIntoView({ block: "center" });
    const [a, bb] = [...c.querySelectorAll("[data-compare-option]")]; const ra = a.getBoundingClientRect(), rb = bb.getBoundingClientRect();
    const st = (e) => { const s = getComputedStyle(e); return { pressed: e.getAttribute("aria-pressed"), bg: s.backgroundColor, color: s.color, border: s.borderTopColor, text: e.textContent.trim(), h: Math.round(e.getBoundingClientRect().height) }; };
    return { gapX: Math.round(rb.left - ra.right), sameRow: Math.abs(ra.top - rb.top) < 2, a: st(a), b: st(bb) };
  });
  await p.waitForTimeout(500);
  const cmp = p.locator(".cmp").first(); await cmp.screenshot({ path: `${out}/k19-${label}-${locale}-${w}-a.png` });
  // click the option that is NOT pressed, so the swap is proven
  const other = info.a.pressed === "true" ? "with" : "without"; // a = "without", b = "with"
  await p.locator(`.cmp-control [data-compare-option='${other}']`).first().click(); await p.waitForTimeout(500);
  const after = await p.evaluate(() => [...document.querySelector(".cmp-control").querySelectorAll("[data-compare-option]")].map((e) => `${e.getAttribute("data-compare-option")}:${e.getAttribute("aria-pressed")}:${getComputedStyle(e).backgroundColor}`).join(" "));
  await cmp.screenshot({ path: `${out}/k19-${label}-${locale}-${w}-b.png` });
  console.log(`K-19 ${label} ${locale} ${w}: ${JSON.stringify(info)}; after click on '${other}': ${after}`);
  await ctx.close();
}
await b.close();

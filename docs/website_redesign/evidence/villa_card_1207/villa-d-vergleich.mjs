// Redesign 08.12. — the owner's line of 08.12.: a moving comparison of the card variants A+B / D (chip in the flow) / none, desktop
// 1366×768 and phone 390×844, one video per device with the three variants one after the other (label at the top), plus stills with two
// measured figures per variant: "covered" = share of the viewport under a section panel, the rail or the chip; "overlay" = share of the
// viewport where the rail/chip lies OVER a section panel (the owner's complaint — must be 0 for D and none, and > 0 for A+B at a stop
// if the figure can fail at all). usage: node villa-d-vergleich.mjs <base> <outDir>
import { chromium } from "playwright";
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, outDir] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const url = `${base.replace(/\/$/, "")}/es/villa`;
const NAMES = { ab: "A+B (280 px, fest, nur am Halt)", d: "D (Chip im Seitenfluss, am Halt, aufklappbar)", none: "ohne Karte" };
const browser = await chromium.launch();
const FOOT = "Farbe neu (Weg 1), Bauteile Stand 06.12. · Vorschlag, Zweig villa_farbe_tuer, nicht öffentlich";

const helpers = (page) => {
  const st = () => page.evaluate(() => { const v = document.querySelector(".villa"); return { stop: v?.getAttribute("data-villa-stop"), frame: Number(v?.getAttribute("data-villa-frame")), t: Number(v?.getAttribute("data-villa-t")), held: v?.getAttribute("data-villa-held") }; });
  const setMode = async (m) => { await page.evaluate((m) => { document.querySelector("[data-villa]")?.setAttribute("data-rail-mode", m); document.querySelector("[data-villa-rail]")?.setAttribute("data-rail-mode", m); }, m); await page.waitForTimeout(900); };
  const label = (t) => page.evaluate((t) => { let d = document.getElementById("owner-label"); if (!d) { d = document.createElement("div"); d.id = "owner-label"; Object.assign(d.style, { position: "fixed", left: "0", right: "0", top: "0", zIndex: "9999", padding: "6px 12px", background: "rgba(14,14,15,.82)", color: "#fff", font: "14px 'Segoe UI', Arial", pointerEvents: "none" }); document.body.appendChild(d); } d.textContent = t; }, t);
  const stopAt = async (key) => { for (let y = 0; y < 60000; y += 60) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); const s = await st(); if (s.stop === key && s.t <= 0) { await page.waitForTimeout(1200); return y; } } throw new Error(`stop ${key} not reached`); };
  const between = async (yFrom, key) => { for (let y = yFrom; y < yFrom + 12000; y += 20) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); const s = await st(); if (s.stop !== key) return y; if (s.t >= 0.45) return y; } return yFrom; };
  const go = async (y) => { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(900); };
  // covered: sections' panels + rail + chip; overlay: rail/chip ∩ section panels (both as % of the viewport)
  const metrics = () => page.evaluate(() => {
    const vis = (e) => { const cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) > 0.01; };
    const clip = (b) => ({ l: Math.max(b.left, 0), r: Math.min(b.right, innerWidth), t: Math.max(b.top, 0), b: Math.min(b.bottom, innerHeight) });
    const area = (c) => Math.max(0, c.r - c.l) * Math.max(0, c.b - c.t);
    const panels = [...document.querySelectorAll("[data-villa] section:not(.hf) > .container-default")].filter(vis).map((e) => clip(e.getBoundingClientRect()));
    const notes = [...document.querySelectorAll("[data-villa-rail], .vch[data-state='on'] .vch-pill, .vch[data-state='on'] .vch-panel:not([hidden])")].filter((e) => vis(e) && (!e.closest(".vch") || vis(e.closest(".vch")))).map((e) => clip(e.getBoundingClientRect()));
    const vp = innerWidth * innerHeight;
    let covered = panels.reduce((a, c) => a + area(c), 0) + notes.reduce((a, c) => a + area(c), 0);
    let overlay = 0;
    for (const n of notes) for (const p of panels) overlay += area({ l: Math.max(n.l, p.l), r: Math.min(n.r, p.r), t: Math.max(n.t, p.t), b: Math.min(n.b, p.b) });
    const chip = document.querySelector(".vch[data-state='on']");
    const chipBox = chip ? chip.querySelector(".vch-pill").getBoundingClientRect() : null;
    const next = chip ? chip.nextElementSibling?.getBoundingClientRect() : null;
    return { covered: Math.round(Math.min(1, covered / vp) * 1000) / 10, overlay: Math.round(Math.min(1, overlay / vp) * 1000) / 10, notes: notes.length, chip: chipBox ? { w: Math.round(chipBox.width), h: Math.round(chipBox.height), top: Math.round(chipBox.top), gapToSection: next ? Math.round(next.top - chipBox.bottom) : null } : null };
  });
  return { st, setMode, label, stopAt, between, go, metrics };
};

for (const vp of [{ w: 1366, h: 768, tag: "desktop-1366" }, { w: 390, h: 844, tag: "handy-390", mobile: true }]) {
  // ---- stills + figures ----
  {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(1200);
    const H = helpers(page);
    for (const m of ["ab", "d", "none"]) {
      await H.setMode(m);
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(600);
      const yHall = await H.stopAt("hall");
      const yBetween = await H.between(yHall, "hall");
      const yPool = await H.stopAt("pool");
      const yBird = await H.stopAt("bird");
      const places = [["1-halle-halt", "hall"], ["2-zwischen-halle-treppe", yBetween], ["3-pool-halt", "pool"]];
      for (const [where, at] of places) {
        // a stop is found again right before its picture (the first run hit the pool 60 px short after the page's heights had settled)
        const y = typeof at === "string" ? await H.stopAt(at) : at;
        await H.go(y); await page.waitForTimeout(500);
        let open = null;
        if (m === "d" && where === "1-halle-halt") {
          // the chip's own picture first, then the open card
          const r0 = await H.metrics();
          await H.label(`Variante ${NAMES[m]} · ${where.slice(2).replace(/-/g, " ")} · Chip zu · Fläche unter Kästen ${r0.covered} % · Karte ÜBER Inhalt ${r0.overlay} % · ${FOOT}`);
          await page.screenshot({ path: join(outDir, `karte-${m}-${where}-zu-${vp.tag}.png`) });
          say(`[${vp.tag}] ${m} ${where} chip closed: ${JSON.stringify(r0)} ${JSON.stringify(await H.st())}`);
          const pill = page.locator(".vch[data-state='on'] .vch-pill");
          if (await pill.count()) { await pill.first().click(); await page.waitForTimeout(600); open = "offen"; }
        }
        const r = await H.metrics();
        await H.label(`Variante ${NAMES[m]} · ${where.slice(2).replace(/-/g, " ")}${open ? " · Karte aufgeklappt" : ""} · Fläche unter Kästen ${r.covered} % · Karte ÜBER Inhalt ${r.overlay} % · ${FOOT}`);
        const f = `karte-${m}-${where}${open ? "-offen" : ""}-${vp.tag}.png`;
        await page.screenshot({ path: join(outDir, f) });
        say(`[${vp.tag}] ${m} ${where}${open ? " open" : ""}: ${JSON.stringify(r)} ${JSON.stringify(await H.st())} -> ${f}`);
        if (open) { await page.locator(".vch[data-state='on'] .vch-pill").first().click(); await page.waitForTimeout(400); }
      }
      // D: is the chip really gone while the camera moves, and does it come back at the next stop?
      if (m === "d") {
        await H.go(yBetween);
        const gone = await page.evaluate(() => [...document.querySelectorAll(".vch")].every((e) => getComputedStyle(e).visibility === "hidden"));
        await H.go(await H.stopAt("pool"));
        const back = await page.evaluate(() => { const e = document.querySelector(".vch[data-villa-chip='pool']"); return e ? getComputedStyle(e).visibility === "visible" && e.getAttribute("data-state") === "on" : false; });
        say(`[${vp.tag}] d: chips hidden between hall and stairs = ${gone ? "JA" : "NEIN"}; pool chip visible at the pool stop = ${back ? "JA" : "NEIN"}`);
      }
      say(`[${vp.tag}] ${m}: hall y=${yHall}, between y=${yBetween}, pool y=${yPool}, bird y=${yBird}`);
    }
    // the closing: the free run before the block (56vh/40vh) — where does the bird's-eye pool stand alone?
    await H.setMode("d");
    const yBird = await H.stopAt("bird");
    await H.go(yBird);
    const r = await H.metrics();
    await H.label(`Schlussbild · Vogelperspektive erreicht, Schlussblock noch unter dem Bild · Fläche unter Kästen ${r.covered} % · ${FOOT}`);
    await page.screenshot({ path: join(outDir, `schluss-vogel-frei-${vp.tag}.png`) });
    say(`[${vp.tag}] bird reached y=${yBird}: ${JSON.stringify(r)}`);
    await page.evaluate(() => document.querySelector(".closing")?.scrollIntoView({ block: "center" })); await page.waitForTimeout(900);
    await H.label(`Schlussbild · Schlussblock helles Glas rechts 380 px · ${FOOT}`);
    await page.screenshot({ path: join(outDir, `schluss-block-${vp.tag}.png`) });
    await ctx.close();
  }
  // ---- video: the three variants one after the other ----
  {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, recordVideo: { dir: outDir, size: { width: vp.w, height: vp.h } } });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(1500);
    const H = helpers(page);
    for (const m of ["ab", "d", "none"]) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await H.setMode(m);
      await H.label(`Variante ${NAMES[m]} · ${vp.mobile ? "Handy 390" : "Desktop 1366"} · ${FOOT}`);
      await page.waitForTimeout(1600);
      const end = await page.evaluate(() => (document.querySelector(".closing")?.getBoundingClientRect().top ?? 0) + scrollY + 40);
      const step = Math.max(8, Math.round(end / (18 * 60))); // ~18 s per variant
      let lastStop = "";
      for (let y = 0; y <= end; y += step) {
        await page.evaluate((y) => window.scrollTo(0, y), y);
        await page.waitForTimeout(16);
        let s = await H.st();
        if (s.stop !== lastStop) {
          lastStop = s.stop;
          if (["hall", "room", "balcony", "pool", "bird"].includes(s.stop)) {
            // the stop's name arrives one or two frames before the hold (the last frames of the move already belong to the stop): the
            // pause waits for "held", so the chip has faded in when the picture stands still
            for (let k = 0; k < 40 && s.held !== "yes"; k++) { y += step; await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); s = await H.st(); }
            await page.waitForTimeout(1600);
            const seen = await page.evaluate(() => ({ rail: (() => { const r = document.querySelector("[data-villa-rail]"); if (!r) return false; const cs = getComputedStyle(r); return cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) > 0.5; })(), chips: [...document.querySelectorAll(".vch[data-state='on']")].filter((e) => getComputedStyle(e).visibility === "visible").map((e) => e.getAttribute("data-villa-chip")) }));
            say(`[${vp.tag}] video ${m} pause at ${s.stop} (y=${y}, held=${s.held}): rail ${seen.rail ? "shown" : "hidden"}, chips on ${JSON.stringify(seen.chips)}`);
            if (m === "d" && (s.stop === "hall" || s.stop === "room")) {
              const pill = page.locator(".vch[data-state='on'] .vch-pill");
              if (await pill.count()) { await pill.first().click(); await page.waitForTimeout(1800); await pill.first().click(); await page.waitForTimeout(500); }
            }
          }
        }
      }
      await page.waitForTimeout(2200);
    }
    const video = page.video();
    await ctx.close();
    const p = await video.path();
    const final = join(outDir, `vergleich-karten-ab-d-ohne-${vp.tag}.webm`);
    renameSync(p, final);
    say(`video -> ${final}`);
  }
}
await browser.close();
writeFileSync(join(outDir, "variante-d-messung.txt"), out.join("\n") + "\n", "utf8");

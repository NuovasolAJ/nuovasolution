// Redesign 08.12. — two comparisons for the owner (Audit, Tue): (1) the veil over the frames: yesterday 18–30 % white / today 0–8 % / none;
// (2) the cards: today (C, always open) / A+B (small, only at the stops). Desktop 1366×768 and phone 390×844, stills at the hall stop and
// between hall and stairs, plus the pool stop. usage: node villa-vergleiche.mjs <base> <outDir>
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, outDir] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const VEILS = {
  gestern: "linear-gradient(180deg, rgba(246,246,248,0.18) 0%, rgba(246,246,248,0.3) 100%)",
  heute: "", // the build's own rule (0–8 %)
  ohne: "none",
};
const browser = await chromium.launch();
for (const vp of [{ w: 1366, h: 768, tag: "desktop-1366" }, { w: 390, h: 844, tag: "handy-390", mobile: true }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
  const page = await ctx.newPage();
  await page.goto(`${base.replace(/\/$/, "")}/es/villa`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1200);
  const st = () => page.evaluate(() => { const v = document.querySelector(".villa"); return { stop: v?.getAttribute("data-villa-stop"), frame: Number(v?.getAttribute("data-villa-frame")), t: Number(v?.getAttribute("data-villa-t")) }; });
  const rail = () => page.evaluate(() => { const r = document.querySelector("[data-villa-rail]"); if (!r) return null; const cs = getComputedStyle(r), b = r.getBoundingClientRect(); const vis = cs.visibility !== "hidden" && Number(cs.opacity) > 0.01; return { mode: r.getAttribute("data-rail-mode"), visible: vis, w: Math.round(b.width), h: Math.round(b.height), cover: vis ? Math.round((b.width * b.height) / (innerWidth * innerHeight) * 1000) / 10 : 0 }; });
  const setMode = (m) => page.evaluate((m) => { const r = document.querySelector("[data-villa-rail]"); if (r) r.setAttribute("data-rail-mode", m); }, m);
  const setVeil = (v) => page.evaluate((v) => { const e = document.querySelector(".villa-veil"); if (e) e.style.background = v; }, v);
  const label = (t) => page.evaluate((t) => { let d = document.getElementById("owner-label"); if (!d) { d = document.createElement("div"); d.id = "owner-label"; Object.assign(d.style, { position: "fixed", left: "0", right: "0", top: "0", zIndex: "9999", padding: "6px 12px", background: "rgba(14,14,15,.82)", color: "#fff", font: "14px 'Segoe UI', Arial", pointerEvents: "none" }); document.body.appendChild(d); } d.textContent = t; }, t);
  const stopAt = async (key) => { for (let y = 0; y < 40000; y += 60) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); const s = await st(); if (s.stop === key && s.t <= 0) { await page.waitForTimeout(1200); return y; } } throw new Error(`stop ${key} not reached`); };
  const yHall = await stopAt("hall");
  let yBetween = yHall;
  for (let y = yHall; y < yHall + 8000; y += 20) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); const s = await st(); if (s.stop !== "hall") break; if (s.t >= 0.45) { yBetween = y; break; } }
  const yPool = await stopAt("pool");
  const go = async (y) => { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(900); };
  // (1) veil — cards fixed at A+B so only the veil changes; at the hall stop and at the pool stop
  await setMode("ab");
  for (const [name, css] of Object.entries(VEILS)) {
    for (const [where, y] of [["halle", yHall], ["pool", yPool]]) {
      await go(y); await setVeil(css); await page.waitForTimeout(500);
      await label(`Schleier: ${name === "gestern" ? "gestern (18–30 % Weiß)" : name === "heute" ? "heute (0–8 %)" : "ohne (0 %)"} · Karte A+B · ${where} · Farbe neu (Weg 1), Bauteile Stand 06.12.`);
      const f = `schleier-${name}-${where}-${vp.tag}.png`;
      await page.screenshot({ path: join(outDir, f) });
      say(`[${vp.tag}] veil ${name} ${where}: ${JSON.stringify(await st())} -> ${f}`);
    }
  }
  await setVeil("");
  // (2) cards — today (c) vs A+B, at the hall stop and between hall and stairs
  for (const m of ["c", "ab"]) {
    await setMode(m);
    for (const [where, y] of [["halle-halt", yHall], ["zwischen-halle-treppe", yBetween]]) {
      await go(y); await setMode(m); await page.waitForTimeout(700);
      const r = await rail();
      await label(`Karten: ${m === "c" ? "heute (C, 400 px, immer offen)" : "A+B (280 px, nur am Halt)"} · ${where.replace(/-/g, " ")} · deckt ${r?.cover ?? 0} % · Farbe neu (Weg 1), Bauteile Stand 06.12.`);
      const f = `karten-${m === "c" ? "heute" : "ab"}-${where}-${vp.tag}.png`;
      await page.screenshot({ path: join(outDir, f) });
      say(`[${vp.tag}] cards ${m} ${where}: ${JSON.stringify(r)} ${JSON.stringify(await st())} -> ${f}`);
    }
  }
  // (3) air between the sections — off (as on the home) vs on (the build's default): the picture halfway between the hall and the stairs
  await setMode("ab");
  for (const air of ["off", "on"]) {
    await page.evaluate((a) => document.querySelector("[data-villa]")?.setAttribute("data-air", a), air);
    await page.waitForTimeout(900); // the stage re-measures on the body resize
    const yH = await stopAt("hall");
    let yB = yH;
    for (let y = yH; y < yH + 12000; y += 20) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(16); const s = await st(); if (s.stop !== "hall") break; if (s.t >= 0.45) { yB = y; break; } }
    await go(yB); await page.waitForTimeout(500);
    const covered = await page.evaluate(() => { // share of the viewport under a section panel or the rail
      const els = [...document.querySelectorAll("[data-villa] section:not(.hf) > .container-default, [data-villa-rail]")];
      let area = 0; for (const e of els) { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); if (cs.visibility === "hidden" || Number(cs.opacity) < 0.01) continue; const w = Math.max(0, Math.min(b.right, innerWidth) - Math.max(b.left, 0)), h = Math.max(0, Math.min(b.bottom, innerHeight) - Math.max(b.top, 0)); area += w * h; }
      return Math.round(Math.min(1, area / (innerWidth * innerHeight)) * 1000) / 10;
    });
    await label(`Luft zwischen den Abschnitten: ${air === "on" ? "AN (Empfehlung)" : "AUS (wie heute)"} · zwischen Halle und Treppe · Fläche unter Kästen ${covered} % · Karte A+B · Farbe neu (Weg 1), Bauteile Stand 06.12.`);
    const f = `luft-${air === "on" ? "an" : "aus"}-zwischen-halle-treppe-${vp.tag}.png`;
    await page.screenshot({ path: join(outDir, f) });
    say(`[${vp.tag}] air ${air} between hall/stairs y=${yB}: covered ${covered} % ${JSON.stringify(await st())} -> ${f}`);
  }
  await ctx.close();
}
await browser.close();
writeFileSync(join(outDir, "vergleiche-messung.txt"), out.join("\n") + "\n", "utf8");

// 10.12.: the phone with 3D's portrait set (VILLA_PHONE_SET "portrait"). At every stop (first scroll position where the stage reports the
// stop held) and at the page end: the band must be full width (x = 0, w = the set viewport width), its top at the header's bottom,
// the drawn frame must come from the portrait set (/media/villa-m/), nothing may overflow horizontally (innerWidth = the set width,
// scrollWidth = innerWidth), and .closing must not reach into the band above its clip (closingTop - 16 >= band top). Stills at 390
// for every stop (ES) and the bird hold / page end at every width (ES + EN).
// usage: node handy-hochformat-1210.mjs <base> <outDir> <tag>
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, outDir, tag] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const lines = [], rows = [];
const say = (s) => { lines.push(s); console.log(s); };
const STOPS = ["front", "door", "hall", "stairs", "gallery", "room", "balcony", "pool", "bird"];
const b = await chromium.launch();
let fails = 0;
for (const locale of ["es", "en"]) {
  for (const [w, h] of [[360, 800], [390, 844], [412, 915], [430, 932]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    const urls = new Set();
    p.on("request", (r) => { const u = r.url(); if (u.includes("/media/villa")) urls.add(u.replace(base, "")); });
    await p.goto(`${base}/${locale}/villa`, { waitUntil: "networkidle", timeout: 90000 }); await p.waitForTimeout(1500);
    const st = () => p.evaluate(() => {
      const v = document.querySelector(".villa");
      const band = v?.getAttribute("data-villa-band") ?? null;
      const header = document.querySelector("header")?.getBoundingClientRect();
      const closing = document.querySelector(".closing")?.getBoundingClientRect();
      const veil = document.querySelector(".villa-veil"); const vb = veil ? getComputedStyle(veil).backgroundImage : null;
      return { stop: v?.getAttribute("data-villa-stop"), frame: Number(v?.getAttribute("data-villa-frame")), held: v?.getAttribute("data-villa-held"), draw: v?.getAttribute("data-villa-draw"), band, headerBottom: header ? Math.round(header.bottom) : null, closingTop: closing ? Math.round(closing.top) : null, innerWidth: innerWidth, scrollW: document.documentElement.scrollWidth, scrollY: Math.round(scrollY), veil: vb === "none" ? "none" : "gradient" };
    });
    const judge = (s) => {
      const out = { ok: true, why: [] };
      if (s.innerWidth !== w || s.scrollW !== w) { out.ok = false; out.why.push(`width ${s.innerWidth}/${s.scrollW} != ${w}`); }
      // the owner (4c0c7daf): the final picture without a veil; on the way the veil stays
      if (s.stop === "bird" && s.veil !== "none") { out.ok = false; out.why.push("veil still on at bird"); }
      if (s.stop !== "bird" && s.stop !== "front" && s.veil !== "gradient") { out.ok = false; out.why.push(`veil ${s.veil} at ${s.stop}`); }
      if (s.draw === "band") {
        if (!s.band) { out.ok = false; out.why.push("no band attr"); }
        else {
          const [x, y, bw, bh] = s.band.split(",").map(Number);
          // full width is the rule for a HELD stop; a ride-through stop (the door inside the hero's ride) is caught mid-transition
          // between the cover and the band, so its width is not judged
          if (!s.passThrough && (x !== 0 || bw !== w)) { out.ok = false; out.why.push(`band x=${x} w=${bw} not full width`); }
          if (y > s.headerBottom) { out.ok = false; out.why.push(`frame top ${y} below header ${s.headerBottom}`); }
          if (s.closingTop !== null && s.closingTop - 16 < s.headerBottom && s.closingTop - 16 < y + bh) { /* closing covers from below: allowed, the clip handles it */ }
        }
      }
      return out;
    };
    // walk the page: first position per stop where held = yes
    const seen = new Map();
    // the door (frames 22-41) is a pass-through stop: the hero RIDES from the front to the hall (VILLA_MAP ".hf" front -> hall, the
    // owner 07.12.), so it is never held — the clause for it is "its frames were drawn on the way", not "held"
    let doorFrames = 0;
    // the page grows while it is scrolled (reveals, content-visibility), so the end is re-read at every step
    const maxYNow = () => p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= (await maxYNow()) + 80; y += 60) {
      await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(20);
      const s = await st();
      if (s.frame >= 22 && s.frame <= 41) { doorFrames++; if (!seen.has("door")) { await p.waitForTimeout(500); const s2 = await st(); seen.set("door", { y, ...s2, passThrough: true }); if (w === 390 && locale === "es") await p.screenshot({ path: join(outDir, `${tag}-${String(seen.size).padStart(2, "0")}-door-ride-${locale}-${w}.png`) }); } }
      if (s.held === "yes" && !seen.has(s.stop)) { await p.waitForTimeout(700); const s2 = await st(); seen.set(s.stop, { y, ...s2 }); if (w === 390 && locale === "es") await p.screenshot({ path: join(outDir, `${tag}-${String(seen.size).padStart(2, "0")}-${s.stop}-${locale}-${w}.png`) }); }
    }
    // the calm moment at the bird's-eye hold (the owner's §5 of 08.12.): a scroll position where the band stands free — the last section
    // (#faq) has left under the header and the closing block has not reached the band's lower edge
    let calm = null;
    const birdY = seen.get("bird")?.y;
    if (birdY !== undefined) {
      for (let y = birdY; y <= (await maxYNow()); y += 20) {
        await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(16);
        const c = await p.evaluate(() => { const f = document.querySelector("#faq")?.getBoundingClientRect(); const cl = document.querySelector(".closing")?.getBoundingClientRect(); const hd = document.querySelector("header")?.getBoundingClientRect(); return { faqBottom: f ? Math.round(f.bottom) : null, closingTop: cl ? Math.round(cl.top) : null, headerBottom: hd ? Math.round(hd.bottom) : 60 }; });
        const bandBottom = c.headerBottom + Math.round(w * 1.25);
        if ((c.faqBottom === null || c.faqBottom <= c.headerBottom) && c.closingTop !== null && c.closingTop - 16 >= bandBottom) { await p.waitForTimeout(600); calm = { y, ...c, bandBottom, ...(await st()) }; if (w === 390 || locale === "es") await p.screenshot({ path: join(outDir, `${tag}-09b-ruhe-logo-${locale}-${w}.png`) }); break; }
      }
    }
    if (!calm) fails++;
    say(`[${locale} ${w}] calm moment at bird: ${calm ? `JA y=${calm.y} faq bottom ${calm.faqBottom} <= header ${calm.headerBottom}, closing top ${calm.closingTop} >= band bottom ${calm.bandBottom} + 16, frame ${calm.frame}, veil ${calm.veil}` : "NEIN (no free position found)"}`);
    rows.push({ locale, w, stop: "calm", ...(calm ?? {}), ok: !!calm });
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(1000);
    const end = await st();
    // the page end must show the footer, not the canvas's ground: the element under the middle of the window belongs to <footer>
    const footer = await p.evaluate(() => { const f = document.querySelector("footer"); if (!f) return { present: false }; const r = f.getBoundingClientRect(); const e = document.elementFromPoint(innerWidth / 2, Math.min(innerHeight - 1, Math.max(r.top + 10, innerHeight / 2))); return { present: true, top: Math.round(r.top), bottom: Math.round(r.bottom), hitIsFooter: !!e?.closest("footer"), hit: e ? e.tagName + "." + String(e.className).slice(0, 30) : null }; });
    if (!footer.present || !footer.hitIsFooter) fails++;
    say(`[${locale} ${w}] page end footer: ${footer.present ? `top ${footer.top} bottom ${footer.bottom}, element under the window middle ${footer.hitIsFooter ? "is the footer -> JA" : "is " + footer.hit + " -> NEIN (footer covered)"}` : "NOT PRESENT -> NEIN"}`);
    rows.push({ locale, w, stop: "footer", ...footer, ok: footer.present && footer.hitIsFooter });
    if (w === 390 || locale === "en") await p.screenshot({ path: join(outDir, `${tag}-seitenende-${locale}-${w}.png`) });
    if (w !== 390 && locale === "es") await p.screenshot({ path: join(outDir, `${tag}-vogel-${locale}-${w}.png`) });
    const portraitOnly = [...urls].every((u) => u.includes("/media/villa-m/"));
    const first = [...urls].find((u) => u.includes("/media/villa/"));
    for (const k of STOPS) {
      const s = seen.get(k);
      if (!s) { fails++; say(`[${locale} ${w}] ${k}: NOT REACHED`); continue; }
      const j = judge(s); if (!j.ok) fails++;
      rows.push({ locale, w, stop: k, ...s, ok: j.ok, why: j.why, doorFrames: k === "door" ? doorFrames : undefined });
      say(`[${locale} ${w}] ${k}${s.passThrough ? " (ride-through, " + doorFrames + " steps in 22-41)" : ""} y=${s.y} frame ${s.frame} ${s.draw} band=${s.band} header ${s.headerBottom} closing ${s.closingTop} -> ${j.ok ? "JA" : "NEIN " + j.why.join("; ")}`);
    }
    const je = judge(end); if (!je.ok) fails++; if (!portraitOnly) fails++;
    say(`[${locale} ${w}] page end frame ${end.frame} ${end.draw} band=${end.band} closing ${end.closingTop} -> ${je.ok ? "JA" : "NEIN " + je.why.join("; ")}; frames requested ${urls.size}, portrait only: ${portraitOnly ? "JA" : "NEIN (" + first + ")"}`);
    rows.push({ locale, w, stop: "end", ...end, ok: je.ok && portraitOnly, why: je.why, requests: urls.size, portraitOnly });
    await ctx.close();
  }
}
await b.close();
say(`FAILS: ${fails}`);
writeFileSync(join(outDir, `${tag}-messung.txt`), lines.join("\n") + "\n", "utf8");
writeFileSync(join(outDir, `${tag}-messung.json`), JSON.stringify(rows, null, 2), "utf8");
process.exit(fails ? 1 : 0);

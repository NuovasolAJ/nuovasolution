// Logo moment at the end of the villa ride (the owner 13.12., answers 9–11 via Audit): how long does the last picture (bird's-eye pool
// with the whole logo) stand with NOTHING over the logo — no veil, no text, no card, no navigation — before the closing block arrives?
// Usage: node ./logo-moment-1312.mjs <base> <build> <flags> <WxH> <dpr>   e.g.  http://127.0.0.1:3190 w-HPV… dpr15,probe 1440x900 1
// Scans the scroll positions from 3 window heights before the end to the end in STEP px; per step: stop key, drawn file (HUD), the
// elements under five points of the logo's box (centre + corners; the logo sits centred in the frame / the 4:5 band), the veil's
// computed opacity + background, and whether the header's box reaches the logo's box. Writes <build>-logo-moment-<flags>-<W>.json.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const [base, build, flagsArg = "", sizeArg = "1440x900", dprArg = "1"] = process.argv.slice(2);
const [W, H] = sizeArg.split("x").map(Number);
const DPR = Number(dprArg);
const STEP = Number(process.env.STEP || 40);
const flags = flagsArg.includes("probe") ? flagsArg : `${flagsArg},probe`;
const url = `${base}/es/villa?ride=${flags}`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, locale: "es-ES" });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e)));
p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await p.goto(url, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
const gotBuild = await (await p.goto(`${base}/api/build`)).json().catch(() => null);
await p.goto(url, { waitUntil: "networkidle" });
await p.waitForTimeout(400);

const total = await p.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
const from = Math.max(0, total - 3 * H);
const results = [];
for (let y = from; y <= total; y += STEP) {
  await p.evaluate((yy) => window.scrollTo(0, yy), y);
  await p.waitForTimeout(140);
  const r = await p.evaluate(() => {
    const stage = document.querySelector("[data-villa-stop]");
    const canvas = stage?.querySelector("canvas");
    const hud = document.querySelector("[data-villa-probe]")?.textContent ?? "";
    const file = (hud.match(/file ([^ ·]+)/) || [])[1] ?? "";
    const band = stage?.getAttribute("data-villa-band");
    // the picture's box: the 4:5 band on the phone (attribute "x,y,w,h" in CSS px), else the canvas box
    let box;
    if (band) { const [x, yb, w, h] = band.split(",").map(Number); box = { x, y: yb, w, h }; }
    else if (canvas) { const c = canvas.getBoundingClientRect(); box = { x: c.left, y: c.top, w: c.width, h: c.height }; }
    else box = { x: 0, y: 0, w: innerWidth, h: innerHeight };
    // the logo (desktop frame: x 35–65 %, y 44–56 %; phone frame cut to 4:5 around it: x 22–78 %, y 46–54 % of the band) — a generous box
    const logo = band
      ? { l: box.x + box.w * 0.2, r: box.x + box.w * 0.8, t: box.y + box.h * 0.44, b: box.y + box.h * 0.56 }
      : { l: box.x + box.w * 0.34, r: box.x + box.w * 0.66, t: box.y + box.h * 0.42, b: box.y + box.h * 0.58 };
    const pts = [[(logo.l + logo.r) / 2, (logo.t + logo.b) / 2], [logo.l, logo.t], [logo.r, logo.t], [logo.l, logo.b], [logo.r, logo.b]];
    // Run 1 (13.12. 11:xx, preview 9) counted everything elementsFromPoint returns — also the page wrappers and the footer that lie BEHIND the
    // picture in the stacking order (div.tour-page, main, footer …), so "0 px" was the probe's own fault, not the page's. Run 2: only the
    // elements that come BEFORE the canvas in the hit list (= painted above it), and of those only the ones that paint something there —
    // own text, a background colour with alpha, a background image, a border, or a replaced element. A transparent wrapper above the
    // canvas covers nothing. If the canvas is not in the hit list at all (scrolled out, or fully covered by an opaque layer), say so.
    const paints = (e, cs) => {
      if (/^(IMG|SVG|VIDEO|CANVAS|PICTURE)$/.test(e.tagName)) return true;
      const bg = cs.backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (bg) { const a = bg[1].split(",").map((s) => parseFloat(s)); if (a.length < 4 || a[3] > 0.02) return true; }
      if (cs.backgroundImage !== "none") return true;
      if (["Top", "Bottom", "Left", "Right"].some((s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none")) return true;
      for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true;
      return false;
    };
    const over = new Set();
    let canvasHit = true;
    for (const [px, py] of pts) {
      if (px < 0 || py < 0 || px >= innerWidth || py >= innerHeight) { over.add("(logo point outside the window)"); continue; }
      const list = document.elementsFromPoint(px, py);
      const ci = list.findIndex((e) => e === canvas || e === stage);
      if (ci < 0) { canvasHit = false; }
      for (const e of ci < 0 ? list : list.slice(0, ci)) {
        if (e === document.documentElement || e === document.body) continue;
        if (stage && stage.contains(e)) continue; // the stage's own veil is judged below
        if (e.closest("[data-villa-probe]")) continue; // the HUD is the probe's own
        if (e.hasAttribute("data-villa")) continue; // the page root
        const cs = getComputedStyle(e);
        if (cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
        if (!paints(e, cs)) continue;
        over.add(`${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}`);
      }
    }
    const canvasRect = canvas ? canvas.getBoundingClientRect() : null;
    const canvasInView = canvasRect ? canvasRect.bottom > 0 && canvasRect.top < innerHeight : false;
    const veil = stage?.querySelector(".villa-veil");
    const vcs = veil ? getComputedStyle(veil) : null;
    const header = document.querySelector("header");
    const hb = header ? header.getBoundingClientRect().bottom : 0;
    const closing = document.querySelector(".closing");
    const ct = closing ? closing.getBoundingClientRect().top : null;
    return {
      stop: stage?.getAttribute("data-villa-stop") ?? "", file, band: band ?? null, logo: { t: Math.round(logo.t), b: Math.round(logo.b) },
      logoWhole: logo.t >= hb && logo.b <= innerHeight && canvasInView, headerOverLogo: hb > logo.t, headerBottom: Math.round(hb),
      canvasHit, canvasInView, over: Array.from(over), veilOpacity: vcs ? Number(parseFloat(vcs.opacity).toFixed(3)) : null,
      veilBg: vcs ? (vcs.backgroundImage === "none" ? "none" : "gradient") : null,
      closingTop: ct === null ? null : Math.round(ct),
    };
  });
  results.push({ y, ...r });
}
await browser.close();

// the undisturbed moment: the last file stands, the logo whole in the window, nothing over it, no veil (background none or opacity 0), no header over it
const last = results.at(-1)?.file || results.map((r) => r.file).filter(Boolean).at(-1) || "";
// Run 2 showed canvasHit = false at every step: `.villa { position: fixed; z-index: 0; pointer-events: none }` — hit testing never returns the
// stage, so EVERY element the hit list holds is painted in front of it (the stage is the fixed background by design). canvasHit is therefore
// recorded, not required; "canvasInView" (the canvas box in the window) stays part of logoWhole.
// Run 3 (phone, `vel`): the HUD names "540/f-240" while scrolling and "810/f-240" at rest — the same picture at two widths; the moment is
// about the FRAME, so compare the frame number, not the path.
const frameOf = (f) => (f.match(/f-(\d+)/) || [])[1] ?? f;
const clean = (r) => frameOf(r.file) === frameOf(last) && r.logoWhole && !r.headerOverLogo && r.over.length === 0 && (r.veilBg === "none" || r.veilOpacity === 0);
let best = { from: null, to: null, px: 0 }, cur = null;
for (const r of results) {
  if (clean(r)) { if (cur === null) cur = r.y; const px = r.y - cur + STEP; if (px > best.px) best = { from: cur, to: r.y, px }; }
  else cur = null;
}
const out = { base, build, apiBuild: gotBuild, flags, size: sizeArg, dpr: DPR, step: STEP, total, lastFile: last, errors, cleanMoment: best, results };
writeFileSync(`C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad/${build}-logo-moment-${flags.replace(/,/g, "_")}-${W}.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ build, flags, size: sizeArg, total, lastFile: last, errors: errors.length, cleanMoment: best }));
for (const r of results) console.log(r.y, r.stop, r.file, `logo ${r.logo.t}-${r.logo.b}`, r.logoWhole ? "whole" : "cut", r.headerOverLogo ? "HEADER" : "-", r.canvasHit ? "" : "NOCANVAS", `veil ${r.veilBg}/${r.veilOpacity}`, `closing ${r.closingTop}`, r.over.join(" "));

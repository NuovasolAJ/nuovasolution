// K-15 pictures (the owner's way 1, 30.11.): one crop per day card from the product views the site already renders with example data,
// taken at the phone width (390) where the views have their reading size, device scale 2, cut to 4:3 from the top (padded with the
// view's own background when shorter), written as WebP 640 × 480 to public/media/day/<card>-<locale>.webp. No view is changed or drawn.
// Usage: node k15-capture.mjs <base> <outDir>
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const [base, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const CARDS = [
  { id: "0830", route: "", kind: "scene", area: "organise", key: "team" },
  { id: "1142", route: "", kind: "sel", sel: "[data-task-proof='chat']" },
  { id: "1121", route: "", kind: "scene", area: "organise", key: "priority", align: "bottom" },
  { id: "1600", route: "", kind: "scene", area: "grow", key: "matching" },
  { id: "1800", route: "", kind: "scene", area: "grow", key: "followup", cutBefore: ".ps-action" },
  { id: "2340", route: "", kind: "scene", area: "attend", key: "reply" },
];
const b = await chromium.launch();
for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  for (const c of CARDS) {
    if (c.login) await p.goto(`${base}/api/bff/auth/login?stub=1&next=/${locale}${c.route}`, { waitUntil: "networkidle" });
    else await p.goto(`${base}/${locale}${c.route}`, { waitUntil: "networkidle" });
    await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelectorAll("[data-env],[data-env-marker],[data-preview-switches]").forEach((e) => e.remove()));
    let clip;
    if (c.kind === "brief") {
      clip = await p.evaluate(() => {
        const all = [...document.querySelectorAll("body *")].filter((e) => e.children.length === 0 && /^(Buenos días|Good morning)/.test((e.textContent || "").trim()));
        const h = all[0]; let box = h; while (box && box.getBoundingClientRect().width < 300) box = box.parentElement;
        h.scrollIntoView({ block: "start" }); window.scrollBy(0, -16);
        const r = h.getBoundingClientRect(), bx = box.getBoundingClientRect();
        return { x: bx.left, y: r.top - 12, width: bx.width, height: bx.width * 0.75 };
      });
    } else {
      if (c.kind === "scene") {
        await p.evaluate((a) => { const btn = document.querySelector(`[data-chapter='${a}'] [data-chapter-open-button]`) || document.querySelector(`[data-chapter='${a}'] button`); btn?.click(); }, c.area);
        await p.waitForTimeout(1500);
      }
      // the stacked task cards slide over each other on the phone: for the capture only, they stand one under the other
      await p.addStyleTag({ content: ".at-stack .at-card{position:static!important;transform:none!important;top:auto!important}" });
      const sel = c.kind === "scene" ? `[data-fn-surface-inline='${c.key}']` : c.sel;
      clip = await p.evaluate(([sel, align, cutBefore]) => {
        const e = [...document.querySelectorAll(sel)].find((x) => x.getBoundingClientRect().height > 0);
        e.scrollIntoView({ block: "start" }); window.scrollBy(0, -16);
        const r = e.getBoundingClientRect(); const hh = Math.min(r.height, r.width * 0.75);
        // bottom: the crop starts at the first whole row inside the 4:3 window (Copy 30.11.: no cut line at the top), the rest is padded
        if (align === "bottom") { const lim = r.bottom - hh; const tops = [...e.querySelectorAll(".ps-head, .ps-row, [data-ps-alert]")].map((x) => x.getBoundingClientRect().top).filter((t) => t >= lim - 0.5); const top = Math.min(...tops); return { x: r.left, y: top, width: r.width, height: r.bottom - top, full: r.height }; }
        // cutBefore (Copy 30.11.): a block that starts inside the window but does not fit (the black button) is left out whole, not cut
        let height = hh; if (cutBefore) { const cb = e.querySelector(cutBefore)?.getBoundingClientRect(); if (cb && cb.top < r.top + hh && cb.bottom > r.top + hh) height = cb.top - r.top - 4; }
        return { x: r.left, y: r.top, width: r.width, height, full: r.height };
      }, [sel, c.align, c.cutBefore]);
    }
    await p.waitForTimeout(900);
    const png = await p.screenshot({ clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height } });
    // 4:3 canvas: the crop on top; a shorter view is centred on its own background colour (sampled from its top-left pixel)
    const webp = await p.evaluate(async ({ b64 }) => {
      const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
      const W = 640, H = 480; const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
      const s = document.createElement("canvas"); s.width = 1; s.height = 1; const sg = s.getContext("2d"); sg.drawImage(img, 2, 2, 1, 1, 0, 0, 1, 1); const [r, gg, bb] = sg.getImageData(0, 0, 1, 1).data;
      g.fillStyle = `rgb(${r},${gg},${bb})`; g.fillRect(0, 0, W, H);
      const scale = W / img.naturalWidth; const h = img.naturalHeight * scale; g.drawImage(img, 0, h < H ? (H - h) / 2 : 0, W, h);
      return c.toDataURL("image/webp", 0.86).split(",")[1];
    }, { b64: png.toString("base64") });
    writeFileSync(`${out}/${c.id}-${locale}.webp`, Buffer.from(webp, "base64"));
    console.log(locale, c.id, Math.round(clip.width), "×", Math.round(clip.height), clip.full ? `(view ${Math.round(clip.full)} tall)` : "");
  }
  await ctx.close();
}
await b.close();

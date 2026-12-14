// K-15 pictures (the owner's way 1, 30.11.): one crop per day card from the product views the site already renders with example data,
// taken at the phone width (390) where the views have their reading size, device scale 2, cut to 4:3 from the top (padded with the
// view's own background when shorter), written as WebP 640 × 480 to public/media/day/<card>-<locale>.webp. No view is changed or drawn.
// Copy 51e32c1 §C (08.12.): six cards 08:30, 11:21, 11:42, 12:30, 17:00, 18:30 — 11:21 is Laura's row with "Alta" and the reason, cut
// before Sofía's row (so without the alert line under it); 17:00 is the origin view cut before the portal and ad rows; 18:30 is Mila's
// record in the demonstration at its end state (the fields from "Busca" on; the panel's head in the demonstration reads "Tarea para Marta").
// `cutAt`: the crop ends at the top of this element (a whole row left out, not cut); `startAt`: the crop starts at the top of this element.
// Usage: MSYS_NO_PATHCONV=1 node ./k15-capture-1412.mjs <base> <outDir> [ids…]   (14.12.: top-aligned padding, see below)
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const [base, out, ...only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const CARDS = [
  { id: "0830", route: "", kind: "scene", area: "organise", key: "team" },
  { id: "1142", route: "", kind: "sel", sel: "[data-task-proof='chat']" },
  // 11:21: the head and Laura's whole row (Carmen's row does not fit the 4:3 window whole, so it is left out, not cut)
  { id: "1121", route: "", kind: "scene", area: "organise", key: "priority", cutAt: ".ps-row:nth-child(2)" },
  // 12:30 and 17:00: the head and the first two whole rows (Laura and Carmen; the third row does not fit the window whole)
  { id: "1230", route: "", kind: "scene", area: "organise", key: "inbox", cutAt: ".ps-row:nth-child(3)" },
  { id: "1700", route: "", kind: "scene", area: "grow", key: "origin", cutAt: ".ps-row:nth-child(3)" },
  // 18:30: Mila's fields from "Busca"; the fourth field ("Llegó") does not fit the window whole and is left out
  { id: "1830", route: "", kind: "sel", sel: "[data-demo] .demo-record", startAt: ".demo-fields", cutBefore: ".demo-field:nth-child(4)", waitFor: "[data-demo][data-demo-done='true']" },
].filter((c) => only.length === 0 || only.includes(c.id));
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
      if (c.waitFor) {
        // the demonstration plays once when it comes into view; the capture waits for its end state (the finished task), up to 25 s
        await p.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: "start" }), sel);
        await p.waitForSelector(c.waitFor, { timeout: 25000 });
        await p.waitForTimeout(1200);
      }
      clip = await p.evaluate(([sel, align, cutBefore, cutAt, startAt]) => {
        const e = [...document.querySelectorAll(sel)].find((x) => x.getBoundingClientRect().height > 0);
        e.scrollIntoView({ block: "start" }); window.scrollBy(0, -16);
        const r = e.getBoundingClientRect(); const hh = Math.min(r.height, r.width * 0.75);
        // bottom: the crop starts at the first whole row inside the 4:3 window (Copy 30.11.: no cut line at the top), the rest is padded
        if (align === "bottom") { const lim = r.bottom - hh; const tops = [...e.querySelectorAll(".ps-head, .ps-row, [data-ps-alert]")].map((x) => x.getBoundingClientRect().top).filter((t) => t >= lim - 0.5); const top = Math.min(...tops); return { x: r.left, y: top, width: r.width, height: r.bottom - top, full: r.height }; }
        // startAt (Copy 08.12., 18:30): the crop begins at this element's top, the 4:3 window from there downwards
        let top = r.top; if (startAt) { const s = e.querySelector(startAt)?.getBoundingClientRect(); if (s) top = s.top - 8; }
        let height = Math.min(r.bottom - top, r.width * 0.75);
        // cutAt (Copy 08.12., 11:21 and 17:00): the crop ends above this element — the rows after it are left out whole
        if (cutAt) { const ca = e.querySelector(cutAt)?.getBoundingClientRect(); if (ca && ca.top < top + height) height = ca.top - top - 4; }
        // cutBefore (Copy 30.11.): a block that starts inside the window but does not fit (the black button) is left out whole, not cut
        if (cutBefore) { const cb = e.querySelector(cutBefore)?.getBoundingClientRect(); if (cb && cb.top < top + height && cb.bottom > top + height) height = cb.top - top - 4; }
        return { x: r.left, y: top, width: r.width, height, full: r.height };
      }, [sel, c.align, c.cutBefore, c.cutAt, c.startAt]);
    }
    await p.waitForTimeout(900);
    const png = await p.screenshot({ clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height } });
    // 4:3 canvas: the crop at the top, a shorter view padded BELOW on its own background colour (sampled from its top-left pixel; was centred until 13.12.)
    const webp = await p.evaluate(async ({ b64 }) => {
      const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
      const W = 640, H = 480; const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
      const s = document.createElement("canvas"); s.width = 1; s.height = 1; const sg = s.getContext("2d"); sg.drawImage(img, 2, 2, 1, 1, 0, 0, 1, 1); const [r, gg, bb] = sg.getImageData(0, 0, 1, 1).data;
      g.fillStyle = `rgb(${r},${gg},${bb})`; g.fillRect(0, 0, W, H);
      const scale = W / img.naturalWidth; const h = img.naturalHeight * scale; g.drawImage(img, 0, 0, W, h); // 14.12. (the owner: the pictures of 11:21, 12:30 and 17:00 began lower than their neighbours): a shorter view stands at the TOP of the 4:3 canvas, the padding below it — every picture's content starts at the same height
      return c.toDataURL("image/webp", 0.86).split(",")[1];
    }, { b64: png.toString("base64") });
    writeFileSync(`${out}/${c.id}-${locale}.webp`, Buffer.from(webp, "base64"));
    console.log(locale, c.id, Math.round(clip.width), "×", Math.round(clip.height), clip.full ? `(view ${Math.round(clip.full)} tall)` : "");
  }
  await ctx.close();
}
await b.close();

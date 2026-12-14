// dump the villa page's top-level sections (id, classes, rect, margin-top, painted children) in DOM order. usage: node sections-dump-1412.mjs <base> [WxH]
import { chromium } from "playwright";
const [base, size = "1920x1080"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: W < 700, locale: "es-ES" });
const p = await ctx.newPage();
await p.goto(`${base}/es/villa?ride=dpr15`, { waitUntil: "networkidle" });
await p.waitForTimeout(2500);
const rows = await p.evaluate(() => {
  const y0 = scrollY;
  const R = (el) => { const r = el.getBoundingClientRect(); return `${Math.round(r.top + y0)}–${Math.round(r.bottom + y0)} (h ${Math.round(r.height)})`; };
  const out = [];
  const walk = (root, depth) => {
    for (const el of root.children) {
      if (el.matches("section, .closing-view, footer")) {
        const cs = getComputedStyle(el);
        const kids = [...el.children].map((k) => `${k.tagName.toLowerCase()}.${[...k.classList].slice(0, 3).join(".")} ${R(k)} pos=${getComputedStyle(k).position} bg=${getComputedStyle(k).backgroundColor}`);
        out.push(`${"  ".repeat(depth)}<${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${[...el.classList].slice(0, 3).join(".")}> ${R(el)} mt=${cs.marginTop} pt=${cs.paddingTop} pb=${cs.paddingBottom} pos=${cs.position}\n${kids.map((k) => "  ".repeat(depth + 1) + "· " + k).join("\n")}`);
      }
      if (!el.matches("section") || el.matches(".hf")) walk(el, depth + (el.matches("section") ? 1 : 0));
      else walk(el, depth + 1);
    }
  };
  walk(document.body, 0);
  return out;
});
console.log(rows.join("\n"));
await b.close();

// Why is a K text in the DOM but not visible without action? For each text: the element holding it, its nearest hidden ancestor
// (display:none, a closed <details>, aria-hidden, hidden attribute) and that ancestor's tag/class/data attributes.
import { chromium } from "playwright";
const base = process.argv[2];
const CASES = [
  ["K-3", "/es", "Las consultas en español reciben respuesta"], ["K-4", "/es", "lo que entró y lo que sigue abierto"], ["K-4", "/es/packages", "lo que entró y lo que sigue abierto"],
  ["K-6", "/es", "Conectamos contigo tu buzón"], ["K-7", "/es", "Lo preparamos contigo"], ["K-11", "/en", "Suggests properties that fit"], ["K-11", "/en", "Properties that fit, and follow-up"],
  ["K-1", "/es/faq", "por email tarda unos 2 minutos"],
];
const b = await chromium.launch();
for (const [w, h] of [[1366, 768], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 }); const p = await ctx.newPage();
  for (const [k, route, text] of CASES) {
    await p.goto(`${base}${route}`, { waitUntil: "networkidle" }); await p.waitForTimeout(1000);
    const r = await p.evaluate((text) => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = walker.nextNode())) if (n.textContent.includes(text)) break;
      if (!n) return "not found";
      const desc = (e) => `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}.${[...e.classList].slice(0, 3).join(".")} ${[...e.attributes].filter((a) => a.name.startsWith("data-")).slice(0, 2).map((a) => a.name).join(" ")}`;
      let e = n.parentElement; const own = desc(e);
      while (e && e !== document.body) {
        const cs = getComputedStyle(e);
        if (cs.display === "none") return `${own} ← hidden by display:none on ${desc(e)}`;
        if (e.tagName === "DETAILS" && !e.open) return `${own} ← inside a closed <details> ${desc(e)}`;
        if (e.hidden) return `${own} ← hidden attribute on ${desc(e)}`;
        if (cs.visibility === "hidden") return `${own} ← visibility:hidden on ${desc(e)}`;
        if (e.getAttribute("aria-hidden") === "true" && cs.height === "0px") return `${own} ← collapsed aria-hidden ${desc(e)}`;
        if (cs.height === "0px" && cs.overflow === "hidden") return `${own} ← height 0 / overflow hidden on ${desc(e)}`;
        e = e.parentElement;
      }
      return `${own} ← nothing hides it (visible on scroll)`;
    }, text);
    console.log(`${k} ${w} ${route}: ${r}`);
  }
  await ctx.close();
}
await b.close();

import { chromium } from "playwright";
const b = await chromium.launch();
for (const vp of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
  const p = await b.newPage({ viewport: vp, isMobile: vp.width < 600, hasTouch: vp.width < 600 });
  await p.goto("http://127.0.0.1:3179/es/villa", { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    const st = () => { const s = document.querySelector("[data-villa-stage]"); return `${s.getAttribute("data-villa-stop")} f${s.getAttribute("data-villa-frame")} t${s.getAttribute("data-villa-t")}`; };
    const yMax = document.documentElement.scrollHeight - window.innerHeight;
    const rect = (sel) => { const e = document.querySelector(sel); const r = e.getBoundingClientRect(); return [Math.round(r.top + window.scrollY), Math.round(r.bottom + window.scrollY)]; };
    const out = { scrollHeight: document.documentElement.scrollHeight, h: window.innerHeight, yMax, faq: rect("#faq"), closing: rect(".closing"), footer: rect("footer") };
    for (const d of [600, 400, 240, 120, 60, 0]) { window.scrollTo(0, yMax - d); await new Promise((r) => setTimeout(r, 250)); out[`yMax-${d}`] = st(); }
    return out;
  });
  console.log(vp.width, JSON.stringify(r));
  await p.close();
}
await b.close();

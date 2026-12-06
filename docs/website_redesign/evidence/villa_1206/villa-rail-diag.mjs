import { chromium } from "playwright";
const b = await chromium.launch();
for (const vp of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
  const p = await b.newPage({ viewport: vp, isMobile: vp.width < 600 });
  await p.goto("http://127.0.0.1:3179/es/villa", { waitUntil: "networkidle" });
  await p.evaluate(() => { const e = document.querySelector("#report"); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY + 4); });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const card = document.querySelector('.vr-card[data-state="open"] .at-card');
    const cs = getComputedStyle(card), rect = card.getBoundingClientRect();
    const words = card.querySelector(".at-words"), wcs = getComputedStyle(words), wr = words.getBoundingClientRect();
    const vr = document.querySelector(".vr"), vcs = getComputedStyle(vr), vrect = vr.getBoundingClientRect();
    return { cardOpacity: cs.opacity, cardInline: card.getAttribute("style"), cardTransform: cs.transform, cardRect: [rect.x|0, rect.y|0, rect.width|0, rect.height|0], wordsOpacity: wcs.opacity, wordsRect: [wr.x|0, wr.y|0, wr.width|0, wr.height|0], wordsVisibility: wcs.visibility, vrOpacity: vcs.opacity, vrVis: vcs.visibility, vrRect: [vrect.x|0, vrect.y|0, vrect.width|0, vrect.height|0], vrBackdrop: vcs.backdropFilter, vrFilter: vcs.filter, open: document.querySelector(".vr").getAttribute("data-rail-open") };
  });
  console.log(vp.width, JSON.stringify(r));
  await p.close();
}
await b.close();

// RV6, 03.12.2026 — the one run on fec809d / dpl_5J3kh4Chzqdu8ZvpbjfwKpnFja3W (Audit's order).
// Four parts, each read on the deployment, build pinned at the start and at the end:
//   A  hero photo K1 - 1366x768, 390x844, 360x640, ES/EN: is the K1 file the one actually loaded (currentSrc),
//      does it decode, does the credit name the photographer and the licence, does the closing panel follow it,
//      and is photo C gone from what is served (markup, srcset, inline styles, same-origin stylesheets)?
//   B  K-11b - /en with the Grow area OPENED: the matching row's title reads "Properties that fit", and the
//      phrase "Listings that fit" occurs nowhere. The word "listings" in running sentences stays (Copy 6e2d5e5),
//      so the absence check is for the phrase, never for the word.
//   C  K-16 - the three black plan buttons: same top and same height, table foot at 1366, cards at 390.
//   D  K-15 - the day block: six cards, every picture decoded, no sideways page scroll.
// Criteria fixed BEFORE the first reading. A part that cannot read its own target reports nothing measured.
const BASE = process.argv[2], OUTDIR = process.argv[3];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import { writeFileSync } from "node:fs";
const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const t = list.find((x) => x.type === "page");
if (!t) { console.log("ABORT: no page target"); process.exit(2); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 300) };
  return r.result?.result?.value; };
const build = async () => { try { const r = await fetch(`${BASE}/api/build`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return `${j.commit}|${j.deployment}|${j.env}|${j.mode}`; } catch { return "UNREACHABLE"; } };
const PIN_START = await build();
if (PIN_START === "UNREACHABLE") { console.log("ABORT: build endpoint unreachable - NOT a pass"); process.exit(2); }
await send("Page.enable"); await send("Network.enable"); await send("Network.clearBrowserCookies");
const shot = async (name) => { const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  if (!r.result?.data) return null; writeFileSync(`${OUTDIR}/${name}`, Buffer.from(r.result.data, "base64")); return name; };
const vp = async (w, h) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
const go = async (url) => { await send("Page.navigate", { url }); await sleep(5000); };

const out = { probe: "k1203", base: BASE, pin_start: PIN_START, when: new Date().toISOString(), hero: [], k11b: [], k16: [], k15: [] };

// ---------- A. hero photo K1 ----------
const HERO = `(function(){
  var img = document.querySelector("[data-hero-image]");
  var wrap = document.querySelector("[data-hf-photo]");
  var mark = document.querySelector("[data-hero-mark]");
  var panel = document.querySelector(".closing-panel");
  function base(u){ return (u||"").split("?")[0].split("/").pop(); }
  var served = document.documentElement.outerHTML;
  var inlineStyles = [].slice.call(document.querySelectorAll("style")).map(function(s){return s.textContent||"";}).join("\\n");
  var sheets = "", sheetsReadable = 0, sheetsBlocked = 0;
  for (var i=0;i<document.styleSheets.length;i++){ try { var rs=document.styleSheets[i].cssRules; sheetsReadable++;
      for (var j=0;j<rs.length;j++) sheets += rs[j].cssText; } catch(e){ sheetsBlocked++; } }
  var hay = (served + "\\n" + inlineStyles + "\\n" + sheets).toLowerCase();
  var srcsets = [].slice.call(document.querySelectorAll("img,source")).map(function(e){return (e.getAttribute("srcset")||"")+" "+(e.getAttribute("src")||"");}).join(" ").toLowerCase();
  var doc = document.documentElement;
  return {
    imgFound: !!img,
    currentSrc: img ? base(img.currentSrc) : null,
    naturalW: img ? img.naturalWidth : null, naturalH: img ? img.naturalHeight : null,
    decoded: img ? (img.complete && img.naturalWidth > 0) : null,
    boxW: img ? Math.round(img.getBoundingClientRect().width) : null,
    boxH: img ? Math.round(img.getBoundingClientRect().height) : null,
    wrapperAttr: wrap ? wrap.getAttribute("data-hf-photo") : null,
    markTitle: mark ? (mark.getAttribute("title") || mark.textContent || "").replace(/\\s+/g," ").trim().slice(0,160) : null,
    panelBefore: panel ? getComputedStyle(panel, "::before").backgroundImage.slice(0, 200) : null,
    photoCInMarkupOrCss: hay.indexOf("hero-c-") !== -1,
    photoCInSrcsets: srcsets.indexOf("hero-c-") !== -1,
    k1InSrcsets: srcsets.indexOf("hero-k1-") !== -1,
    sheetsReadable: sheetsReadable, sheetsBlocked: sheetsBlocked,
    sidewaysScroll: doc.scrollWidth > doc.clientWidth,
    scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth
  };
})()`;
for (const [w, h] of [[1366, 768], [390, 844], [360, 640]]) for (const loc of ["es", "en"]) {
  await vp(w, h); await go(`${BASE}/${loc}`);
  const r = await ev(HERO);
  r.image = await shot(`K1-fec809d-${loc}-${w}x${h}.png`);
  out.hero.push({ locale: loc, viewport: `${w}x${h}`, ...r });
  console.error(`HERO ${loc} ${w}x${h}: src ${r.currentSrc} decoded ${r.decoded} ${r.naturalW}x${r.naturalH} | wrapper ${r.wrapperAttr} | photoC markup/css ${r.photoCInMarkupOrCss} srcset ${r.photoCInSrcsets} | sideways ${r.sidewaysScroll} | sheets readable ${r.sheetsReadable} blocked ${r.sheetsBlocked}`);
}

// ---------- B. K-11b, Grow area opened ----------
const K11 = `(async function(){
  function norm(s){ return String(s==null?"":s).split("\\u00a0").join(" ").replace(new RegExp("[ \\\\t\\\\r\\\\n]+","g")," ").trim().toLowerCase(); }
  var btn = document.querySelector('[data-chapter-open-button="grow"]');
  if (!btn) return { opener: false };
  btn.scrollIntoView({ block: "center" });
  btn.click();
  await new Promise(function(r){ setTimeout(r, 1800); });
  var detail = document.querySelector('[data-chapter-detail="grow"]');
  var openState = detail ? detail.getAttribute("data-open") : null;
  var scope = detail ? norm(detail.textContent) : "";
  var body = norm(document.body.textContent);
  var titleNode = null;
  if (detail) { var all = [].slice.call(detail.querySelectorAll("*"));
    for (var i=0;i<all.length;i++){ var e=all[i];
      if (norm(e.textContent) === "properties that fit") { titleNode = e; break; } } }
  var tr = titleNode ? titleNode.getBoundingClientRect() : null;
  return { opener: true, expanded: btn.getAttribute("aria-expanded"), detailOpen: openState,
    titleExact: !!titleNode, titleTag: titleNode ? titleNode.tagName : null,
    titleVisible: tr ? (tr.width>0 && tr.height>0 && getComputedStyle(titleNode).visibility!=="hidden") : null,
    titleTop: tr ? Math.round(tr.top) : null,
    phraseInDetail: scope.indexOf("properties that fit") !== -1,
    oldPhraseAnywhere: body.indexOf("listings that fit") !== -1,
    wordListingsAnywhere: body.indexOf("listing") !== -1,
    detailChars: scope.length };
})()`;
for (const [w, h] of [[1366, 768], [390, 844]]) {
  await vp(w, h); await go(`${BASE}/en`);
  const r = await ev(K11);
  r.image = await shot(`K11b-fec809d-en-${w}x${h}.png`);
  out.k11b.push({ locale: "en", viewport: `${w}x${h}`, ...r });
  console.error(`K-11b en ${w}x${h}: opener ${r.opener} open ${r.detailOpen} | title exact ${r.titleExact} visible ${r.titleVisible} | old phrase anywhere ${r.oldPhraseAnywhere} | word "listing" present ${r.wordListingsAnywhere}`);
}

// ---------- C. K-16, the three plan buttons ----------
const K16 = (sel) => `(function(){
  var a = [].slice.call(document.querySelectorAll(${JSON.stringify(sel)}));
  if (!a.length) return { found: 0 };
  var rows = a.map(function(e){ var r = e.getBoundingClientRect();
    return { key: e.getAttribute("data-plan-cta"), top: Math.round(r.top + scrollY), h: Math.round(r.height),
      text: (e.textContent||"").replace(/\\s+/g," ").trim().slice(0,40) }; });
  var tops = rows.map(function(r){return r.top;}), hs = rows.map(function(r){return r.h;});
  return { found: rows.length, rows: rows,
    topSpread: Math.max.apply(null,tops) - Math.min.apply(null,tops),
    heightSpread: Math.max.apply(null,hs) - Math.min.apply(null,hs) };
})()`;
for (const [w, h] of [[1366, 768], [390, 844]]) for (const loc of ["es", "en"]) {
  await vp(w, h); await go(`${BASE}/${loc}`);
  const sel = w >= 1024 ? '[data-plan-cta="essential"],[data-plan-cta="growth"],[data-plan-cta="enterprise"]' : '[data-plan-cta^="card-"]';
  await ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)}); if(e){e.scrollIntoView({block:"center"}); window.scrollBy(0,300); window.scrollBy(0,-300);} })()`);
  await sleep(1800);
  const r = await ev(K16(sel));
  r.image = await shot(`K16-fec809d-${loc}-${w}x${h}.png`);
  out.k16.push({ locale: loc, viewport: `${w}x${h}`, selector: sel, ...r });
  console.error(`K-16 ${loc} ${w}x${h}: buttons ${r.found} | top spread ${r.topSpread} px | height spread ${r.heightSpread} px | ${(r.rows||[]).map(x=>x.key+" h"+x.h).join(" ")}`);
}

// ---------- D. K-15, the day block ----------
const K15 = `(function(){
  var block = document.querySelector("[data-task-day]");
  if (!block) return { blockFound: false };
  var cards = [].slice.call(document.querySelectorAll("[data-day-moment]"));
  var imgs = [].slice.call(block.querySelectorAll("img"));
  var doc = document.documentElement;
  return { blockFound: true, cards: cards.length, imgs: imgs.length,
    decoded: imgs.filter(function(i){return i.complete && i.naturalWidth>0;}).length,
    notDecoded: imgs.filter(function(i){return !(i.complete && i.naturalWidth>0);}).map(function(i){return (i.currentSrc||i.src||"").split("/").pop();}),
    cardsWithPicture: cards.filter(function(c){return c.querySelector("img");}).length,
    sidewaysScroll: doc.scrollWidth > doc.clientWidth, scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
})()`;
for (const [w, h] of [[1366, 768], [390, 844]]) for (const loc of ["es", "en"]) {
  await vp(w, h); await go(`${BASE}/${loc}`);
  await ev(`(function(){var e=document.querySelector("[data-task-day]"); if(e){e.scrollIntoView({block:"center"}); window.scrollBy(0,400); window.scrollBy(0,-400);} })()`);
  await sleep(1500);
  await ev(`(function(){document.querySelectorAll("[data-task-day] img").forEach(function(i){i.setAttribute("loading","eager");});})()`);
  await sleep(1500);
  const r = await ev(K15);
  r.image = await shot(`K15-fec809d-${loc}-${w}x${h}.png`);
  out.k15.push({ locale: loc, viewport: `${w}x${h}`, ...r });
  console.error(`K-15 ${loc} ${w}x${h}: cards ${r.cards} with picture ${r.cardsWithPicture} | pictures ${r.decoded}/${r.imgs} decoded ${r.notDecoded && r.notDecoded.length ? "missing: "+r.notDecoded.join(",") : ""} | sideways ${r.sidewaysScroll}`);
}

out.pin_end = await build();
out.pinned = out.pin_start === out.pin_end;
writeFileSync(`${OUTDIR}/k1203-fec809d.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, pin: out.pin_start, hero: out.hero.length, k11b: out.k11b.length, k16: out.k16.length, k15: out.k15.length }, null, 1));
ws.close();

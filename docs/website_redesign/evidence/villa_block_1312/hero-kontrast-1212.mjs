// Hero lead contrast against the PAINTED background, RV6's clause-K method rebuilt in Chromium (for the build's own pre-check; RV6 judges):
// at each roll value: A = page as is, B = text colour transparent (shadow and the veil stay = the painted ground), D/E = text forced black /
// white at opacity 1 -> coverage a = (E-D)/255 per point; core points a >= 0.9; contrast(A,B) per core point; p5 and min per LINE box
// (Range.getClientRects). Opacity chain recorded as cause. Lines with chain <= 0.02 = hidden, not judged.
// usage: MSYS_NO_PATHCONV=1 node ./hero-kontrast-1212.mjs <base> <build> [ride flags] [width x height] [dpr]
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const sharp = createRequire("C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad/wt-villa-texte/package.json")("sharp");
const [base, build, flags = "vel", size = "390x844", dprS = "3"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number), DPR = Number(dprS);
const YS = (process.env.KYS || "0,50,100,150,200,250,300,350,400,450,500").split(",").map(Number);
const lum = ([r, g, b]) => { const k = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const pct = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))]; };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: W < 700, hasTouch: W < 700 });
const p = await ctx.newPage(); const errors = []; p.on("pageerror", (e) => errors.push(String(e).slice(0, 120)));
await p.goto(`${base}/es/villa?ride=${flags}`, { waitUntil: "networkidle" }); await p.waitForTimeout(2500); // the hero's entrance animations are over
await p.addStyleTag({ content: process.env.KCSS || "/* k */" });
const setStyle = (css) => p.evaluate((css) => { let s = document.getElementById("k-stil"); if (!s) { s = document.createElement("style"); s.id = "k-stil"; document.head.appendChild(s); } s.textContent = css; }, css);
const TXT = ".hf .hf-lead, .hf .hf-h1 .hf-word > span, .hf .hf-mark";
const shot = async () => sharp(await p.screenshot({ type: "png" })).raw().toBuffer({ resolveWithObject: true });
const px = (img, x, y) => { const i = (y * img.info.width + x) * img.info.channels; return [img.data[i], img.data[i + 1], img.data[i + 2]]; };
const lines = () => p.evaluate((TXT) => {
  const out = []; const chain = (el) => { let o = 1, n = el; while (n && n.nodeType === 1) { const v = parseFloat(getComputedStyle(n).opacity); if (Number.isFinite(v)) o *= v; n = n.parentElement; } return o; };
  for (const el of document.querySelectorAll(TXT)) {
    const cs = getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden") continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue || "").trim().length ? 1 : 2 }); let n;
    while ((n = walker.nextNode())) { const r = document.createRange(); r.selectNodeContents(n); for (const k of r.getClientRects()) if (k.width > 2 && k.height > 2) out.push({ text: (n.nodeValue || "").trim().slice(0, 60), cls: String(el.className).slice(0, 30), box: { x: k.left, y: k.top, w: k.width, h: k.height }, chain: +chain(el).toFixed(3), colorAlpha: (cs.color.match(/[\d.]+/g) || []).map(Number)[3] ?? 1 }); }
  }
  const st = document.querySelector("[data-villa-stage]");
  return { y: Math.round(scrollY), ride: st?.getAttribute("data-villa-ride"), drawn: st?.getAttribute("data-villa-drawn"), veil: getComputedStyle(document.querySelector(".hf .hf-lead"), "::before").opacity, lines: out };
}, TXT);
const results = [];
for (const y of YS) {
  await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(900);
  const L = await lines();
  await setStyle(""); const A = await shot();
  await setStyle(`${TXT} { color: transparent !important; }`); const B = await shot();
  await setStyle(`${TXT}, ${TXT} * { color: #000 !important; text-shadow: none !important; } .hf, .hf * { opacity: 1 !important; }`); const D = await shot();
  await setStyle(`${TXT}, ${TXT} * { color: #fff !important; text-shadow: none !important; } .hf, .hf * { opacity: 1 !important; }`); const E = await shot();
  await setStyle("");
  const rows = [];
  for (const ln of L.lines) {
    const alpha = ln.chain * ln.colorAlpha;
    if (alpha <= 0.02) { rows.push({ text: ln.text, cls: ln.cls, verdict: "hidden", opacity: +alpha.toFixed(3) }); continue; }
    const x0 = Math.max(0, Math.round(ln.box.x * DPR)), y0 = Math.max(0, Math.round(ln.box.y * DPR)), x1 = Math.min(A.info.width, Math.round((ln.box.x + ln.box.w) * DPR)), y1 = Math.min(A.info.height, Math.round((ln.box.y + ln.box.h) * DPR));
    const vals = []; let cores = 0, read = 0; const grounds = [];
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { read++; const d = px(D, xx, yy), e = px(E, xx, yy); const a = ((e[0] - d[0]) + (e[1] - d[1]) + (e[2] - d[2])) / 765; if (a < 0.9) continue; cores++; const ta = px(A, xx, yy), tb = px(B, xx, yy); vals.push(contrast(ta, tb)); grounds.push(lum(tb)); }
    if (read === 0) { rows.push({ text: ln.text, cls: ln.cls, verdict: "outside" }); continue; }
    if (cores < 50) { rows.push({ text: ln.text, cls: ln.cls, verdict: "not measurable", cores, opacity: +alpha.toFixed(3) }); continue; }
    const p5 = pct(vals, 0.05), min = Math.min(...vals), med = pct(vals, 0.5);
    rows.push({ text: ln.text, cls: ln.cls, opacity: +alpha.toFixed(3), cores, p5: +p5.toFixed(2), min: +min.toFixed(2), median: +med.toFixed(2), groundLum: [+Math.min(...grounds).toFixed(3), +Math.max(...grounds).toFixed(3)], verdict: alpha > 0.5 ? (p5 >= 4.5 ? "JA" : "NEIN") : "under 0.5 (reported)" });
  }
  results.push({ y: L.y, ride: L.ride, drawn: L.drawn, veilOpacity: L.veil, rows });
  if (y === 300 || y === 350) writeFileSync(`C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad/${build}-hero-k-${flags.replace(/,/g, "_")}-${W}-y${y}.png`, await p.screenshot({ type: "png", clip: { x: 0, y: 0, width: W, height: Math.min(H, 560) } }));
}
const judged = results.flatMap((r) => r.rows.filter((x) => x.verdict === "JA" || x.verdict === "NEIN"));
const out = { base, build, flags, size, dpr: DPR, errors, judged: judged.length, nein: judged.filter((x) => x.verdict === "NEIN").length, worst: judged.length ? Math.min(...judged.map((x) => x.p5)) : null, results };
writeFileSync(`C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad/${build}-hero-k-${flags.replace(/,/g, "_")}-${W}.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ build, flags, size, errors, judged: out.judged, nein: out.nein, worst: out.worst }));
for (const r of results) console.log(r.y, "ride", r.ride, "veil", r.veilOpacity, r.rows.map((x) => `${x.cls.slice(0, 7)}:${x.verdict}${x.p5 !== undefined ? ` p5 ${x.p5} min ${x.min} o ${x.opacity}` : x.opacity !== undefined ? ` o ${x.opacity}` : ""}`).join(" | "));
await b.close();

// The owner's order of Mon 14.12. (via Audit): the vertical gaps between the information panels on /es/villa, old and new build, in
// pixels per transition (panel = the painted `.container-default` boxes of the section, first top to last bottom; the hero = its content box
// `.hf-content` bottom, i.e. under the button; the closing block = its panel). Also: the hero's riding span (front → hall, 61 frames) in px per
// frame, and where the caption "Visita en curso · 11:40" sits in relation to the headline's right edge. Stills at the two spots of the owner's
// screenshots (after the plans, after "Empiezan tus 14 días"). .rep/.m3d/.plans/.trust/.faqs/.closing carry `content-visibility: auto`
// (globals.css 899), so an off-screen section reports its placeholder height — the probe scrolls through the whole page once before measuring.
// usage: MSYS_NO_PATHCONV=1 node ./abstand-1412.mjs <base> <build> [flags=dpr15] [WxH=1920x1080] [dpr=1] [outdir=.] [path=/es/villa]
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const [base, build, flags = "dpr15", size = "1920x1080", dprS = "1", outdir = ".", path = "/es/villa"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number), DPR = Number(dprS);
const phone = W < 700;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: phone, hasTouch: phone, locale: "es-ES" });
const p = await ctx.newPage(); const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 160)); });
await p.goto(`${base}${path}${path.includes("villa") ? `?ride=${flags}` : ""}`, { waitUntil: "networkidle" });
await p.waitForTimeout(2500);
// one pass through the page so every content-visibility section has been laid out once (its size is then remembered)
let maxY = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (let y = 0; y <= maxY + 600; y += Math.round(H * 0.6)) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(70); maxY = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight); }
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600);

const data = await p.evaluate(({ W, H, phone }) => {
  const y0 = scrollY;
  const Q = (s) => document.querySelector(s);
  const rect = (el) => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top + y0), bottom: Math.round(r.bottom + y0), left: Math.round(r.left), right: Math.round(r.right), h: Math.round(r.height) }; };
  const ORDER = [[".hf", "hero"], ["#pain", "pain"], ["#demo", "demo"], [".flow", "flow"], ["#functions", "functions"], ["#strengths", "strengths"], ["#report", "report"], ["#model-3d", "model-3d"], ["#plans", "plans"], ["#start", "start"], ["#behind", "behind"], ["#faq", "faq"], [".closing", "closing"]];
  const panels = [];
  for (const [sel, name] of ORDER) {
    const s = Q(sel); if (!s) { panels.push({ sel, name, missing: true }); continue; }
    let box;
    if (sel === ".hf") { const c = s.querySelector(".hf-content"); const sr = rect(s), cr = rect(c ?? s); box = { top: sr.top, bottom: cr.bottom, contentBottom: cr.bottom, sectionBottom: sr.bottom }; }
    else if (sel === ".closing") box = rect(s.querySelector(".closing-panel") ?? s);
    else { const cs = [...s.querySelectorAll(":scope > .container-default")]; box = cs.length ? { top: rect(cs[0]).top, bottom: rect(cs[cs.length - 1]).bottom } : rect(s); }
    const cs = getComputedStyle(s);
    panels.push({ sel, name, section: rect(s), box, marginTop: Math.round(parseFloat(cs.marginTop)), padTop: Math.round(parseFloat(cs.paddingTop)), padBottom: Math.round(parseFloat(cs.paddingBottom)) });
  }
  const cv = Q(".closing-view"); const closingView = cv ? { ...rect(cv), display: getComputedStyle(cv).display } : null;
  const transitions = [];
  for (let i = 0; i + 1 < panels.length; i++) {
    const a = panels[i], c = panels[i + 1]; if (a.missing || c.missing) continue;
    const gap = c.box.top - a.box.bottom;
    transitions.push({ from: a.name, to: c.name, gapPx: gap, gapVh: Number((gap / H * 100).toFixed(1)), marginTopNext: c.marginTop, sectionGap: c.section.top - a.section.bottom });
  }
  // the hero's riding span: .hf top → first section's top (villa-stage.tsx measure(): a span reaches to the next section's top)
  const hf = panels[0], first = panels.find((x, i) => i > 0 && !x.missing);
  const header = Q("header")?.getBoundingClientRect().height ?? 64;
  const bandBottom = header + W * 1.25 + 16;
  const arrive = phone && bandBottom < H * 0.8 ? bandBottom : H * 0.34;
  const spanLen = first ? first.section.top - hf.section.top : 0;
  const dist = Math.max(1, spanLen - arrive);
  const ride = { spanPx: spanLen, arrivePx: Math.round(arrive), distPx: Math.round(dist), frames: 61, pxPerFrame: Number((dist / 61).toFixed(1)) };
  // the caption on the picture
  const mark = Q(".hf-mark"), h1 = Q(".hf-h1"), content = Q(".hf-content");
  const mr = mark ? mark.getBoundingClientRect() : null, hr = h1 ? h1.getBoundingClientRect() : null, cr = content ? content.getBoundingClientRect() : null;
  const gutter = content ? parseFloat(getComputedStyle(content).paddingRight) : NaN;
  const caption = mark ? { text: mark.textContent.trim(), left: Math.round(mr.left), right: Math.round(mr.right), top: Math.round(mr.top), bottom: Math.round(mr.bottom), fromViewportRight: Math.round(W - mr.right), h1Right: hr ? Math.round(hr.right) : null, contentRight: cr ? Math.round(cr.right - gutter) : null, beyondH1Right: hr ? Math.round(mr.right - hr.right) : null, beyondContentRight: cr ? Math.round(mr.right - (cr.right - gutter)) : null, cssRight: getComputedStyle(mark).right } : null;
  // the example day's six cards: top of each picture box and of each card (the owner's point 1)
  const day = [...document.querySelectorAll(".at-day-k15 .at-moment")].map((m) => { const pic = m.querySelector(".at-moment-pic"); const r = m.getBoundingClientRect(), pr = pic?.getBoundingClientRect(); return { time: m.getAttribute("data-day-moment"), cardTop: Math.round(r.top + y0), picTop: pr ? Math.round(pr.top + y0) : null, picH: pr ? Math.round(pr.height) : null, cardH: Math.round(r.height) }; });
  // the hero scene's delays (the owner's point 2)
  const delays = Object.fromEntries([[".hf-scene-msg", "msg"], [".hf-scene-task", "task"], [".hf-scene-task .hf-scene-label", "taskLabel"], [".hf-scene-task-title", "taskTitle"], [".hf-scene-sub", "taskSub"], [".hf-scene-status", "taskStatus"], [".hf-scene-mark", "mark"]].map(([s, k]) => [k, Q(s)?.style.getPropertyValue("--d") || getComputedStyle(Q(s) ?? document.body).animationDelay]));
  return { scrollHeight: document.documentElement.scrollHeight, panels, closingView, transitions, ride, caption, day, delays };
}, { W, H, phone });

// stills at the owner's two spots: the panel's lower edge 160 px under the top of the window, so the gap after it fills the picture
const shots = [];
if (path.includes("villa")) for (const [from, tag] of [["hero", "nach-knopf"], ["plans", "nach-paketvergleich"], ["start", "nach-empiezan"]]) {
  const pa = data.panels.find((x) => x.name === from); if (!pa || pa.missing) continue;
  const y = Math.max(0, pa.box.bottom - 160);
  await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(900);
  const file = `${outdir}/${build}-abstand-${W}-${tag}.png`;
  await p.screenshot({ path: file });
  shots.push({ tag, scrollY: y, file });
}
const out = { build, base, path, flags, viewport: `${W}x${H}`, dpr: DPR, ...data, shots, errors };
const tag = path.replace(/\W+/g, "-").replace(/^-|-$/g, "");
writeFileSync(`${outdir}/${build}-abstand-${tag}-${flags}-${W}.json`, JSON.stringify(out, null, 1));
console.log(`build ${build} ${path} ${W}x${H} flags=${flags} scrollHeight ${data.scrollHeight} errors ${errors.length}`);
console.log("| from → to | gap px | vh | margin-top next |");
for (const t of data.transitions) console.log(`| ${t.from} → ${t.to} | ${t.gapPx} | ${t.gapVh} | ${t.marginTopNext} |`);
console.log("ride", JSON.stringify(data.ride));
console.log("caption", JSON.stringify(data.caption));
console.log("day", JSON.stringify(data.day));
console.log("delays", JSON.stringify(data.delays));
if (data.closingView) console.log("closing-view", JSON.stringify(data.closingView));
await b.close();

// RV6 — the BASELINE for K-20 / K-21, taken on 9fcddb4 while it is still on the alias. After the K-20/K-21 push these numbers
// are unreachable, and two of Redesign's criteria quote them ("all other cells identical to 9fcddb4", "panel height and button
// dimensions +/- 1 px against 9fcddb4"). Prose is not a baseline; this file is.
// It also settles three instrument questions BEFORE the build, so the yardstick cannot be unmeasurable:
//   (1) does Chrome request /media/photos/hero-k1-960.webp at 1366 AT ALL - the closing panel's background is on an off-screen
//       element, and Chrome defers those, so "no request" would be vacuous unless the panel is scrolled into view first;
//   (2) what getComputedStyle reports for a ::before that does not exist (control element) - criterion K-21 a) says content
//       "none", and if Chrome says "normal" that criterion would fail a correct build;
//   (3) the painted backdrop behind the closing text, from real screenshot pixels, so the contrast check measures the render
//       instead of re-reading the hex values out of globals.css.
// Usage: node base9fcddb4.mjs <base> <outfile> <shotdir>
import { writeFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
const BASE = process.argv[2], OUT = process.argv[3], SHOTS = process.argv[4];
const CDP = 9477, sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
const t = list.find((x) => x.type === "page");
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map(); let reqs = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === "Network.requestWillBeSent") reqs.push(m.params.request.url);
});
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => {
  const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { __error: (r.result.exceptionDetails.exception?.description || "").slice(0, 300) };
  return r.result?.result?.value;
};
const build = async () => { const j = await (await fetch(`${BASE}/api/build`)).json(); return `${j.commit}|${j.deployment}`; };
const PIN_START = await build();
await send("Page.enable"); await send("Network.enable");

/* ---- PNG -> pixels (Chrome gives 8-bit, non-interlaced, colour type 6 or 2) ---- */
function pngPixels(b64) {
  const buf = Buffer.from(b64, "base64");
  let off = 8, w = 0, h = 0, ct = 6, bd = 8; const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off), type = buf.toString("ascii", off + 4, off + 8), data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bd = data[8]; ct = data[9]; }
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  if (bd !== 8 || (ct !== 6 && ct !== 2)) throw new Error(`unsupported png ct=${ct} bd=${bd}`);
  const ch = ct === 6 ? 4 : 3, raw = inflateSync(Buffer.concat(idat)), stride = w * ch, out = Buffer.alloc(h * stride);
  let p = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[p++]; const line = raw.subarray(p, p + stride); p += stride;
    const cur = out.subarray(y * stride, (y + 1) * stride), prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? cur[x - ch] : 0, bb = prev ? prev[x] : 0, c = prev && x >= ch ? prev[x - ch] : 0; let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += bb; else if (f === 3) v += (a + bb) >> 1;
      else if (f === 4) { const pa = Math.abs(bb - c), pb = Math.abs(a - c), pc = Math.abs(a + bb - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? bb : c; }
      cur[x] = v & 255;
    }
  }
  return { w, h, ch, data: out };
}
const lin = (u) => { const s = u / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
const lumOf = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
function stats(img, box, exclude) {
  const L = [];
  const x0 = Math.max(0, Math.round(box.x)), y0 = Math.max(0, Math.round(box.y));
  const x1 = Math.min(img.w, Math.round(box.x + box.w)), y1 = Math.min(img.h, Math.round(box.y + box.h));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (exclude && exclude.some((e) => x >= e.x && x < e.x + e.w && y >= e.y && y < e.y + e.h)) continue;
    const i = (y * img.w + x) * img.ch;
    L.push(lumOf(img.data[i], img.data[i + 1], img.data[i + 2]));
  }
  if (L.length === 0) return null;
  L.sort((a, b) => a - b);
  const mean = L.reduce((s, v) => s + v, 0) / L.length;
  const sd = Math.sqrt(L.reduce((s, v) => s + (v - mean) * (v - mean), 0) / L.length);
  const q = (f) => L[Math.min(L.length - 1, Math.max(0, Math.round(f * (L.length - 1))))];
  return { n: L.length, min: +L[0].toFixed(5), p10: +q(0.1).toFixed(5), mean: +mean.toFixed(5), p95: +q(0.95).toFixed(5), max: +L[L.length - 1].toFixed(5), sd: +sd.toFixed(5) };
}

/* ---- what the page is asked ---- */
const PLANS = `(function(){
  function norm(s){ return (s||"").replace(/\\s+/g," ").trim(); }
  function vis(el){ var r = el.getBoundingClientRect(), c = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && c.display !== "none" && c.visibility !== "hidden"; }
  var out = { table: [], cards: [], tableVisible: false, cardsVisible: false, legend: "", groups: [] };
  var tbl = document.querySelector("[data-plans-table]"), cards = document.querySelector("[data-plans-cards]");
  out.tableVisible = !!tbl && vis(tbl); out.cardsVisible = !!cards && vis(cards);
  if (tbl) {
    var grp = tbl.querySelectorAll("[data-plan-group]");
    for (var g = 0; g < grp.length; g++) {
      var head = grp[g].querySelector(".plans-cell-group");
      out.groups.push({ group: grp[g].getAttribute("data-plan-group"), title: norm(head ? head.textContent : ""), rows: grp[g].querySelectorAll("[data-plan-row]").length });
    }
    var rows = tbl.querySelectorAll("[data-plan-row]");
    for (var i = 0; i < rows.length; i++) {
      var key = rows[i].getAttribute("data-plan-row");
      var nameEl = rows[i].querySelector(".plans-cell-name span:last-child");
      var cells = [];
      var cols = rows[i].querySelectorAll("[data-plan-col]");
      for (var j = 0; j < cols.length; j++) {
        var c = cols[j].querySelector("[data-plan-cell]");
        cells.push({ plan: cols[j].getAttribute("data-plan-col"), state: c ? c.getAttribute("data-plan-cell") : null,
          aria: c ? (c.getAttribute("aria-label") || norm(c.textContent)) : null, svg: c ? (c.querySelector("svg") ? c.querySelector("svg").getAttribute("class") || "svg" : null) : null,
          visible: c ? vis(c) : false });
      }
      out.table.push({ i: i, key: key, name: norm(nameEl ? nameEl.textContent : ""), cells: cells });
    }
  }
  if (cards) {
    var cs = cards.querySelectorAll("[data-plan-card]");
    for (var k = 0; k < cs.length; k++) {
      var plan = cs[k].getAttribute("data-plan-card");
      var fold = cs[k].querySelector("[data-plan-fold]");
      var rs = cs[k].querySelectorAll(".plans-card-row");
      var list = [];
      for (var m = 0; m < rs.length; m++) {
        var cc = rs[m].querySelector("[data-plan-cell]"), nm = rs[m].querySelector(".plans-card-row-name");
        list.push({ i: m, state: rs[m].getAttribute("data-state"), cellState: cc ? cc.getAttribute("data-plan-cell") : null,
          aria: cc ? (cc.getAttribute("aria-label") || norm(cc.textContent)) : null, name: norm(nm ? nm.textContent : ""), visible: cc ? vis(cc) : false });
      }
      out.cards.push({ plan: plan, foldOpen: fold ? fold.getAttribute("data-open") : null, rows: list });
    }
  }
  var lg = document.querySelector("[data-plans-legend]"); out.legend = norm(lg ? lg.textContent : "");
  var sec = document.querySelector("#plans");
  out.plansSectionText = norm(sec ? sec.innerText : "");
  out.gmailOutlookInPlans = out.plansSectionText.toLowerCase().indexOf("outlook") !== -1;
  var mb = document.querySelector('[data-plan-row="mailboxConnection"]');
  out.mailboxRowPresent = !!mb;
  return out;
})()`;

const CLOSING = `(function(){
  function norm(s){ return (s||"").replace(/\\s+/g," ").trim(); }
  var p = document.querySelector(".closing-panel");
  if (!p) return { __missing: true };
  p.scrollIntoView({ block: "center", behavior: "instant" });
  var cs = getComputedStyle(p), bf = getComputedStyle(p, "::before"), af = getComputedStyle(p, "::after");
  // control: an element that has no ::before rule at all, so we learn what Chrome reports for a pseudo that does not exist
  var ctrlEl = document.querySelector(".closing-h2") || p;
  var ctrl = getComputedStyle(ctrlEl, "::before");
  function one(sel){ var e = p.querySelector(sel); if (!e) return null; var r = e.getBoundingClientRect(), c = getComputedStyle(e);
    return { sel: sel, text: norm(e.textContent).slice(0,80), x: +r.left.toFixed(2), y: +r.top.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2),
      color: c.color, fontSize: c.fontSize, bg: c.backgroundColor, border: c.borderTopWidth + " " + c.borderTopColor }; }
  var pr = p.getBoundingClientRect();
  return {
    panel: { x: +pr.left.toFixed(2), y: +pr.top.toFixed(2), w: +pr.width.toFixed(2), h: +pr.height.toFixed(2),
      backgroundImage: cs.backgroundImage, backgroundColor: cs.backgroundColor, boxShadow: cs.boxShadow, padding: cs.padding, borderRadius: cs.borderRadius, overflow: cs.overflow },
    before: { content: bf.content, backgroundImage: bf.backgroundImage, opacity: bf.opacity, filter: bf.filter, display: bf.display, position: bf.position },
    after: { content: af.content, backgroundImage: af.backgroundImage },
    controlBefore: { on: ".closing-h2", content: ctrl.content, backgroundImage: ctrl.backgroundImage, display: ctrl.display },
    imgsInside: p.querySelectorAll("img, picture, video").length,
    bgImagesInside: (function(){ var n = 0, all = p.querySelectorAll("*"); for (var i=0;i<all.length;i++){ var b = getComputedStyle(all[i]).backgroundImage; if (b && b !== "none") n++; } return n; })(),
    h2: one(".closing-h2"), line: one(".closing-line"), small: one(".closing-small"),
    ctaMain: one(".closing-cta-main"), ctaSecond: one(".closing-cta-second"),
    text: norm(p.innerText)
  };
})()`;

const rows = [];
const prefix = (loc, w) => `${SHOTS}/base-${loc}-${w}`;
// phone widths FIRST, cache cleared per row: a larger cached candidate would otherwise decide the image reads (RV6's standing rule)
for (const [w, h] of [[360, 640], [390, 844], [1366, 768]]) for (const loc of ["es", "en"]) {
  await send("Network.clearBrowserCache"); await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  reqs = [];
  await send("Page.navigate", { url: `${BASE}/${loc}` });
  await sleep(6000);
  const heroReqsBeforeScroll = reqs.filter((u) => /hero-k1-/.test(u)).map((u) => u.split("/").pop());

  // open every card fold on the phone, so the card matrix is read in the state a visitor sees after the tap
  const folds = await ev(`(function(){ var bs = document.querySelectorAll("[data-plan-fold-button]"); var n = 0;
    for (var i = 0; i < bs.length; i++) { var c = getComputedStyle(bs[i]);
      if (c.display !== "none" && bs[i].getAttribute("aria-expanded") === "false") { bs[i].scrollIntoView({block:"center",behavior:"instant"}); bs[i].click(); n++; } }
    return { clicked: n, total: bs.length }; })()`);
  await sleep(700);
  const plans = await ev(PLANS);

  // the closing panel: scroll it into view and WAIT, so a deferred background image gets its chance to be requested
  const closing = await ev(CLOSING);
  await sleep(2500);
  const heroReqsAfterScroll = reqs.filter((u) => /hero-k1-/.test(u)).map((u) => u.split("/").pop());

  // painted pixels of the panel, with the text and button boxes excluded from the backdrop statistics
  let pixels = null;
  if (closing && closing.panel) {
    const clip = { x: Math.max(0, closing.panel.x), y: Math.max(0, closing.panel.y), width: closing.panel.w, height: Math.min(closing.panel.h, h - Math.max(0, closing.panel.y)), scale: 1 };
    const shot = await send("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: false });
    const b64 = shot.result?.data;
    if (b64) {
      writeFileSync(`${prefix(loc, w)}-closing.png`, Buffer.from(b64, "base64"));
      const img = pngPixels(b64);
      const rel = (o) => o ? { x: o.x - clip.x, y: o.y - clip.y, w: o.w, h: o.h } : null;
      const boxes = ["h2", "line", "small", "ctaMain", "ctaSecond"].map((k) => rel(closing[k])).filter(Boolean);
      const backdrop = stats(img, { x: 0, y: 0, w: img.w, h: img.h }, boxes);
      const texts = {};
      for (const k of ["h2", "line", "small"]) {
        const b = rel(closing[k]); if (!b) continue;
        const s = stats(img, b, null);
        if (s) texts[k] = { glyph_p95: s.p95, backdrop_p10: s.p10, contrast_p95_vs_p10: +ratio(s.p95, s.p10).toFixed(2),
          worst_vs_panel_backdrop: backdrop ? +ratio(s.p95, backdrop.max).toFixed(2) : null };
      }
      pixels = { clip: { w: img.w, h: img.h }, backdrop, texts };
    }
  }

  // the whole page's visible text, after a scroll-through: makes "no text delta outside the row name" measurable later
  await ev(`(function(){ var y = 0, step = Math.round(innerHeight * 0.8); while (y < document.body.scrollHeight) { scrollTo(0, y); y += step; } scrollTo(0, document.body.scrollHeight); return true; })()`);
  await sleep(900);
  const pageText = await ev(`(document.body.innerText || "").replace(/\\s+/g, " ").trim()`);

  const mb = plans && plans.table ? plans.table.find((r) => r.key === "mailboxConnection") : null;
  const mbCard = plans && plans.cards ? plans.cards.map((c) => ({ plan: c.plan, row: c.rows.find((r) => /correo|mailbox|Gmail|Outlook/i.test(r.name)) || null })) : null;
  rows.push({ viewport: `${w}x${h}`, locale: loc, folds, plans, closing, pixels,
    heroReqsBeforeScroll, heroReqsAfterScroll,
    req960AfterScroll: heroReqsAfterScroll.filter((f) => f === "hero-k1-960.webp").length,
    req1920AfterScroll: heroReqsAfterScroll.filter((f) => f === "hero-k1-1920.webp").length,
    mailboxRow: mb ? { name: mb.name, cells: mb.cells } : null, mailboxCardRows: mbCard,
    pageTextLength: typeof pageText === "string" ? pageText.length : null, pageText });
  const pairs = plans && plans.table ? plans.table.reduce((n, r) => n + r.cells.length, 0) : 0;
  console.error(`${loc} ${w}x${h}: table rows ${plans?.table?.length} (${pairs} pairs), cards ${plans?.cards?.length}, folds ${JSON.stringify(folds)}`);
  console.error(`    mailbox row: "${mb?.name}" -> ${JSON.stringify(mb?.cells?.map((c) => c.state))}`);
  console.error(`    hero reqs before scroll ${JSON.stringify(heroReqsBeforeScroll)} | after ${JSON.stringify(heroReqsAfterScroll)}`);
  console.error(`    panel ${closing?.panel?.w}x${closing?.panel?.h} bgImg=${(closing?.panel?.backgroundImage || "").slice(0, 60)} before.content=${closing?.before?.content} before.bg=${(closing?.before?.backgroundImage || "").slice(0, 50)}`);
  console.error(`    control ::before (no rule) -> content=${closing?.controlBefore?.content} bg=${closing?.controlBefore?.backgroundImage}`);
  console.error(`    backdrop sd=${pixels?.backdrop?.sd} min=${pixels?.backdrop?.min} max=${pixels?.backdrop?.max} | contrast ${JSON.stringify(pixels?.texts)}`);
}
const PIN_END = await build();
const out = { probe: "base9fcddb4", purpose: "baseline for K-20/K-21, taken while 9fcddb4 is still on the alias", base: BASE,
  pin_start: PIN_START, pin_end: PIN_END, pinned: PIN_START === PIN_END, when: new Date().toISOString(), rows };
writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pinned: out.pinned, rows: rows.length }, null, 1));
ws.close();

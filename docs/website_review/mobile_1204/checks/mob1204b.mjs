// RV6 — Handy (390x844) gegen Schreibtisch (1440x900) auf dem Alias.
// Audit-Auftrag 04.12. abends, Owner-Frage "ist unsere mobile Ansicht genauso modern wie Desktop?".
//
// WARUM DIESE SONDE ANDERS MISST ALS MEIN ERSTER VERSUCH (mob1204.mjs, verworfen):
// Die Abschnitte der Seite tragen `content-visibility: auto`. Der Browser rendert Inhalt ausserhalb
// des Blickfelds NICHT, und zwar in BEIDE Richtungen - er wird beim Verlassen des Blickfelds wieder
// ausgeworfen. Belegt an #plans auf /es, 390 px (diag.mjs):
//     ganz oben:            innerText 0 Zeichen, Hoehe 972 px
//     in den Blick gerollt: innerText 1285 Zeichen, Hoehe 1652 px
//     wieder ganz oben:     innerText 0 Zeichen
//     textContent bleibt in allen drei Staenden 5281 Zeichen
// Daraus folgt zwingend:
//   (a) `innerText` ist als Mass nur gueltig, WAEHREND der Abschnitt im Blick steht.
//   (b) Die Hoehe eines Abschnitts ausserhalb des Blicks ist der Platzhalter aus
//       `contain-intrinsic-size`, nicht die echte Hoehe. Eine Messung vom Seitenanfang aus waere
//       durchweg falsch - genau das haette "fehlt am Handy" erfunden, wo nichts fehlt.
//   (c) Fuer "ist Text ueberhaupt da" taugt nur `textContent`.
// Diese Sonde geht die Abschnitte deshalb EINZELN an, rollt jeden in die Mitte des Blickfelds,
// wartet, und misst ihn dort. Kosten sind dieselben wie bei einem Durchlauf, die Zahlen sind gueltig.
//
// Weitere Lehren von heute, hier eingebaut:
//   - Eine Klasse kann je Breite doppelt vergeben sein (m-hide/m-only): nie querySelector darauf,
//     und "fehlt am Handy" wird getrennt in nicht-im-DOM / display:none (Absicht) / sichtbar-ohne-Flaeche.
//   - Jede Aufnahme behauptet, was sie zeigt: Groesse, Bytes, Farbanzahl je Querband. Ein einfarbiges
//     Band, wo laut Inventar Inhalt steht, ist VOID - nie ein Befund und nie ein Bestehen.
//   - Build-Bindung am Anfang UND am Ende; bewegt sich der Build, ist der Lauf VOID.
//
// Aufruf: node mob1204b.mjs <outJson> <shotDir>
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { inflateSync } from "node:zlib";

const BASE = "https://nuovasolution-design-preview-git-we-eeb43f-nuovasolajs-projects.vercel.app";
const OUT = process.argv[2], SHOTS = process.argv[3];
const PORT = 9483;
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

// Oeffentlich erreichbare Kundenseiten. /es/trial antwortet 307 auf /contact und ist keine eigene
// Seite. app/, social/, onboarding/, preview/ sind keine Kundenseiten und bleiben draussen.
const ROUTES = [
  { key: "home", path: "/es", locales: ["es", "en"], full: true },
  { key: "platform", path: "/es/platform", locales: ["es", "en"], full: true },
  { key: "cap-ai-sales-agent", path: "/es/platform/ai-sales-agent", locales: ["es"] },
  { key: "cap-lead-intelligence", path: "/es/platform/lead-intelligence", locales: ["es"] },
  { key: "cap-crm", path: "/es/platform/crm", locales: ["es"] },
  { key: "cap-daily-assistant", path: "/es/platform/daily-assistant", locales: ["es"] },
  { key: "packages", path: "/es/packages", locales: ["es", "en"], full: true },
  { key: "faq", path: "/es/faq", locales: ["es", "en"], full: true },
  { key: "contact", path: "/es/contact", locales: ["es"] },
  { key: "example-report", path: "/es/example-report", locales: ["es"] },
  { key: "legal-privacy", path: "/es/legal/privacy", locales: ["es"] },
  { key: "login", path: "/es/login", locales: ["es"] },
  { key: "signup", path: "/es/signup", locales: ["es"] },
  { key: "rundgang", path: "/es/rundgang", locales: ["es"] },
];
// Handy zuerst, Zwischenspeicher je Zeile geleert: eine groessere zwischengespeicherte Bildkandidatin
// wuerde sonst die Bildlesung entscheiden (stehende RV6-Regel seit 03.12.).
const WIDTHS = [
  { tag: "m390", w: 390, h: 844, mobile: true, dsf: 1 },
  { tag: "d1440", w: 1440, h: 900, mobile: false, dsf: 1 },
];
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const ONLYW = (process.env.ONLYW || "").split(",").filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------- CDP ----------------
let ws, nextId = 1, pending = new Map(), sessionId = null;
function send(method, params = {}, useSession = true) {
  const id = nextId++; const msg = { id, method, params };
  if (useSession && sessionId) msg.sessionId = sessionId;
  ws.send(JSON.stringify(msg));
  return new Promise((res, rej) => { pending.set(id, { res, rej });
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("CDP timeout " + method)); } }, 120000); });
}
async function ev(expr, aw = true) {
  const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: aw });
  if (r.exceptionDetails) throw new Error("JS: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result?.value;
}

// ---------------- PNG: Farbanzahl je Querband ----------------
function pngBands(buf, nBands = 12) {
  let off = 8, w = 0, h = 0, ct = 6; const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off), type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; }
    else if (type === "IDAT") idat.push(data); else if (type === "IEND") break;
    off += 12 + len;
  }
  if (!w || !h || !idat.length) return { w, h, bands: [], ok: false, why: "kein IHDR/IDAT" };
  if (ct !== 2 && ct !== 6) return { w, h, bands: [], ok: true, why: "Farbtyp " + ct + " nicht entpackt" };
  const ch = ct === 6 ? 4 : 3, stride = w * ch;
  let raw; try { raw = inflateSync(Buffer.concat(idat)); } catch (e) { return { w, h, bands: [], ok: false, why: "inflate: " + e.message }; }
  const out = Buffer.alloc(h * stride); let p = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[p++]; const line = raw.subarray(p, p + stride); p += stride;
    const cur = out.subarray(y * stride, (y + 1) * stride), prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? cur[x - ch] : 0, bb = prev ? prev[x] : 0, c = prev && x >= ch ? prev[x - ch] : 0;
      let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += bb; else if (f === 3) v += (a + bb) >> 1;
      else if (f === 4) { const pa = Math.abs(bb - c), pb = Math.abs(a - c), pc = Math.abs(a + bb - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? bb : c; }
      cur[x] = v & 255;
    }
  }
  const bands = [], bh = Math.max(1, Math.floor(h / nBands));
  const stepX = Math.max(1, Math.floor(w / 200));
  for (let b = 0; b < nBands; b++) {
    const y0 = b * bh, y1 = Math.min(h, y0 + bh);
    const seen = new Set(); const stepY = Math.max(1, Math.floor((y1 - y0) / 60));
    for (let y = y0; y < y1; y += stepY) for (let x = 0; x < w; x += stepX) {
      const i = (y * w + x) * ch; seen.add((out[i] << 16) | (out[i + 1] << 8) | out[i + 2]);
      if (seen.size > 40) break;
    }
    bands.push(seen.size);
  }
  return { w, h, bands, ok: bands.filter((n) => n <= 1).length === 0, why: "" };
}

// ---------------- Inventar: stabil, unabhaengig vom Rendern ----------------
// textContent statt innerText, damit `content-visibility` das Ergebnis nicht faelscht.
const INVENTORY = `(function(){
  function path(e){ var s=e.tagName.toLowerCase(); if(e.id) s+="#"+e.id;
    var cl=(e.className&&typeof e.className==="string")?e.className.trim().split(/\\s+/).slice(0,3).join("."):""; if(cl) s+="."+cl; return s; }
  function tc(e){ return (e.textContent||"").replace(/\\s+/g," ").trim(); }
  var nodes = document.querySelectorAll("main section, main > div > section, section");
  var out=[], seen=new Set();
  for (var i=0;i<nodes.length;i++){
    var s=nodes[i];
    if (s.closest("header")||s.closest("footer")) continue;
    if (s.parentElement && s.parentElement.closest("section")) continue;   // nur die aeussersten
    var k = path(s)+"|"+tc(s).slice(0,40);
    if (seen.has(k)) continue; seen.add(k);
    var head = s.querySelector("h1,h2,h3");
    out.push({ idx: out.length, sel: path(s), id: s.id||null,
      label: (head? tc(head) : (s.getAttribute("aria-label")||s.id||path(s))).slice(0,70),
      textChars: tc(s).length,
      contentVisibility: getComputedStyle(s).contentVisibility,
      displayNone: getComputedStyle(s).display==="none" });
  }
  return { sections: out, title: document.title,
    bodyTextChars: (document.body.textContent||"").replace(/\\s+/g," ").trim().length,
    docHeight: document.documentElement.scrollHeight };
})()`;

// ---------------- Messung EINES Abschnitts, waehrend er im Blick steht ----------------
function measureSection(idx) {
  return `(async function(){
  function path(e){ var s=e.tagName.toLowerCase(); if(e.id) s+="#"+e.id;
    var cl=(e.className&&typeof e.className==="string")?e.className.trim().split(/\\s+/).slice(0,3).join("."):""; if(cl) s+="."+cl; return s; }
  function it(e){ return (e.innerText||"").replace(/\\s+/g," ").trim(); }
  function vis(e){ var c=getComputedStyle(e); if(c.display==="none"||c.visibility==="hidden"||parseFloat(c.opacity||"1")===0) return false;
    var r=e.getBoundingClientRect(); return r.width>0.5 && r.height>0.5; }

  var nodes = document.querySelectorAll("main section, main > div > section, section");
  var list=[], seen=new Set();
  for (var i=0;i<nodes.length;i++){ var s=nodes[i];
    if (s.closest("header")||s.closest("footer")) continue;
    if (s.parentElement && s.parentElement.closest("section")) continue;
    var tcs=(s.textContent||"").replace(/\\s+/g," ").trim();
    var k=path(s)+"|"+tcs.slice(0,40); if(seen.has(k)) continue; seen.add(k);
    list.push(s); }
  var s = list[${idx}];
  if (!s) return { missing: true };

  // in die Mitte des Blickfelds rollen und das Rendern abwarten
  s.scrollIntoView({ block: "center" });
  await new Promise(function(r){ setTimeout(r, 900); });

  var r = s.getBoundingClientRect(), cs = getComputedStyle(s);
  var vw = window.innerWidth;

  // Tap-Ziele in diesem Abschnitt
  var taps=[], tl=s.querySelectorAll("a[href], button, [role=button], input:not([type=hidden]), select, textarea, summary");
  for (var i=0;i<tl.length;i++){ var e=tl[i]; if(!vis(e)) continue;
    var rr=e.getBoundingClientRect(); var ms=Math.min(rr.width, rr.height);
    if (ms < 44) taps.push({ sel: path(e), w:+rr.width.toFixed(1), h:+rr.height.toFixed(1),
      text: it(e).slice(0,40), href: e.getAttribute("href")||null, inProse: !!e.closest("p, li, dd") }); }

  // Schrift unter 14 px, nach Klasse und Groesse gebuendelt
  var small={}, leaves=s.querySelectorAll("*");
  for (var i=0;i<leaves.length;i++){ var e=leaves[i]; if(e.children.length>0) continue;
    var t=it(e); if(!t) continue; if(!vis(e)) continue;
    var fs=parseFloat(getComputedStyle(e).fontSize);
    if (fs < 14){ var cl=(typeof e.className==="string"? e.className.trim().split(/\\s+/)[0] : "")||e.tagName.toLowerCase();
      var k=cl+" @"+fs.toFixed(2)+"px"; if(!small[k]) small[k]={count:0, sample:t.slice(0,46)}; small[k].count++; } }

  // Bilder
  var imgs=[], il=s.querySelectorAll("img");
  for (var i=0;i<il.length;i++){ var e=il[i]; if(!vis(e)) continue;
    var rr=e.getBoundingClientRect(), c2=getComputedStyle(e);
    var nw=e.naturalWidth, nh=e.naturalHeight;
    var rAR = rr.height>0? rr.width/rr.height : 0, nAR = nh>0? nw/nh : 0;
    imgs.push({ sel: path(e), rendered:[+rr.width.toFixed(1), +rr.height.toFixed(1)], natural:[nw,nh],
      objectFit: c2.objectFit, src:(e.currentSrc||e.src||"").split("/").pop().slice(0,56),
      oversize: rr.width>0? +(nw/(rr.width*window.devicePixelRatio)).toFixed(2) : null,
      distorted: !!(nAR>0 && rAR>0 && Math.abs(rAR-nAR)/nAR > 0.02 && (c2.objectFit==="fill"||c2.objectFit==="none"||c2.objectFit==="")) }); }

  // abgeschnittener Inhalt
  var clip=[], cn=s.querySelectorAll("*");
  for (var i=0;i<cn.length;i++){ var e=cn[i]; if(!vis(e)) continue;
    var c3=getComputedStyle(e);
    if (c3.overflow==="visible"&&c3.overflowX==="visible"&&c3.overflowY==="visible") continue;
    if (e.scrollWidth > e.clientWidth+2 || e.scrollHeight > e.clientHeight+2){
      var t=it(e); if(!t) continue;
      clip.push({ sel: path(e), client:[e.clientWidth,e.clientHeight], scroll:[e.scrollWidth,e.scrollHeight],
        overflow: c3.overflow+"/"+c3.overflowX+"/"+c3.overflowY, text: t.slice(0,46) });
      if (clip.length>=8) break; } }

  // waagerechter Ueberlauf, verursacht in diesem Abschnitt
  var over=[], on=s.querySelectorAll("*");
  for (var i=0;i<on.length;i++){ var e=on[i]; if(!vis(e)) continue;
    var c4=getComputedStyle(e); if(c4.position==="fixed") continue;
    var rr=e.getBoundingClientRect();
    if (rr.right > vw+1 || rr.left < -1){
      over.push({ sel: path(e), left:+rr.left.toFixed(1), right:+rr.right.toFixed(1), w:+rr.width.toFixed(1), text: it(e).slice(0,40) });
      if (over.length>=8) break; } }

  // Stapel in diesem Abschnitt: Reihenfolge der Kinder
  var stacks=[];
  [".plans-cards",".trust-lines",".rep-cards",".ch-extra-row","[data-platform-sections]","ol","ul"].forEach(function(sel){
    var c=s.querySelector(sel); if(!c) return; if(c.children.length<2) return;
    var cc=getComputedStyle(c); if(cc.display.indexOf("grid")<0 && cc.display.indexOf("flex")<0) return;
    var kids=[]; for(var j=0;j<Math.min(c.children.length,8);j++){ var k=c.children[j];
      var hh=k.querySelector("h2,h3,h4,dt,[class*=t-heading]");
      var kr=k.getBoundingClientRect();
      kids.push({ i:j, label:(hh? it(hh) : it(k)).slice(0,34), h:Math.round(kr.height), w:Math.round(kr.width),
        y:Math.round(kr.top), position:getComputedStyle(k).position, visible: vis(k) }); }
    stacks.push({ container: sel, display: cc.display, gridCols: cc.gridTemplateColumns.split(" ").length,
      overflowX: cc.overflowX, count: c.children.length, kids: kids }); });

  return { missing:false, sel: path(s), id: s.id||null,
    inViewScrollY: Math.round(window.scrollY),
    rect: { y: Math.round(r.top + window.scrollY), h: Math.round(r.height), w: Math.round(r.width) },
    contentVisibility: cs.contentVisibility, display: cs.display, visible: vis(s),
    innerChars: it(s).length,
    textChars: (s.textContent||"").replace(/\\s+/g," ").trim().length,
    tapsUnder44: taps, textUnder14: small, images: imgs, clipped: clip, overflowing: over, stacks: stacks };
})()`;
}

// Seitenweite Messungen, die nicht am Abschnitt haengen
const PAGE_LEVEL = `(async function(){
  function path(e){ var s=e.tagName.toLowerCase(); if(e.id) s+="#"+e.id;
    var cl=(e.className&&typeof e.className==="string")?e.className.trim().split(/\\s+/).slice(0,3).join("."):""; if(cl) s+="."+cl; return s; }
  function it(e){ return (e.innerText||"").replace(/\\s+/g," ").trim(); }
  var de=document.documentElement, vw=window.innerWidth;
  // Ueberlauf an mehreren Staenden pruefen: content-visibility veraendert das Layout beim Rollen
  var probes=[];
  var stands=[0, Math.round(de.scrollHeight*0.33), Math.round(de.scrollHeight*0.66), de.scrollHeight];
  for (var i=0;i<stands.length;i++){
    window.scrollTo(0, stands[i]);
    await new Promise(function(r){ setTimeout(r, 700); });
    probes.push({ at: Math.round(window.scrollY), scrollWidth: de.scrollWidth, innerWidth: vw,
      over: Math.max(0, de.scrollWidth - vw) });
  }
  window.scrollTo(0,0);
  await new Promise(function(r){ setTimeout(r, 500); });
  var h1=document.querySelector("h1"), header=document.querySelector("header");
  var hr = h1? h1.getBoundingClientRect() : null;
  // erster Bildschirm: was steht ueber der Falz
  var fold=[], all=document.querySelectorAll("h1,h2,p,a[href],button");
  for (var i=0;i<all.length;i++){ var e=all[i]; var r=e.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0 && r.width>1 && r.height>1){
      var t=it(e); if(!t) continue;
      fold.push({ sel: path(e), y: Math.round(r.top), text: t.slice(0,54) });
      if (fold.length>=14) break; } }
  return { vw: vw, vh: window.innerHeight, dpr: window.devicePixelRatio,
    docHeight: de.scrollHeight, overflowProbes: probes,
    headerH: header? Math.round(header.getBoundingClientRect().height) : null,
    h1: h1? { text: it(h1), fontSize: getComputedStyle(h1).fontSize, lineHeight: getComputedStyle(h1).lineHeight,
      w: hr? +hr.width.toFixed(1):null, h: hr? +hr.height.toFixed(1):null, y: hr? Math.round(hr.top):null } : null,
    firstScreen: fold };
})()`;

async function buildId() { return await (await fetch(BASE + "/api/build")).json(); }

async function main() {
  if (!existsSync(SHOTS)) mkdirSync(SHOTS, { recursive: true });
  const pinStart = await buildId();
  console.log("Build Anfang:", pinStart.commit.slice(0, 7), pinStart.deployment);

  const proc = spawn(EDGE, ["--headless=new", "--remote-debugging-port=" + PORT, "--disable-gpu",
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    "--user-data-dir=" + process.env.TEMP + "\\edge-mob1204b", "about:blank"], { stdio: "ignore" });
  await sleep(2500);
  let wsUrl = null;
  for (let i = 0; i < 25 && !wsUrl; i++) { try { const j = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); wsUrl = j.webSocketDebuggerUrl; } catch { await sleep(600); } }
  if (!wsUrl) { proc.kill(); throw new Error("Edge nicht erreichbar"); }
  ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data.toString());
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  const tg = await send("Target.getTargets", {}, false);
  const pg = tg.targetInfos.find((t) => t.type === "page");
  sessionId = (await send("Target.attachToTarget", { targetId: pg.targetId, flatten: true }, false)).sessionId;
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");

  const rows = [];
  for (const W of WIDTHS) {
    if (ONLYW.length && !ONLYW.includes(W.tag)) continue;
    for (const R of ROUTES) {
      if (ONLY.length && !ONLY.includes(R.key)) continue;
      for (const loc of R.locales) {
        const path = R.path.replace("/es", "/" + loc);
        const tag = `${R.key}-${loc}-${W.tag}`;
        const row = { key: R.key, locale: loc, width: W.tag, path, tag, notes: [] };
        try {
          await send("Emulation.setDeviceMetricsOverride", { width: W.w, height: W.h, deviceScaleFactor: W.dsf, mobile: W.mobile });
          await send("Emulation.setTouchEmulationEnabled", { enabled: W.mobile });
          await send("Network.clearBrowserCache");
          await send("Network.setCacheDisabled", { cacheDisabled: true });
          await send("Page.navigate", { url: BASE + path });
          await sleep(3200);

          const inv = await ev(INVENTORY, false);
          row.inventory = inv;

          // erster Bildschirm zuerst aufnehmen, solange nichts gerollt ist
          const first = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
          const fbuf = Buffer.from(first.data, "base64");
          writeFileSync(`${SHOTS}/${tag}-first.png`, fbuf);
          const fb = pngBands(fbuf, 6);
          row.shotFirst = { file: `${tag}-first.png`, bytes: fbuf.length, px: [fb.w, fb.h], bands: fb.bands, ok: fb.ok };
          if (!fb.ok) row.notes.push("erster Bildschirm hat ein einfarbiges Band — VOID, kein Befund");

          const pl = await ev(PAGE_LEVEL);
          Object.assign(row, pl);

          // jeden Abschnitt einzeln im Blick messen
          row.sections = [];
          for (let i = 0; i < inv.sections.length; i++) {
            const m = await ev(measureSection(i));
            if (m && !m.missing) { m.idx = i; m.label = inv.sections[i].label; row.sections.push(m); }
          }

          // Ganzseite nur fuer die vier Hauptseiten, sonst waere der Ordner unbrauchbar gross
          if (R.full) {
            await ev(`(async function(){ window.scrollTo(0,0); await new Promise(r=>setTimeout(r,600)); return 1; })()`);
            const fullShot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
            const buf = Buffer.from(fullShot.data, "base64");
            writeFileSync(`${SHOTS}/${tag}-full.png`, buf);
            const bands = pngBands(buf, 12);
            row.shotFull = { file: `${tag}-full.png`, bytes: buf.length, px: [bands.w, bands.h], bands: bands.bands, ok: bands.ok };
            const flat = bands.bands.filter((n) => n <= 1).length;
            if (flat > 0) row.notes.push(`Ganzseite: ${flat} von ${bands.bands.length} Querbaendern einfarbig — diese Baender sind VOID (content-visibility), nicht als Befund lesen`);
          }

          const secTaps = row.sections.reduce((n, s) => n + s.tapsUnder44.length, 0);
          const secOver = row.sections.reduce((n, s) => n + s.overflowing.length, 0);
          const maxOver = Math.max(...row.overflowProbes.map((p) => p.over));
          console.log(`${tag}  doc=${row.docHeight}  secs=${row.sections.length}  overX_max=${maxOver}  taps<44=${secTaps}  overEl=${secOver}  first=${row.shotFirst.px.join("x")}(${(row.shotFirst.bytes/1024).toFixed(0)}kB)${row.shotFull?`  full=${row.shotFull.px.join("x")}(${(row.shotFull.bytes/1024/1024).toFixed(1)}MB)`:""}${row.notes.length?"  | "+row.notes.join("; "):""}`);
        } catch (e) {
          row.error = String(e.message || e);
          console.log(`${tag}  FEHLER: ${row.error}`);
        }
        rows.push(row);
      }
    }
  }

  const pinEnd = await buildId();
  const pinned = pinStart.commit === pinEnd.commit && pinStart.deployment === pinEnd.deployment;
  console.log("Build Ende:", pinEnd.commit.slice(0, 7), pinned ? "— gebunden" : "— BEWEGT, Lauf VOID");
  writeFileSync(OUT, JSON.stringify({ probe: "mob1204b.mjs", when: new Date().toISOString(), base: BASE,
    buildStart: pinStart, buildEnd: pinEnd, pinned, widths: WIDTHS, rows }, null, 1));
  try { ws.close(); } catch {}
  try { proc.kill(); } catch {}
  await sleep(400); process.exit(0);
}
main().catch((e) => { console.error("ABBRUCH:", e); try { ws && ws.close(); } catch {} process.exit(1); });

// Redesign — supplementary local V-7 comparison for the routes RV6's w1hrefcheck.mjs skips locally.
//
// Why: locally the company phone (NUOVA_E14_PHONE, Vercel-only) is unset, so the `tel:` link in the
// "behind" zone (/es, /en, /es/rundgang) and on /es/contact is absent. w1hrefcheck.mjs then sees a
// different link count (V-7a) and, by design, compares none of that route's targets. This script
// repeats the comparison for exactly those routes with the reference's `tel:` links removed, using the
// SAME extraction JS as w1hrefref.mjs / w1hrefcheck.mjs (copied word for word) and the same explanation
// list. It is a local pre-check only; the verdict is RV6's run on the deployment id, where the phone is set.
//
// usage: node v7-ohne-tel-lokal.mjs <base> <refJson> <explJson> <outJson>
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";

const [base, refPath, explPath, outPath] = process.argv.slice(2);
if (!base || !refPath || !explPath || !outPath) { console.error("usage: node v7-ohne-tel-lokal.mjs <base> <refJson> <explJson> <outJson>"); process.exit(2); }
const root = base.replace(/\/+$/, "");
const ref = JSON.parse(readFileSync(refPath, "utf8"));
const expl = JSON.parse(readFileSync(explPath, "utf8")).changes.map((c) => ({ ...c, used: 0 }));
const ROUTES = ["/es", "/en", "/es/rundgang", "/es/contact"];

// word for word from w1hrefcheck.mjs
const JS = `(function(){
  function tc(e){ return (e.textContent||"").replace(/\\s+/g," ").trim(); }
  function zone(e){ if(e.closest("header")) return "header"; if(e.closest("footer")) return "footer";
    var s=e.closest("section"); return s? (s.id||(typeof s.className==="string"? s.className.trim().split(/\\s+/)[0] : "section")) : "main"; }
  var links=[], a=document.querySelectorAll("a[href]");
  for (var i=0;i<a.length;i++){ var e=a[i];
    links.push({ i: links.length, zone: zone(e), text: tc(e).slice(0,70),
      href: e.getAttribute("href"), resolved: (e.href||"").replace(location.origin,""),
      target: e.getAttribute("target")||null, rel: e.getAttribute("rel")||null,
      dataAttrs: Array.from(e.attributes).filter(function(x){return x.name.indexOf("data-")===0;}).map(function(x){return x.name+"="+x.value;}).join(" ")||null }); }
  var forms=[], f=document.querySelectorAll("form");
  for (var i=0;i<f.length;i++){ forms.push({ i:i, action: f[i].getAttribute("action")||null, method: f[i].getAttribute("method")||null,
    fields: Array.from(f[i].querySelectorAll("input,select,textarea")).map(function(x){return (x.getAttribute("name")||"?")+":"+(x.getAttribute("type")||x.tagName.toLowerCase());}).join(",") }); }
  var acts=[], b=document.querySelectorAll("button[data-demo-open],button[data-chapter-jump],[data-demo-open],[data-chapter-jump]");
  for (var i=0;i<b.length;i++){ acts.push({ i:i, tag:b[i].tagName.toLowerCase(), text: tc(b[i]).slice(0,50),
    attrs: Array.from(b[i].attributes).filter(function(x){return x.name.indexOf("data-")===0;}).map(function(x){return x.name+"="+x.value;}).join(" ") }); }
  return { title: document.title, links: links, forms: forms, actions: acts,
    linkCount: links.length, canonical: (document.querySelector("link[rel=canonical]")||{}).href || null,
    robots: (document.querySelector("meta[name=robots]")||{}).content || null };
})()`;

const run = async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: ref.width || 1440, height: 900 }, locale: "es-ES" });
  const page = await ctx.newPage();
  const rows = []; let compared = 0, findings = 0, explained = 0, telDropped = 0;
  for (const path of ROUTES) {
    const rr = ref.rows.find((r) => r.path === path);
    if (!rr) { rows.push({ path, error: "not in reference" }); continue; }
    await page.goto(root + path, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(3000);
    const got = await page.evaluate(JS);
    const refLinks = rr.links.filter((l) => !/^tel:/i.test(l.href || ""));
    telDropped += rr.links.length - refLinks.length;
    const row = { path, refCount: rr.links.length, refCountWithoutTel: refLinks.length, gotCount: got.linkCount, diffs: [], forms: { ref: rr.forms, got: got.forms }, actions: { ref: rr.actions, got: got.actions } };
    if (got.linkCount !== refLinks.length) { row.verdict = "NEIN (count differs even without tel:)"; rows.push(row); findings++; continue; }
    let bad = 0;
    for (let i = 0; i < refLinks.length; i++) {
      const a = refLinks[i], b = got.links[i];
      if (a.zone !== b.zone || a.text !== b.text) { bad++; row.diffs.push({ i, art: "zuordnung", ref: `${a.zone}|${a.text}`, got: `${b.zone}|${b.text}` }); continue; }
      compared++;
      if (a.href !== b.href || a.resolved !== b.resolved) {
        const hit = expl.find((c) => c.route === path && c.from === a.href && c.to === b.href && (!c.text || c.text === a.text) && (!c.zone || c.zone === a.zone));
        const d = { i, art: "href", zone: a.zone, text: a.text, von: a.href, nach: b.href, erklaert: !!hit, grund: hit?.reason ?? null };
        if (hit) { hit.used++; explained++; } else bad++;
        row.diffs.push(d);
      }
    }
    const formsSame = JSON.stringify(rr.forms) === JSON.stringify(got.forms), actsSame = JSON.stringify(rr.actions) === JSON.stringify(got.actions);
    if (!formsSame) { bad++; row.diffs.push({ art: "form", ref: rr.forms, got: got.forms }); }
    if (!actsSame) { bad++; row.diffs.push({ art: "data-buttons", ref: rr.actions, got: got.actions }); }
    row.verdict = bad === 0 ? "JA (without tel:)" : `NEIN (${bad} unexplained)`;
    findings += bad;
    rows.push(row);
    console.log(`${path.padEnd(16)} ${row.verdict.padEnd(26)} links ${got.linkCount}/${refLinks.length} (ref ${rr.links.length} incl. tel:)  diffs ${row.diffs.length}${row.diffs.filter((d) => d.erklaert).length ? ` (${row.diffs.filter((d) => d.erklaert).length} erklaert)` : ""}`);
    for (const d of row.diffs) console.log(`      ${d.art}${d.erklaert ? " ERKLAERT" : ""} #${d.i ?? "-"} [${d.zone ?? "?"}] ${(d.text ?? d.ref ?? "").toString().slice(0, 40)}: ${d.von ?? ""} -> ${d.nach ?? ""}`);
  }
  await browser.close();
  const out = { what: "Redesign supplementary V-7 comparison without tel: links (local pre-check, no verdict)", when: new Date().toISOString(), base: root, ref: refPath, expl: explPath, routes: ROUTES, telLinksDroppedFromRef: telDropped, pairsCompared: compared, explained, unexplainedFindings: findings, rows };
  writeFileSync(outPath, JSON.stringify(out, null, 1), "utf8");
  console.log(`\npairs compared ${compared} | tel: dropped from ref ${telDropped} | explained ${explained} | unexplained ${findings}`);
  console.log(findings === 0 ? "RESULT: JA (local pre-check, no verdict)" : "RESULT: NEIN (local pre-check, no verdict)");
};
run().catch((e) => { console.error(e); process.exit(1); });

// Text dump of every route, ES/EN — the proof instrument for "page text identical" (Copy's W1 condition (c), RV6's character-equal criterion).
// usage: node text-dump.mjs <base> <outDir> [routesFile]
// Writes <outDir>/<locale>__<route-with-dashes>.txt: status, final URL, <title>, meta description, then the visible text of <body>
// after the whole page has been scrolled (the Rise reveal needs the viewport) with the preview-only markers removed.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const [base, outDir, routesFile] = process.argv.slice(2);
if (!base || !outDir) { console.error("usage: node text-dump.mjs <base> <outDir> [routesFile]"); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const root = base.replace(/\/$/, "");

// The routes: the sitemap's paths (public pages) plus the explicit ones the sitemap leaves out.
const EXTRA = ["/faq", "/legal/privacy", "/legal/terms", "/legal/data-deletion", "/legal/notice", "/platform/property-experience", "/signup", "/login", "/trial", "/rundgang", "/example-report", "/prueba-objeto", "/welcome", "/onboarding", "/app", "/app/brief", "/app/reports", "/app/reports/email", "/social", "/social/post", "/social/inbox", "/social/settings", "/preview/weekly", "/preview/brief"];
async function routeList(ctx) {
  if (routesFile && existsSync(routesFile)) return readFileSync(routesFile, "utf8").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const r = await ctx.request.get(`${root}/sitemap.xml`);
  const xml = r.ok() ? await r.text() : "";
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const paths = new Set();
  for (const u of locs) { try { const p = new URL(u).pathname.replace(/^\/(es|en)(?=\/|$)/, "") || "/"; paths.add(p); } catch {} }
  for (const e of EXTRA) paths.add(e);
  return [...paths].sort();
}

// <noscript> is KEPT: the FAQ accordion mounts an answer only when it is opened, but every answer stands in its <noscript> twin, so the
// dump reads the answers' text from there (as raw text; equal before/after is still equal).
const STRIP = "[data-env],[data-env-marker],[data-preview-switches],[data-environment-ribbon],[data-build],script,style";
const run = async () => {
  const browser = await chromium.launch();
  // reduced motion: the count-up numbers (example report) and the reveals settle at once, so the dump never catches a number mid-animation
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: "es-ES", reducedMotion: "reduce" });
  const routes = await routeList(ctx);
  const page = await ctx.newPage();
  const index = [];
  for (const locale of ["es", "en"]) {
    for (const route of routes) {
      const url = `${root}/${locale}${route === "/" ? "" : route}`;
      let status = 0, finalUrl = "", text = "", title = "", desc = "", redirects = [];
      try {
        const resp = await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
        status = resp ? resp.status() : 0;
        // follow the redirect chain back to the first response
        let r = resp?.request().redirectedFrom(); while (r) { redirects.unshift(r.url()); r = r.redirectedFrom(); }
        finalUrl = page.url();
        // reveal everything: scroll the document in steps, then back to the top
        await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
        await page.waitForTimeout(1500);
        const got = await page.evaluate((strip) => {
          document.querySelectorAll(strip).forEach((e) => e.remove());
          const norm = (s) => s.replace(/ /g, " ").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
          // textContent, not innerText: the dump must carry the WHOLE page text — collapsed FAQ answers, phone-only (`m-only`) and desktop-only
          // (`m-hide`) lines included — so a change in a hidden branch cannot pass as "identical"
          const walk = (n, out) => { for (const c of n.childNodes) { if (c.nodeType === 3) out.push(c.nodeValue); else if (c.nodeType === 1) { walk(c, out); if (/^(P|DIV|LI|H[1-6]|SECTION|ARTICLE|HEADER|FOOTER|TR|DT|DD|SUMMARY|FIGCAPTION|BLOCKQUOTE|UL|OL|TABLE|NAV|ASIDE|MAIN|BR)$/.test(c.tagName)) out.push("\n"); } } };
          const out = []; walk(document.body, out);
          return { title: document.title, desc: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "", text: norm(out.join("")) };
        }, STRIP);
        title = got.title; desc = got.desc; text = got.text;
      } catch (e) { text = `ERROR ${String(e.message).split("\n")[0]}`; }
      const rel = finalUrl.replace(root, "");
      const name = `${locale}__${route === "/" ? "home" : route.slice(1).replace(/\//g, "-")}.txt`;
      writeFileSync(join(outDir, name), `status ${status}\nfinal ${rel}\nredirects ${redirects.length ? redirects.map((u) => u.replace(root, "")).join(" > ") : "-"}\ntitle ${title}\ndescription ${desc}\n---\n${text}\n`, "utf8");
      index.push(`${locale} ${route} -> ${status} ${rel} (${text.length} chars)`);
      console.log(index[index.length - 1]);
    }
  }
  writeFileSync(join(outDir, "_index.txt"), index.join("\n") + "\n", "utf8");
  writeFileSync(join(outDir, "_routes.txt"), routes.join("\n") + "\n", "utf8");
  await browser.close();
};
run().catch((e) => { console.error(e); process.exit(1); });

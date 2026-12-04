// K-17 (RV6 95cdd18 on fec809d): which hero files a first visit fetches. Phone widths first, a fresh context per row (empty cache),
// ES and EN: every request for /media/photos/hero-*.webp is listed with its response size, the shown file (currentSrc) and the
// <link rel=preload as=image> lines of the delivered head (from the served HTML, not the live DOM). Usage: node k17-probe.mjs <base> <label>
import { chromium } from "playwright";
const [base, label] = process.argv.slice(2);
const b = await chromium.launch();
for (const [w, h] of [[360, 640], [390, 844], [1366, 768]]) for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
  const p = await ctx.newPage();
  const fetched = [];
  p.on("response", async (r) => { const u = r.url(); if (/\/media\/photos\/hero-[a-z0-9]+-\d+\.webp/.test(u)) { const len = r.headers()["content-length"]; fetched.push(`${u.replace(/.*\/media\/photos\//, "")} ${r.status()} ${len ? Math.round(len / 1024) + "kB" : "?"}`); } });
  const html = await (await p.goto(`${base}/${locale}`, { waitUntil: "networkidle" })).text();
  await p.waitForTimeout(2500);
  const shown = await p.evaluate(() => document.querySelector("[data-hero-image]")?.currentSrc.replace(/.*\/media\/photos\//, "") ?? null);
  const preloads = [...html.matchAll(/<link[^>]*rel="preload"[^>]*as="image"[^>]*>|<link[^>]*as="image"[^>]*rel="preload"[^>]*>/g)].map((m) => m[0]).filter((s) => s.includes("hero-")).map((s) => s.replace(/\/media\/photos\//g, "").replace(/\s+/g, " "));
  console.log(`${label} ${locale} ${w}x${h}: shown ${shown}; fetched [${fetched.join(" | ")}]; hero preload lines ${preloads.length}: ${preloads.join(" || ")}`);
  await ctx.close();
}
await b.close();

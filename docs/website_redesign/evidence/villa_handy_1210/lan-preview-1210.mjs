// LAN preview check: load the villa page over plain http from the LAN address (not localhost),
// phone viewport, and assert that CSS applied, JS hydrated and portrait frames were requested.
import { chromium } from "playwright";

const base = process.argv[2] || "http://192.168.1.103:3189";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const reqs = [];
page.on("request", (r) => reqs.push(r.url()));
const failed = [];
page.on("requestfailed", (r) => failed.push(`${r.url()} ${r.failure()?.errorText}`));
const res = await page.goto(`${base}/es/villa`, { waitUntil: "networkidle" });
const h = res.headers();
const out = {
  status: res.status(),
  csp_has_upgrade: /upgrade-insecure-requests/.test(h["content-security-policy"] || ""),
  hsts: h["strict-transport-security"] || null,
  https_requests: reqs.filter((u) => u.startsWith("https://")).length,
  css_requests: reqs.filter((u) => u.includes("/_next/static/css/")).length,
  js_requests: reqs.filter((u) => u.includes("/_next/static/chunks/")).length,
  frames_portrait: reqs.filter((u) => u.includes("/media/villa-m/")).length,
  frames_landscape: reqs.filter((u) => u.includes("/media/villa/")).length,
  failed: failed.length,
  failed_sample: failed.slice(0, 3),
};
out.styled = await page.evaluate(() => {
  const b = getComputedStyle(document.body);
  const hdr = document.querySelector("header");
  return { bodyFont: b.fontFamily.slice(0, 40), headerH: hdr ? hdr.getBoundingClientRect().height : null, villaCanvas: !!document.querySelector(".villa canvas, .villa img, .villa"), jsClass: document.documentElement.className };
});
await page.evaluate(() => window.scrollTo(0, 1200));
await page.waitForTimeout(800);
out.frames_portrait_after_scroll = reqs.filter((u) => u.includes("/media/villa-m/")).length;
await page.screenshot({ path: process.argv[3] || "lan-preview-390.png" });
console.log(JSON.stringify(out, null, 2));
await browser.close();

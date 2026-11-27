import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3180";
const b = await chromium.launch(); const out = [];
for (const key of ["captar", "reactivar"]) {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }); const p = await ctx.newPage();
  await p.goto(`${base}/en`, { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
  const len0 = await p.evaluate(() => history.length);
  await p.evaluate((key) => { const a = document.querySelector(`[data-task-action='${key}']`); a.scrollIntoView({ block: "center" }); a.focus(); }, key);
  await p.keyboard.press("Enter"); await p.waitForTimeout(900);
  const r = await p.evaluate((len0) => ({ hash: location.hash, historyGrew: history.length > len0, focus: document.activeElement.tagName + " " + (document.activeElement.textContent || "").trim().slice(0, 20) }), len0);
  await p.goBack(); await p.waitForTimeout(600);
  const back = await p.evaluate(() => ({ stillOnPage: !!document.querySelector("#demo"), hash: location.hash }));
  out.push({ key, ...r, back }); await ctx.close();
}
await b.close(); console.log(JSON.stringify(out));

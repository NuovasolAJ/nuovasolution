// `?ride=map`: the table arrives, the drawn files come from /media/villa-ma, the nearest entry is drawn at four scroll positions, no errors
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const base = process.argv[2], build = process.argv[3] || "build";
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage(); const errors = []; p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
const req = { ma: 0, m: 0, other: 0, mFiles: [] }; p.on("request", (r) => { const u = r.url(); if (u.includes("/media/villa-ma/")) req.ma++; else if (u.includes("/media/villa-m/")) { req.m++; req.mFiles.push(u.replace(/^.*\/media\//, "")); } else if (u.includes("/media/villa")) req.other++; });
await p.goto(`${base}/es/villa?ride=vel,map,probe`, { waitUntil: "networkidle" }); await p.waitForTimeout(1200);
const st = () => p.evaluate(() => { const el = document.querySelector("[data-villa-stage]"); return { map: el.getAttribute("data-villa-map"), frame: el.getAttribute("data-villa-frame"), drawn: el.getAttribute("data-villa-drawn"), stop: el.getAttribute("data-villa-stop"), file: (document.querySelector("[data-villa-probe]")?.textContent.match(/file ([^\n·]+)/) || [])[1]?.trim(), ahead: (document.querySelector("[data-villa-probe]")?.textContent.match(/ahead (\d+)/) || [])[1] }; });
const rows = [{ y: 0, ...(await st()) }];
for (const y of [500, 3000, 9000, 13000, 17900, 20500]) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(1100); rows.push({ y, ...(await st()) }); }
const out = { base, build, errors, requests: req, rows, pass: errors.length === 0 && rows.every((r) => r.map === "240") && req.ma > 10 && req.m <= 2 && rows.slice(1).every((r) => /^(540|810|1080)\/f-\d{4} /.test(r.file ?? "")) };
await b.close(); writeFileSync(`C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad/${build}-ride-map.json`, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));

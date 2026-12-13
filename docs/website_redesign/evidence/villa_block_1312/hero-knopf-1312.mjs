// The owner's answers 2, 3 and the sub-line decision of 13.12. (via Audit): does the hero button "Ver cómo responde" play the WhatsApp
// demonstration from its FIRST phase (not the finished task), is the status line "María ya tiene respuesta · Llamada pendiente" a regular
// visible line on the task card, and is the hero's sub-line the full text of 17.11.? Also: the suggested chat question (NACHT-FRAGE).
// usage: MSYS_NO_PATHCONV=1 node ./hero-knopf-1312.mjs <base> <build> [WxH] [dpr]
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const [base, build, size = "1440x900", dprS = "1"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number), DPR = Number(dprS);
const SUB_17_11 = "NuovaSolution capta clientes, responde consultas y hace seguimiento. Reactiva contactos, propone inmuebles y te muestra qué merece tu atención, para que tu negocio avance sin que todo dependa de ti.";
const STATUS = "María ya tiene respuesta · Llamada pendiente";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: W < 700, hasTouch: W < 700, locale: "es-ES" });
const p = await ctx.newPage(); const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 160)); });
await p.goto(`${base}/es/villa?ride=vel`, { waitUntil: "networkidle" });
await p.waitForTimeout(3000); // hero entrance over (status line enters at 2380 ms)
const before = await p.evaluate(() => {
  const txt = (s) => document.querySelector(s)?.textContent?.replace(/\s+/g, " ").trim() ?? null;
  const vis = (s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return { display: cs.display, opacity: Number(parseFloat(cs.opacity).toFixed(2)), visibility: cs.visibility, h: Math.round(r.height), inWindow: r.bottom > 0 && r.top < innerHeight }; };
  const btn = document.querySelector("[data-demo-end]");
  const demo = document.querySelector("[data-demo-brief]");
  const attrs = (el) => el ? Object.fromEntries(Array.from(el.attributes).filter((a) => a.name.startsWith("data-demo-")).map((a) => [a.name, a.value])) : null;
  return {
    h1: txt(".hf-h1"), sub: txt(".hf-lead"), status: txt(".hf-scene-status"), statusVis: vis(".hf-scene-status"), statusPreviewOnly: document.querySelector(".hf-scene-status")?.hasAttribute("data-preview-only") ?? null,
    button: btn ? { text: btn.textContent.trim(), href: btn.getAttribute("href") } : null, demoBefore: attrs(demo),
    suggestions: Array.from(document.querySelectorAll("[data-qa-suggestion], .qa-suggestion, button[data-suggestion]")).map((e) => e.textContent.trim()).slice(0, 5),
  };
});
await p.click("[data-demo-end]");
const samples = [];
for (const t of [0, 400, 1200, 2500, 5000, 9000]) {
  if (t) await p.waitForTimeout(t - (samples.at(-1)?.t ?? 0));
  samples.push({ t, ...(await p.evaluate(() => {
    const demo = document.querySelector("[data-demo-brief]");
    const r = demo?.getBoundingClientRect();
    const a = (n) => demo?.getAttribute(n);
    return { channel: a("data-demo-channel"), phase: Number(a("data-demo-phase")), entered: a("data-demo-entered"), done: a("data-demo-done"), auto: a("data-demo-auto"), run: a("data-demo-run"), top: r ? Math.round(r.top) : null, inWindow: r ? r.top < innerHeight && r.bottom > 0 : null, scrollY: Math.round(scrollY) };
  })) });
}
await b.close();
const phases = samples.map((s) => s.phase);
const verdict = {
  subIs1711: before.sub === SUB_17_11,
  statusIsOwnerLine: before.status === STATUS, statusVisible: !!before.statusVis && before.statusVis.display !== "none" && before.statusVis.opacity > 0.5 && before.statusVis.h > 0,
  buttonText: before.button?.text, buttonHrefDemo: before.button?.href === "#demo",
  playsWhatsappFromStart: samples[0].channel === "whatsapp" && samples[0].entered === "run" && phases[0] <= 1 && phases.at(-1) > phases[0] && samples.some((s) => s.done === "false"),
  demoReached: samples.slice(1).some((s) => s.inWindow),
};
const out = { base, build, size, dpr: DPR, errors, before, samples, verdict };
writeFileSync(`C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad/${build}-hero-knopf-${W}.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ build, size, errors: errors.length, verdict, phases, channel: samples.map((s) => s.channel) }));

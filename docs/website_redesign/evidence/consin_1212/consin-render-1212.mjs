// Stills of the "Con / Sin NuovaSolution" block: 3 concepts × 2 colour variants × 390/1440, Spanish, Copy's wording verbatim
// (COPY_TO_REDESIGN_1212_SIN_CON_TEXTE_v1.md, 409740a). Nothing of this touches the site. usage: node consin-render-1212.mjs
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const OUT = "C:/Users/Usuario/AppData/Local/Temp/claude/d06aa7b2d3814af7/941acdf5-e980-442b-84bf-feb36682f07b/scratchpad/consin-1212";

const T = {
  title: "La misma semana, dos finales", title2: "La misma consulta, dos finales",
  without: "Sin NuovaSolution", with: "Con NuovaSolution",
  mark: "Ejemplo con datos ficticios · la misma semana", mark2: "Ejemplo con datos ficticios",
  assumption: "En este ejemplo nadie contesta con la oficina cerrada. Tu agencia puede trabajar de otra forma.",
  rows: [
    { k: "Sin respuesta hasta que abre la oficina", a: "9", b: "0" },
    { k: "Esperan al día siguiente", a: "5", b: "0" },
    { k: "Esperan a una persona para la primera respuesta", a: "25", b: "0" },
    { k: "En su ficha, con prioridad y motivo", a: "lo que alguien anote", b: "25", text: true },
  ],
  k1closeA: "9 consultas esperan. 2 de ellas pedían visita.", k1closeB: "Las 25 tienen respuesta y ficha.",
  k2: {
    ask: "Maria G. pregunta por un ático en Benalmádena.", wait: "10 h 20 min sin respuesta",
    opensA: "Abre la oficina y alguien lee el mensaje.", cross: "Puede que ya haya escrito a otra agencia.",
    reply: "Recibe la primera respuesta.", tick: "Su ficha está creada y tu equipo tiene una tarea.", opensB: "Tu equipo abre y sabe a quién llamar primero.",
  },
  k3: { nine: "9 esperan a que abra la oficina", sixteen: "16 llegan con la oficina abierta", all: "25 respondidas al llegar", line: "Las mismas 25 consultas. Cambia cuándo reciben respuesta." },
};

const CROSS = `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="9.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6.6 6.6l6.8 6.8M13.4 6.6l-6.8 6.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
const CHECK = `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="9.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.8 10.4l2.8 2.8 5.6-6.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const tick = `<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M2.5 6.3l2.3 2.3 4.7-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const xs = `<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;

const css = (v) => `
@font-face { font-family: Inter; src: url(inter.woff2) format("woff2"); font-weight: 100 900; font-display: block; }
:root { --ivory:#f8f8f9; --paper:#fff; --ink:#0e0e0f; --ink2:#45454a; --ink3:#75757c; --hair:#ebebee; --line:#dedee2;
  --good:#2f7d4f; --goodw:#e6f2ea; --bad:${v === "rg" ? "#b4302a" : "#5b5b61"}; --badw:${v === "rg" ? "#f7e9e7" : "#f1f1f3"}; --badline:${v === "rg" ? "#e9c7c3" : "#dedee2"}; --badbox:${v === "rg" ? "#b4302a" : "#9b9ba2"}; }
* { box-sizing: border-box; margin: 0; }
html, body { background: var(--ivory); color: var(--ink); font-family: Inter, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
.wrap { padding: 24px; display: inline-block; min-width: 100%; }
.card { background: var(--paper); border: 1px solid var(--hair); border-radius: 18px; padding: 22px 20px 20px; max-width: 980px; margin: 0 auto; box-shadow: 0 1px 2px rgba(14,14,15,.04), 0 12px 32px -20px rgba(14,14,15,.18); }
@media (min-width: 1024px) { .card { padding: 36px 40px 32px; } }
.mark { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink3); font-weight: 600; }
.h2 { font-size: 24px; line-height: 1.12; font-weight: 600; letter-spacing: -.012em; margin-top: 10px; text-wrap: balance; }
@media (min-width: 1024px) { .h2 { font-size: 32px; } }
.foot { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--hair); color: var(--ink3); font-size: 12.5px; line-height: 1.45; }
.tnum { font-variant-numeric: tabular-nums; }
.head { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; font-size: 15px; }
.head.bad { color: var(--bad); } .head.good { color: var(--good); }
.strike { text-decoration: line-through; text-decoration-thickness: 1.5px; }
.chip { display: inline-flex; align-items: center; gap: 7px; padding: 8px 12px; border-radius: 10px; font-size: 13.5px; font-weight: 600; line-height: 1.3; }
.chip.bad { background: var(--badw); color: var(--bad); } .chip.good { background: var(--goodw); color: var(--good); }

/* k1 */
.k1 { margin-top: 20px; display: grid; gap: 14px; }
.col { border: 1px solid var(--hair); border-radius: 14px; overflow: hidden; display: grid; grid-template-rows: auto 1fr auto; }
.col .ch { padding: 12px 14px; border-bottom: 1px solid var(--hair); background: var(--ivory); }
.col .r { display: grid; grid-template-columns: 1fr auto; gap: 12px; align-items: center; padding: 12px 14px; border-top: 1px solid var(--hair); font-size: 14px; color: var(--ink2); line-height: 1.3; }
.col .rows .r:first-child { border-top: 0; }
.col .v { display: inline-flex; align-items: center; gap: 6px; min-width: 64px; justify-content: center; padding: 5px 10px; border-radius: 9px; font-weight: 600; font-size: 16px; }
.col .v.bad { background: var(--badw); color: var(--bad); } .col .v.good { background: var(--goodw); color: var(--good); }
.col .v.txt { font-size: 12.5px; font-weight: 500; max-width: 170px; line-height: 1.25; text-align: left; }
.col .v.bad.gg .n { text-decoration: line-through; text-decoration-thickness: 1.5px; }
.col .cl { padding: 12px 14px 13px; border-top: 1px solid var(--hair); font-size: 13.5px; line-height: 1.4; font-weight: 600; }
.col.bad .cl { color: var(--bad); } .col.good .cl { color: var(--good); }
@media (min-width: 1024px) { .k1 { grid-template-columns: 1fr 1fr; gap: 20px; } .col .r { padding: 14px 18px; font-size: 15px; } .col .v { font-size: 18px; min-width: 72px; } .col .ch, .col .cl { padding-left: 18px; padding-right: 18px; } }

/* k2 */
.k2 { margin-top: 20px; display: grid; gap: 16px; }
.story { border: 1px solid var(--hair); border-radius: 14px; padding: 14px; }
.story .ch { margin-bottom: 14px; }
.tl { display: grid; grid-template-columns: 52px 18px 1fr; column-gap: 8px; row-gap: 0; }
.tl .t { font-size: 12.5px; color: var(--ink3); font-weight: 600; padding-top: 2px; text-align: right; }
.tl .d { position: relative; display: grid; justify-items: center; }
.tl .d i { width: 14px; height: 14px; border-radius: 50%; background: var(--paper); border: 2px solid var(--line); margin-top: 3px; z-index: 1; display: grid; place-items: center; }
.tl .d::after { content: ""; position: absolute; top: 18px; bottom: -4px; width: 2px; background: var(--line); }
.tl .d.last::after { display: none; }
.tl .d.bad i { border-color: var(--bad); color: var(--bad); } .tl .d.good i { border-color: var(--good); background: var(--goodw); color: var(--good); }
.tl .d.wait::after { background: var(--badline); }
.tl .d.flow::after { background: #bfe0cc; }
.tl .s { font-size: 14px; line-height: 1.4; color: var(--ink); padding-bottom: 18px; }
.tl .s.wait { color: var(--bad); font-weight: 600; font-size: 13px; padding: 2px 0 20px; }
.tl .s.mute { color: var(--ink2); }
.tl .s .chip { margin-top: 2px; }
@media (min-width: 1024px) { .k2 { grid-template-columns: 1fr 1fr; gap: 20px; } .story { padding: 20px; } .tl .s { font-size: 15px; } .tl { grid-template-columns: 56px 18px 1fr; } }

/* k3 */
.k3 { margin-top: 20px; display: grid; gap: 18px; }
.strip { border: 1px solid var(--hair); border-radius: 14px; padding: 14px; }
.boxes { margin-top: 12px; display: grid; grid-template-columns: repeat(13, 1fr); gap: 4px; }
.boxes i { aspect-ratio: 1; border-radius: 5px; background: #ececef; display: grid; place-items: center; color: #fff; }
.boxes i.bad { background: var(--badbox); } .boxes i.good { background: var(--good); }
.legend { margin-top: 12px; display: grid; gap: 7px; font-size: 13px; color: var(--ink2); }
.legend span { display: inline-flex; align-items: center; gap: 8px; } .legend i { width: 14px; height: 14px; border-radius: 4px; display: inline-grid; place-items: center; color: #fff; flex: none; }
.legend b { font-weight: 600; color: var(--ink); }
.oneline { margin-top: 16px; font-size: 17px; font-weight: 600; letter-spacing: -.005em; text-wrap: balance; }
@media (min-width: 1024px) { .k3 { grid-template-columns: 1fr 1fr; gap: 20px; } .strip { padding: 20px; } .boxes { grid-template-columns: repeat(25, 1fr); gap: 5px; } .oneline { font-size: 20px; } }
`;

const headBad = (v) => `<span class="head bad">${CROSS}<span class="${v === "gg" ? "strike" : ""}">${T.without}</span></span>`;
const headGood = `<span class="head good">${CHECK}${T.with}</span>`;
const shell = (v, body, { title = T.title, mark = T.mark } = {}) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${css(v)}</style></head><body><div class="wrap" id="still"><div class="card">
<p class="mark">${mark}</p><h2 class="h2">${title}</h2>${body}<p class="foot">${T.assumption}</p></div></div></body></html>`;

const k1 = (v) => {
  const col = (side) => `<div class="col ${side}"><div class="ch">${side === "bad" ? headBad(v) : headGood}</div><div class="rows">${T.rows.map((r) => {
    const val = side === "bad" ? r.a : r.b; const txt = r.text && side === "bad" ? " txt" : "";
    return `<div class="r"><span>${r.k}</span><span class="v ${side}${txt} ${v}">${side === "bad" ? xs : tick}<span class="n tnum">${val}</span></span></div>`; }).join("")}</div>
    <p class="cl">${side === "bad" ? T.k1closeA : T.k1closeB}</p></div>`;
  return shell(v, `<div class="k1">${col("bad")}${col("good")}</div>`);
};
const k2 = (v) => {
  const row = (t, dcls, icon, s, scls = "") => `<div class="t tnum">${t}</div><div class="d ${dcls}"><i>${icon}</i></div><div class="s ${scls}">${s}</div>`;
  const sin = `<div class="story"><div class="ch">${headBad(v)}</div><div class="tl">
    ${row("23:40", "wait", "", T.k2.ask)}
    ${row("", "wait", "", T.k2.wait, "wait")}
    ${row("10:00", "wait", "", T.k2.opensA, "mute")}
    ${row("", "bad last", xs, `<span class="chip bad">${xs}${T.k2.cross}</span>`)}
  </div></div>`;
  const con = `<div class="story"><div class="ch">${headGood}</div><div class="tl">
    ${row("23:40", "flow", "", T.k2.ask)}
    ${row("23:41", "flow good", tick, T.k2.reply)}
    ${row("", "flow good", tick, `<span class="chip good">${tick}${T.k2.tick}</span>`)}
    ${row("10:00", "last good", tick, T.k2.opensB, "mute")}
  </div></div>`;
  return shell(v, `<div class="k2">${sin}${con}</div>`, { title: T.title2, mark: T.mark2 });
};
const k3 = (v) => {
  const boxes = (kind) => `<div class="boxes">${Array.from({ length: 25 }, (_, i) => kind === "bad" ? (i < 9 ? `<i class="bad">${xs}</i>` : `<i></i>`) : `<i class="good">${tick}</i>`).join("")}</div>`;
  const sin = `<div class="strip"><div class="ch">${headBad(v)}</div>${boxes("bad")}
    <div class="legend"><span><i class="bad" style="background:var(--badbox)">${xs}</i><b>${T.k3.nine}</b></span><span><i style="background:#ececef"></i>${T.k3.sixteen}</span></div></div>`;
  const con = `<div class="strip"><div class="ch">${headGood}</div>${boxes("good")}
    <div class="legend"><span><i style="background:#2f7d4f">${tick}</i><b>${T.k3.all}</b></span></div></div>`;
  return shell(v, `<div class="k3">${sin}${con}</div><p class="oneline">${T.k3.line}</p>`);
};

const b = await chromium.launch();
for (const [key, fn] of Object.entries({ k1, k2, k3 })) for (const v of ["rg", "gg"]) {
  const file = `${OUT}/${key}-${v}.html`; writeFileSync(file, fn(v));
  for (const [w, scale] of [[390, 2], [1440, 1]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: scale });
    const p = await ctx.newPage(); await p.goto(pathToFileURL(file).href); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    await p.locator("#still").screenshot({ path: `${OUT}/${key}-${v}-${w}.png` });
    const box = await p.locator("#still").boundingBox(); console.log(key, v, w, Math.round(box.width), "×", Math.round(box.height));
    await ctx.close();
  }
}
await b.close();

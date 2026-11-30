// K-BAU 30.11.: on the named deployment, where does a visitor see each K point? For every route × width × locale: is the new text in the
// DOM, and is it visible without any action (innerText of the body, which excludes display:none and closed details)? Old texts must be gone.
// /api/build is read at the start and the end. Usage: node kbau-where.mjs <base>
import { chromium } from "playwright";
const base = process.argv[2];
const K = {
  "K-1": { es: "por email tarda unos 2 minutos", en: "about 2 minutes by email and the same minute", old: { es: "porque no lo medimos", en: "because we do not measure one" } },
  "K-2": { es: "pides la prueba de Essential y te escribimos para activarla", en: "you request the Essential trial and we write to you", old: { es: "Puedes empezar por tu cuenta", en: "You can start on your own" } },
  "K-3": { es: "Las consultas en español reciben respuesta", en: "Enquiries in Spanish get a reply", old: { es: "Cada consulta recibe respuesta en español", en: "Every enquiry gets a reply in Spanish" } },
  "K-4": { es: "lo que entró y lo que sigue abierto", en: "what came in and what is still open", old: { es: "con lo que pide tu atención", en: "a report on what needs your attention" } },
  "K-5": { es: null, en: null, old: { es: "empieza como dos fichas", en: "starts as two records" } },
  "K-6": { es: "Conectamos contigo tu buzón de Gmail o de Outlook", en: "We connect your Gmail or Outlook mailbox with you", old: { es: "si tu buzón ya se puede conectar", en: "whether your mailbox can be connected yet" } },
  "K-7": { es: "Lo preparamos contigo y lo usas con nosotros al lado", en: "We set it up with you, and you use it with us alongside", old: { es: "7 días más", en: "7 more days" } },
  "K-8": { es: "La prueba de Essential, sin tarjeta", en: "The Essential trial needs no card", old: { es: "Sin método de pago. Las condiciones", en: "No payment method. The terms" } },
  "K-9": { es: "puedes empezar con el número de NuovaSolution", en: "you can start on NuovaSolution's number", old: { es: null, en: null } },
  "K-10": { es: "Tu horario cuenta para los recordatorios", en: "Your hours count for the reminders", old: { es: "En los mensajes no", en: "In messages, no" } },
  "K-11": { es: null, en: "Suggests properties that fit each client", en2: "Properties that fit, and follow-up with permission", old: { es: null, en: "Suggests listings that fit" } },
  "K-12": { es: "Tu primer informe aparece aquí", en: "Your first report appears here", old: { es: "Reporting y API", en: "Reporting and API" } },
  "K-13": { es: "Sin datos esta semana", en: "No data this week", old: { es: "Esto no lo medimos todavía", en: "We do not measure these yet" } },
  "K-14": { es: "Llega a tu agencia cada lunes", en: "It reaches your agency every Monday", old: { es: "cuando el envío semanal esté activo", en: "once the weekly send is active" } },
};
const ROUTES = ["", "/faq", "/packages", "/platform/crm", "/contact?interes=trial&plan=essential", "/trial", "/app/reports", "/app/reports/email"];
const b = await chromium.launch();
const build = async (p) => (await (await p.request.get(`${base}/api/build`)).json()).commit.slice(0, 7);
const rows = [];
for (const [w, h, name] of [[1366, 768, "1366"], [390, 844, "390"]]) for (const locale of ["es", "en"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 }); const p = await ctx.newPage();
  const b0 = await build(p);
  // the stub session for the account pages (stub mode only; no credentials)
  await p.goto(`${base}/api/bff/auth/login?stub=1&next=/${locale}`, { waitUntil: "domcontentloaded" });
  for (const r of ROUTES) {
    const resp = await p.goto(`${base}/${locale}${r}`, { waitUntil: "networkidle" }).catch(() => null);
    await p.waitForTimeout(1200);
    // scroll through once so rising blocks are drawn
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    const got = await p.evaluate((K) => {
      const dom = document.body.textContent || ""; const vis = document.body.innerText || ""; const lang = document.documentElement.lang;
      const out = {};
      for (const [k, v] of Object.entries(K)) {
        const loc = lang.startsWith("es") ? "es" : "en"; const n = [v[loc], loc === "en" ? v.en2 : null].filter(Boolean); const o = v.old[loc];
        out[k] = { dom: n.length ? n.every((s) => dom.includes(s)) : null, visible: n.length ? n.every((s) => vis.includes(s)) : null, oldLeft: o ? dom.includes(o) : false };
      }
      return { url: location.pathname + location.search, out };
    }, K);
    for (const [k, v] of Object.entries(got.out)) if (v.dom || v.oldLeft) rows.push(`${k} ${locale} ${name} ${got.url} (HTTP ${resp ? resp.status() : "?"}): in DOM ${v.dom}, visible without action ${v.visible}${v.oldLeft ? " — OLD TEXT STILL THERE" : ""}`);
  }
  const b1 = await build(p); rows.push(`build ${locale} ${name}: start ${b0} end ${b1}`);
  await ctx.close();
}
await b.close();
console.log(rows.sort().join("\n"));

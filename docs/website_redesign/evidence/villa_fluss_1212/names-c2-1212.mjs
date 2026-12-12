// Copy §6 (364e534), Sat 12.12.: the remaining example names, mechanically. Rules run in order; a rule with `lines` touches only those
// 1-based lines (no rule changes the line count). Word rules use letter lookarounds (JS \b fails before Á).
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.argv[2];
const walk = (dir, out = []) => { for (const e of readdirSync(dir)) { const p = join(dir, e); if (statSync(p).isDirectory()) walk(p, out); else if (/\.(ts|tsx)$/.test(e)) out.push(relative(root, p).replace(/\\/g, "/")); } return out; };
const files = [...walk(join(root, "lib")), ...walk(join(root, "components")), ...walk(join(root, "app"))];
const word = (w) => new RegExp(`(?<!\\p{L})${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "gu");
const lit = (s) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");

/** @type {{file?: string, lines?: [number, number], from: RegExp, to: string}[]} */
const rules = [
  // per-place rules FIRST (they must win over the global swaps)
  { file: "lib/content/home-demo.ts", lines: [220, 259], from: lit("Sofía Lamas"), to: "Carina D." },
  { file: "lib/content/home-demo.ts", lines: [220, 259], from: lit("sofia.lamas@ejemplo.es"), to: "carina@ejemplo.es" },
  { file: "lib/content/home-demo.ts", lines: [220, 259], from: lit("sofia.lamas@example.es"), to: "carina@example.es" },
  { file: "lib/content/home-demo.ts", lines: [220, 259], from: word("Sofía"), to: "Carina" },
  { file: "lib/content/home-demo.ts", lines: [220, 259], from: lit("who: people.tenant.name"), to: 'who: "Carina D."' },
  { file: "lib/content/home-demo.ts", lines: [260, 300], from: lit("Álvaro Pons"), to: "Rafael D." },
  { file: "lib/content/home-demo.ts", lines: [260, 300], from: word("Álvaro"), to: "Rafael" },
  { file: "lib/content/home-demo.ts", lines: [260, 300], from: lit("who: people.caller.name"), to: 'who: "Rafael D."' },
  { file: "lib/content/home-1103.ts", lines: [211, 212], from: lit("Álvaro Pons"), to: "Maria G." },
  // Javier → Rafael D. (first mention), Rafael in the quote
  { file: "lib/content/agency-tasks.ts", lines: [54, 54], from: lit("En marzo: Javier busca"), to: "En marzo: Rafael D. busca" },
  { file: "lib/content/agency-tasks.ts", lines: [54, 54], from: lit("In March: Javier is"), to: "In March: Rafael D. is" },
  { file: "lib/content/strengths.ts", lines: [31, 31], from: lit("Javier escribió en marzo"), to: "Rafael D. escribió en marzo" },
  { file: "lib/content/strengths.ts", lines: [31, 31], from: lit("Javier wrote in March"), to: "Rafael D. wrote in March" },
  { from: word("Javier"), to: "Rafael" },
  // gender: Carmen → Alejandro (Copy §6.2); strengths.ts:29 "propietaria · Mijas" (Maria) is NOT in these ranges
  { file: "lib/content/agency-tasks.ts", lines: [46, 46], from: lit("Propietaria · quiere vender"), to: "Propietario · quiere vender" },
  { file: "lib/content/example-report.ts", lines: [103, 103], from: lit("valuation of her flat in Fuengirola"), to: "valuation of his flat in Fuengirola" },
  { file: "lib/content/home-1103.ts", lines: [109, 109], from: lit("propietaria que quiere vender y pide cita"), to: "propietario que quiere vender y pide cita" },
  { file: "lib/content/home-1103.ts", lines: [153, 153], from: lit("Valuation of her flat in Fuengirola"), to: "Valuation of his flat in Fuengirola" },
  { file: "lib/content/home-1103.ts", lines: [211, 211], from: lit("propietaria que pide cita esta semana"), to: "propietario que pide cita esta semana" },
  { file: "lib/content/home-demo.ts", lines: [178, 219], from: lit("propietaria"), to: "propietario" },
  // the owners in Elviria (no name)
  { file: "lib/content/home-story.ts", lines: [39, 39], from: lit('sellers: { name: "Peter y Anna Keller", nameEn: "Peter and Anna Keller", short: "Keller" }'), to: 'sellers: { name: "Propietarios de Elviria", nameEn: "Owners in Elviria", short: "propietarios de Elviria" }' },
  { file: "lib/content/home-story.ts", lines: [168, 168], from: lit('role: { es: "Propietarios · quieren vender", en: "Owners · want to sell" }'), to: 'role: { es: "Quieren vender", en: "Want to sell" }' },
  { file: "lib/content/home-story.ts", lines: [175, 175], from: lit("Los Keller quieren vender su villa en Elviria y piden una valoración."), to: "Los propietarios quieren vender su villa en Elviria y piden una valoración." },
  { file: "lib/content/home-story.ts", lines: [175, 175], from: lit("The Kellers want to sell their villa in Elviria and ask for a valuation."), to: "The owners want to sell their villa in Elviria and ask for a valuation." },
  { file: "lib/content/home-story.ts", lines: [177, 180], from: lit("Hola Anna, hola Peter, gracias por vuestro mensaje."), to: "Hola, gracias por vuestro mensaje." },
  { file: "lib/content/home-story.ts", lines: [180, 180], from: lit("Hi Anna, hi Peter, thank you for your message."), to: "Hello, thank you for your message." },
  { file: "lib/content/home-story.ts", lines: [191, 191], from: lit("Resultado: los Keller tienen respuesta"), to: "Resultado: los propietarios tienen respuesta" },
  { file: "lib/content/home-story.ts", lines: [191, 191], from: lit("Result: the Kellers have a reply"), to: "Result: the owners have a reply" },
  { file: "lib/content/home-story.ts", lines: [412, 412], from: lit("proponer fecha a los Keller y la respuesta de Sofía"), to: "proponer fecha a los propietarios de Elviria y la respuesta de Maria" },
  { file: "lib/content/home-story.ts", lines: [412, 412], from: lit("a date for the Kellers and Sofía's reply"), to: "a date for the owners in Elviria and Maria's reply" },
  { file: "lib/content/home-story.ts", lines: [415, 415], from: lit("Valoración Keller · falta proponer la visita"), to: "Valoración en Elviria · falta proponer la visita" },
  { file: "lib/content/home-story.ts", lines: [416, 416], from: lit("Keller valuation · the visit still to propose"), to: "Valuation in Elviria · the visit still to propose" },
  { file: "lib/content/home-1103.ts", lines: [162, 162], from: lit('T("Ficha de Peter y Anna Keller", "Peter and Anna Keller\'s record")'), to: 'T("Ficha de los propietarios de Elviria", "Record of the owners in Elviria")' },
  { file: "lib/content/home-1103.ts", lines: [318, 318], from: lit("Peter y Anna Keller · valoración de una villa · falta proponer una fecha"), to: "Propietarios de Elviria · valoración de una villa · falta proponer una fecha" },
  { file: "lib/content/home-1103.ts", lines: [318, 318], from: lit("Peter and Anna Keller · villa valuation · a date still to propose"), to: "Owners in Elviria · villa valuation · a date still to propose" },
  { file: "lib/content/home-demo.ts", lines: [187, 187], from: lit('from: "Peter Keller"'), to: 'from: T("Propietarios de Elviria", "Owners in Elviria")' },
  { file: "lib/content/home-demo.ts", lines: [186, 186], from: lit('from: "Carmen Ortega"'), to: 'from: T("Alejandro J.", "Alejandro J.")' },
  { file: "lib/content/home-demo.ts", lines: [188, 188], from: lit('from: "Portal · consulta"'), to: 'from: T("Portal · consulta", "Portal · enquiry")' },
  { from: lit("Proponer a los Keller una fecha para la valoración."), to: "Proponer a los propietarios de Elviria una fecha para la valoración." },
  { from: lit("Propose a date to the Kellers for the valuation."), to: "Propose a date to the owners in Elviria for the valuation." },
  { from: lit("Propose the Kellers a date for the valuation."), to: "Propose a date to the owners in Elviria for the valuation." },
  { from: lit("Proponer fecha a los Keller"), to: "Proponer fecha a los propietarios de Elviria" },
  { from: lit("Propose a date to the Kellers"), to: "Propose a date to the owners in Elviria" },
  { from: lit("Peter y Anna Keller"), to: "Propietarios de Elviria" },
  { from: lit("Peter and Anna Keller"), to: "Owners in Elviria" },
  { from: lit("Peter y Anna K."), to: "Propietarios de Elviria" },
  { from: lit("Peter and Anna K."), to: "Owners in Elviria" },
  // colleague Carlos → Rafael
  { file: "lib/content/home-1103.ts", lines: [426, 426], from: word("Carlos"), to: "Rafael" },
  { file: "lib/content/strengths.ts", lines: [59, 59], from: lit('T("13:20 pasa a Carlos", "13:20 passed to Carlos")'), to: 'T("13:20 pasa a Rafael", "13:20 passed to Rafael")' },
  { file: "lib/content/strengths.ts", lines: [59, 59], from: lit('T("Nadie ha cogido la visita de Carina: pasa a Carlos y él la coge.", "Nobody has taken Carina\'s viewing: it passes to Carlos, and he takes it.")'), to: 'T("Nadie ha cogido la visita de Carina: pasa a Rafael y él la coge.", "Nobody has taken Carina\'s viewing: it passes to Rafael, and he takes it.")' },
  { from: lit("Carlos R."), to: "Rafael D." },
  { file: "lib/content/strengths.ts", lines: [28, 29], from: word("Isabel"), to: "Maria" },
  { from: lit("Inés Navarro"), to: "Maria G." },
  { from: lit("Daniel Ruiz"), to: "Rafael D." },
  // the Daily answer (Copy §6.2, verbatim)
  { file: "lib/content/home-1103.ts", lines: [227, 227], from: lit('T("Tienes 3 tareas. Primero Carina D.: pidió visita y nombró zona y presupuesto. Después la valoración de Carmen Ortega y la llamada a Álvaro Pons a partir de las 16:00.", "You have 3 tasks. Carina D. first: she asked for a viewing and named an area and a budget. Then Carmen Ortega\'s valuation and the call to Álvaro Pons from 16:00.")'), to: 'T("Tienes 2 tareas. Primero Carina D.: pidió visita y nombró zona y presupuesto. Después la valoración de Alejandro J. La llamada a Maria G. la ha tomado Antonio.", "You have 2 tasks. Carina D. first: she asked for a viewing and named an area and a budget. Then Alejandro J.\'s valuation. Antonio has taken the call to Maria G.")' },
  // labels (Copy §6.3)
  { from: lit('T("Ejemplo · nombres ficticios", "Example · fictional names")'), to: 'T("Ejemplo · datos ficticios", "Example · fictional data")' },
  { from: lit('example: { es: "Ejemplo con personas e inmuebles inventados", en: "Example with invented people and listings" }'), to: 'example: { es: "Ejemplo con datos e inmuebles inventados", en: "Example with invented data and listings" }' },
  // global swaps, longest first
  { from: lit("Marcos Vidal"), to: "Antonio D." },
  { from: word("Marcos"), to: "Antonio" },
  { from: lit("carmen.ortega@ejemplo.es"), to: "alejandro@ejemplo.es" },
  { from: lit("carmen.ortega@example.es"), to: "alejandro@example.es" },
  { from: lit("Carmen Ortega"), to: "Alejandro J." },
  { from: word("Carmen"), to: "Alejandro" },
  { from: lit("Sofía Lamas"), to: "Maria G." },
  { from: lit("Sofía L."), to: "Maria G." },
  { from: word("Sofía"), to: "Maria" },
  { from: lit("Álvaro Pons"), to: "Alejandro J." },
  { from: word("Álvaro"), to: "Alejandro" },
];

let total = 0;
const perFile = {};
for (const rel of files) {
  const abs = join(root, rel);
  const src = readFileSync(abs, "utf8");
  const lines = src.split("\n");
  let n = 0;
  for (const r of rules) {
    if (r.file && r.file !== rel.replace(/\\/g, "/")) continue;
    const [a, b] = r.lines ?? [1, lines.length];
    for (let i = a - 1; i < Math.min(b, lines.length); i++) {
      const before = lines[i];
      const after = before.replace(r.from, r.to);
      if (after !== before) { n += (before.match(r.from) ?? []).length; lines[i] = after; }
    }
  }
  if (n) { writeFileSync(abs, lines.join("\n")); perFile[rel] = n; total += n; }
}
console.log(JSON.stringify({ total, perFile }, null, 1));

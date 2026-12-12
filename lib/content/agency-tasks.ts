import type { Locale } from "@/lib/i18n/config";
import type { ClaimKey } from "@/lib/claims";

/**
 * "Todo lo que hace por tu agencia" as AGENCY TASKS (the owner's E2 order of 24.11., point 5, and his brief of 20.11. p. 4): the seven
 * cards of lib/content/strengths.ts bundled into four tasks, each with ONE proof (a product view) and ONE action; the details stay on
 * the function pages. Every line here is Copy's own line; nothing new is promised.
 * Copy 4fa1412 (24.11.) checked every line; Copy 51e32c1 (08.12., build list A–C under the owner's "Tabelle = JA / Sätze = A" of 08.12. 21:37)
 * rewrote the four cards and the day: every card carries only keys proven in production for a customer agency (the owner's rules of
 * 08.12.), the "En preparación" lines (`prep`) stand only in the protected preview, and the day story is six moments without the night card.
 */
type L = Record<Locale, string>;
const T = (es: string, en: string): L => ({ es, en });

export type TaskProof =
  | { kind: "chat"; from: string; text: L; reply: L; time: string }
  | { kind: "record"; source: L; fields: [L, L, L] }
  | { kind: "lines"; items: [L, L, L] }
  | { kind: "day"; head: L; items: [L, L, L]; foot: L };

/** `open`: the demonstration's channel the action opens at its finished picture; `jump`: the area ("functions" chapter) the action opens — the
 *  owner, 27.11.: every detail button leads straight to the promised example, not to the overview page.
 *  `prep`: Copy 51e32c1 §B "Preview only" — what is in preparation, shown only in the protected preview (the owner's rule of 08.12.: "En preparación"
 *  nowhere public); the component renders it under PREVIEW_LINES (lib/claims.ts), so a public release drops the line and keeps the card. */
export type AgencyTask = { key: string; keys: ClaimKey[]; title: L; line: L; prep?: L; proof: TaskProof; action: { label: L; href: string; open?: "whatsapp" | "email" | "webform" | "phone"; jump?: "attend" | "organise" | "grow" } };

export const agencyTasks = {
  eyebrow: T("Todo lo que hace por tu agencia", "Everything it does for your agency"),
  h2: T("Nuevos clientes. Más oportunidades.", "New clients. More opportunities."), // Copy 51e32c1 §B (the owner, 08.12.: follow-up and re-engagement out until proven)
  mark: T("Ejemplo · datos ficticios", "Example · fictional data"),
  tasks: [
    {
      key: "atender", keys: ["replyWhatsapp", "replyEmail", "crm"],
      title: T("Atiende por ti", "Answers for you"),
      line: T("Las consultas por WhatsApp o email reciben respuesta o pasan a tu equipo, y todas quedan en su ficha.", "Enquiries on WhatsApp or e-mail get a reply or go to your team, and every one lands on its record."), // Copy 51e32c1 §B
      prep: T("En preparación: teléfono.", "In preparation: phone."),
      // Copy 4fa1412 A-1: the reply is W-2 word for word (an assistant writes, no call time promised)
      proof: { kind: "chat", from: "Maria", text: T("¿Sigue disponible la ref. 9895153? ¿Me podéis llamar?", "Is ref. 9895153 still available? Can you call me?"), reply: T("Hola, Maria, soy el asistente de Antonio. La disponibilidad de la ref. 9895153 te la confirma él por teléfono. ¿A qué hora te viene bien que te llame?", "Hi Maria, I'm Antonio's assistant. Antonio will confirm by phone whether ref. 9895153 is available. What time suits you for him to call?"), time: "11:42" },
      action: { label: T("Ver cómo responde", "See how it replies"), href: "#demo" }, // Copy 4fa1412 A-4
    },
    {
      key: "captar", keys: ["replyWhatsapp", "replyEmail", "crm", "origin"],
      title: T("Clientes nuevos, bien atendidos", "New clients, well looked after"), // Copy 51e32c1 §B
      line: T("Alejandro te escribe por primera vez: recibe respuesta, y en su ficha ves por qué canal llegó.", "Alejandro writes to you for the first time: the reply goes out, and the record shows which channel the enquiry came through."),
      prep: T("En preparación: anuncios, formularios e Instagram.", "In preparation: ads, forms and Instagram."),
      proof: { kind: "record", source: T("Email", "E-mail"), fields: [T("Alejandro · piso en Fuengirola", "Alejandro · flat in Fuengirola"), T("Propietario · quiere vender", "Owner · wants to sell"), T("Pide valoración · respondida", "Asks for a valuation · answered")] },
      action: { label: T("Ver cómo llega un cliente nuevo", "See how a new client comes in"), href: "#demo", open: "email" }, // Copy 51e32c1 §B: the e-mail example instead of the form (the owner's line 27.11.: straight to the example)
    },
    {
      key: "reactivar", keys: ["crm"],
      title: T("Cuando un cliente vuelve", "When a client comes back"), // Copy 51e32c1 §B
      line: T("Si vuelve a escribir, lo que buscaba sigue en su ficha. Tu equipo sabe qué ofrecerle, y el cliente no tiene que contarlo otra vez.", "If they write again, what they were looking for is still on their record. Your team knows what to offer, and the client doesn't have to explain it again."),
      prep: T("En preparación: escribir a tus contactos, con su permiso, cuando entra un inmueble que encaja.", "In preparation: writing to your contacts, with their permission, when a listing that fits comes in."),
      proof: { kind: "lines", items: [T("En marzo: Rafael D. busca un ático en Benalmádena, hasta 280.000 €", "In March: Rafael D. is looking for a penthouse in Benalmádena, up to €280,000"), T("Hoy escribe: «¿Tenéis algo nuevo?»", "Today he writes: \"Do you have anything new?\""), T("En su ficha: zona, tipo y presupuesto", "On his record: area, type and budget")] },
      action: { label: T("Ver cómo queda la ficha", "See the record"), href: "#functions", jump: "organise" }, // Copy 51e32c1 §B: "Organiza" with the record
    },
    {
      key: "dia", keys: ["taskList", "weeklyEmail"],
      title: T("Cada mañana, el día claro", "Every morning, a clear day"), // Copy T-4
      line: T("Por la mañana ves qué toca hoy, y el lunes te llega por email el resumen de la semana.", "In the morning you see what is on today, and on Monday the week's summary arrives by e-mail."), // Copy 51e32c1 §B
      prep: T("En preparación: el informe en tu cuenta y las listas de todo el equipo.", "In preparation: the report in your account and lists for the whole team."),
      proof: { kind: "day", head: T("08:30 · Buenos días, Antonio. Hoy, 3 cosas:", "08:30 · Good morning, Antonio. Today, 3 things:"), items: [T("Proponer fecha a los propietarios de Elviria", "Propose a date to the owners in Elviria"), T("Devolver la llamada a Alejandro, desde las 16:00", "Call Alejandro back, from 16:00"), T("Enviar a Maria lo disponible en alquiler", "Send Maria what's available to rent")], foot: T("Lunes · llega el resumen de tu semana", "Monday · your week's summary arrives") }, // Copy 4fa1412 A-7; foot Copy 51e32c1 §B
      action: { label: T("Ver el informe de ejemplo", "See the example report"), href: "/example-report" },
    },
  ] satisfies AgencyTask[],
  /** T-6 as one quiet line under the tasks (3D is optional with any plan) */
  model3d: { line: T("Opcional con cualquier plan: tu plano en 3D, vacío y amueblado, con imágenes para tus anuncios.", "Optional with any plan: your floor plan in 3D, empty and furnished, with images for your listings."), label: T("Ver el 3D", "See the 3D"), href: "#model-3d" },
  /**
   * K-15 (the owner, 30.11.: option A with 11:39-W, way 1; Copy 6542bb8 + 2b872a4): an example day, six cards — the time, what the
   * agent gains, one sentence on what NuovaSolution did, and one small picture cut from a product view the site already renders with
   * example data (`public/media/day/<id>-<locale>.webp`, made by `evidence/k15-capture.mjs`; no view drawn for this block). The mark
   * names it a product demo with fictional data. Copy checks every picture before the push.
   * Copy 51e32c1 §C (08.12.): 12:30, 17:00 and 18:30 replace 16:00, 18:00 and 23:40 (only one test run proves a reply outside office
   * hours, so no night time is named on the site); 11:21 without the alert.
   */
  day: {
    title: T("Un día de ejemplo en tu agencia", "An example day at your agency"),
    line: T("Esto hace NuovaSolution por tu equipo mientras trabajáis.", "This is what NuovaSolution does for your team while you work."),
    moments: [
      // Copy 62e3cf1 ("Aligned to the pictures"): the sentences follow the names and times the product views carry; order by time
      { time: "08:30", id: "0830", keys: ["taskList"] as ClaimKey[], title: T("Tu día, ya ordenado", "Your day, already sorted"), text: T("Rafael abre su lista: sabe a quién atender primero y por qué.", "Rafael opens his list: he knows who to see to first, and why.") },
      { time: "11:21", id: "1121", keys: ["priorityWithReason"] as ClaimKey[], title: T("Lo importante, primero", "What matters, first"), text: T("Carina pide visita y nombra zona y presupuesto: su ficha queda con prioridad alta y el motivo.", "Carina asks for a viewing and names an area and a budget: her record gets high priority, with the reason.") },
      { time: "11:42", id: "1142", keys: ["replyWhatsapp"] as ClaimKey[], title: T("El cliente, ya respondido", "The client, already answered"), text: T("Antonio está en una visita: Maria pregunta por WhatsApp por un piso y recibe respuesta en el mismo minuto.", "Antonio is at a viewing: Maria asks about a flat on WhatsApp and gets a reply within the same minute.") },
      { time: "12:30", id: "1230", keys: ["labels"] as ClaimKey[], title: T("Tu buzón, ordenado", "Your inbox, sorted"), text: T("En Gmail, cada correo ya lleva su etiqueta: visita, valoración o alquiler.", "In Gmail, every e-mail already carries its label: viewing, valuation or rental.") },
      { time: "17:00", id: "1700", keys: ["origin"] as ClaimKey[], title: T("Sabes de dónde llegan", "You know where they come from"), text: T("Carina escribió por WhatsApp y Alejandro, por email: queda guardado en su ficha.", "Carina wrote on WhatsApp and Alejandro by e-mail: it is kept on their records.") },
      { time: "18:30", id: "1830", keys: ["crm"] as ClaimKey[], title: T("Todo, en su ficha", "Everything on the record"), text: T("Antonio termina su última visita: lo que busca Maria ya está en su ficha.", "Antonio finishes the last viewing: what Maria is looking for is already on the record.") },
    ],
    close: T("Tú atiendes a las personas. Cada consulta te llega en su ficha, con su prioridad y su motivo.", "You look after the people. Every enquiry reaches you on its record, with its priority and the reason."),
    mark: T("Demostración del producto · datos ficticios", "Product demo · fictional data"),
  },
};

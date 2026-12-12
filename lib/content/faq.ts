import type { Locale } from "@/lib/i18n/config";
import { live, withChannels, type ClaimKey } from "@/lib/claims";

/**
 * The static FAQ (COPY_DELTAS_0930 §3, FAQ_PAGE_COPY; Copy 1105 v3 §21 of 06.11.: every answer written for the finished product,
 * bound to its keys in lib/claims.ts; a question whose key is hidden in every view (HIDDEN_BOTH) is left out, and a group with no
 * question left is hidden; no status word, no "hoy"/"todavía" that promises something later). The public wordings of 06.11. were
 * deleted on 06.12. (W1; they stay in the git history). Every answer is Copy's text, traced to its row in PRODUCT_FAQ_KB_v1.md by
 * `kb`. ⟦canales⟧ is filled from the keys at render. Nothing here promises a reply: the contact line offers an address and no more.
 */
type L = Record<Locale, string>;
export interface FaqItem {
  kb: string;
  q: L;
  /** The answer. */
  a: L;
  /** The keys the answer needs (Audit's register; a key in HIDDEN_BOTH leaves the question out). */
  keys?: ClaimKey[];
}
export interface FaqGroup {
  id: string;
  title: L;
  items: FaqItem[];
}

export const faqFrame = {
  eyebrow: { en: "Questions", es: "Preguntas" },
  h1: { en: "Straight answers about what NuovaSolution does", es: "Respuestas claras sobre lo que hace NuovaSolution" },
  lead: {
    en: "This is what the product does, with no promises beyond that.",
    es: "Aquí está lo que hace el producto, sin promesas de más.",
  },
  contact: { en: "Not answered here? Write to antonio@nuovasolution.com.", es: "¿No está aquí la respuesta? Escribe a antonio@nuovasolution.com." },
} satisfies Record<string, L>;

export const faqGroups: FaqGroup[] = [
  {
    id: "what",
    title: { en: "What NuovaSolution does", es: "Qué hace NuovaSolution" },
    items: [
      {
        kb: "Q-01",
        q: { en: "What does NuovaSolution actually do?", es: "¿Qué hace NuovaSolution exactamente?" },
        // Copy 1108 V-4 (the voice "en nombre de tu agencia" once a reply leaves the agency's own channel); Copy 51e32c1 §D L13 (the owner,
        // 08.12.: no text names one language as our scope — the limit is said as "pasa a tu equipo", version A)
        a: {
          en: "It replies on behalf of your agency to the enquiries that arrive on ⟦canales⟧, and keeps what matters from each one on its record, with its priority and reason. If an enquiry cannot be answered automatically, it goes to your team.",
          es: "Responde en nombre de tu agencia a las consultas que llegan por ⟦canales⟧, y guarda lo importante de cada una en su ficha, con su prioridad y su motivo. Si una consulta no se puede responder automáticamente, pasa a tu equipo.",
        },
        keys: ["replyWhatsapp", "replyEmail", "crm", "priorityWithReason"],
      },
      {
        kb: "Q-02",
        q: { en: "Which channels are answered?", es: "¿Qué canales se responden?" },
        a: { en: "Enquiries on ⟦canales⟧.", es: "Consultas por ⟦canales⟧." },
      },
      {
        kb: "Q-03",
        q: { en: "Does it answer at night and at weekends?", es: "¿Responde de noche y los fines de semana?" },
        a: {
          // K-1 (Copy 29f08a9, owner K-BAU 30.11.): the phone proof's measured figures, no contradiction on the same page
          en: "Yes. The reply is written when the message arrives, not when somebody is free. In our agency it takes about 2 minutes by email and the same minute on WhatsApp.",
          es: "Sí. La respuesta se escribe cuando llega el mensaje, no cuando alguien tiene tiempo. En nuestra agencia, por email tarda unos 2 minutos y por WhatsApp, el mismo minuto.",
        },
        keys: ["replyOutOfHours"],
      },
      {
        kb: "Q-05",
        q: { en: "Does the customer know they are talking to an assistant?", es: "¿Sabe el cliente que habla con un asistente?" },
        a: {
          en: "Yes. Every reply the assistant writes carries a notice that says so. It is a legal duty, not an option, and it does not depend on your plan.",
          es: "Sí. Cada respuesta que redacta el asistente lleva un aviso que lo indica. Es una obligación legal, no una opción, y no depende de tu plan.",
        },
      },
      // Q-06 "¿En qué idiomas responde?" left on 08.12. (Copy 51e32c1 §D L14, the owner's line of 08.12. 15:04: no text restricts us to one language)
      {
        kb: "Q-07",
        q: { en: "Does it commit my agency to anything?", es: "¿Compromete a mi agencia a algo?" },
        a: {
          en: "No. The reply agrees no price, no date and no condition. A viewing request is recorded as a request, and a person confirms it.",
          es: "No. La respuesta no acuerda ningún precio, ni fecha, ni condición. Una petición de visita se registra como petición y una persona la confirma.",
        },
      },
      {
        kb: "Q-09",
        q: { en: "Does it replace my team?", es: "¿Sustituye a mi equipo?" },
        a: {
          en: "No. It answers first and organises the enquiry. The viewing, the negotiation and the relationship stay with your people, and the task tells them where to start.",
          es: "No. Responde primero y organiza la consulta. La visita, la negociación y la relación siguen siendo de tu gente, y la tarea les dice por dónde empezar.",
        },
        keys: ["taskList"],
      },
      {
        kb: "Q-08",
        q: { en: "Will it invent details about a property?", es: "¿Se inventa datos de una propiedad?" },
        a: {
          // Copy 51e32c1 §D: the second sentence (property suggestions) out and `matching` off until proven (the owner's rules of 08.12.)
          en: "No. What it answers comes from what the customer wrote and what your agency has confirmed.",
          es: "No. Lo que responde sale de lo que escribió el cliente y de lo que tu agencia ha confirmado.",
        },
      },
    ],
  },
  {
    id: "record",
    title: { en: "The record and your team", es: "La ficha y tu equipo" },
    items: [
      {
        kb: "Q-10",
        q: { en: "Can my team see what the assistant said?", es: "¿Puede mi equipo ver lo que dijo el asistente?" },
        a: {
          en: "Yes. The conversation sits on the customer record, so anyone with the right role reads the same history.",
          es: "Sí. La conversación está en la ficha del cliente, así que cualquier persona con el rol adecuado lee el mismo historial.",
        },
      },
      {
        kb: "Q-43",
        q: { en: "If the same person writes by e-mail and then by WhatsApp, is that one record?", es: "Si la misma persona escribe por email y luego por WhatsApp, ¿es una sola ficha?" },
        a: {
          en: "One. If the same person writes on both channels, everything stays on one record.",
          es: "Una. Si la misma persona escribe por los dos canales, todo queda en una sola ficha.",
        },
        keys: ["oneRecordAcrossChannels"],
      },
      {
        kb: "Q-31",
        q: { en: "Does it tell me which leads are hot?", es: "¿Me dice qué leads están calientes?" },
        a: {
          en: "Yes, by e-mail. When an enquiry looks important, the right person on your team gets an alert with the reason.",
          es: "Sí, por email. Cuando una consulta parece importante, la persona adecuada de tu equipo recibe un aviso con el motivo.",
        },
        keys: ["alert"],
      },
      {
        kb: "Q-41",
        q: { en: "Where does my team work the tasks?", es: "¿Dónde trabaja mi equipo las tareas?" },
        a: {
          en: "In their own list, each person signed in as themselves.",
          es: "En su propia lista, cada persona entrando como ella misma.",
        },
        keys: ["taskList"],
      },
      {
        kb: "Q-42",
        q: { en: "Can my team ask the assistant what to do today?", es: "¿Puede mi equipo preguntarle al asistente qué hacer hoy?" },
        a: {
          en: "Yes. Each person can ask \"What do I have today?\" and the assistant explains what comes first and why.",
          es: "Sí. Cada persona puede preguntar «¿Qué tengo hoy?» y el asistente le explica qué va primero y por qué.",
        },
        keys: ["dailyVoice"],
      },
      {
        kb: "Q-22",
        q: { en: "Can I add my team and give them different roles?", es: "¿Puedo añadir a mi equipo y darles roles distintos?" },
        a: {
          en: "Yes. You invite your team and set a role for each person, and the roles decide what they see and do.",
          es: "Sí. Invitas a tu equipo y defines un rol para cada persona, y los roles deciden qué ven y qué hacen.",
        },
        // the owner, 20.11. (brief addendum): bound to API's own switch `teamRoles` (9ecba2c; its proof is an open launch point for Audit, P-12)
        keys: ["teamRoles"],
      },
    ],
  },
  {
    id: "trial",
    // the owner's brief of 20.11. + Copy batch 1 §3.7 (c0975ad): ONLY Essential has the free trial; "¿Qué es el piloto?", "Todavía no…" and
    // "¿Qué pasa cuando termina?" leave (the last one waits for API, topic 23 O-6, and is left out rather than answered with a placeholder)
    title: { en: "Trial, plans and price", es: "Prueba, planes y precio" },
    items: [
      {
        kb: "Q-T1",
        q: { en: "Can I try it for free?", es: "¿Puedo probarlo gratis?" },
        // Copy stage 1 §3.2 (d8ebc77, T-4: the trial is activated on request)
        a: { en: "Yes, with Essential: 14 days free, no card. We write to you to set up the trial. Growth and Enterprise have no free trial: we send you the price and the terms in writing before anything is agreed.", es: "Sí, con Essential: 14 días gratis, sin tarjeta. Te escribimos para activar la prueba. Growth y Enterprise no tienen prueba gratuita: te enviamos el precio y las condiciones por escrito antes de acordar nada." }, // Copy adb074b §1.3 (the owner 11.12.: no Growth demo)
      },
      {
        kb: "Q-T2",
        // Copy stage 1 §3.2: the answer lists nothing itself (it points to the Essential column, so it never contradicts API's list); the +7 days on no customer page until the owner's Q-2
        q: { en: "What does the trial include?", es: "¿Qué incluye la prueba?" },
        a: { en: "Everything in Essential for 14 days.", es: "Todo lo de Essential durante 14 días." },
      },
      {
        // 11.12. the owner 4340fba2 (TEXT-14-TAGE), Copy 7da4c48: what happens after the trial — no automatic renewal; on counsel's list before publication
        // 12.12. Copy 8b1ab28 §3.1: its own id — "Q-T3" was carried twice (with "¿Qué cuesta?"), and faq/page.tsx makes the accordion id from it
        kb: "Q-T4",
        q: { en: "What happens after the 14 days?", es: "¿Qué pasa después de los 14 días?" },
        a: { en: "You decide. If you want to go on, we tell you the price and agree it in writing. If not, you pay nothing. There is no automatic renewal.", es: "Tú decides. Si quieres seguir, te decimos el precio y lo acordamos por escrito. Si no, no pagas nada. No hay renovación automática." },
      },
      {
        kb: "Q-11b",
        q: { en: "Can I start on my own, without talking to you?", es: "¿Puedo empezar yo solo, sin hablar con vosotros?" },
        a: { en: "We set up the trial with you: you request it and we write to you.", es: "La prueba la activamos contigo: la pides y te escribimos." }, // Copy stage 1 §3.2; the owner ec4181ed: no "24 h"
      },
      {
        // Copy 1116 §10 W-3 (the owner's point 6): the agency's own WhatsApp number comes after its registration with Meta (topic 20)
        kb: "Q-W3",
        q: { en: "Does it reply from my agency's WhatsApp?", es: "¿Responde desde el WhatsApp de mi agencia?" },
        // K-9 (Copy 29f08a9): the plans row's "with your agency's number or ours"
        a: { en: "Yes. We register your agency's number with you and test it with a real message. Until then, you can start on NuovaSolution's number.", es: "Sí. Damos de alta contigo el número de tu agencia y lo probamos con un mensaje real. Mientras tanto, puedes empezar con el número de NuovaSolution." },
        keys: ["whatsappOwnNumber"],
      },
      {
        kb: "Q-T3",
        q: { en: "What does it cost?", es: "¿Qué cuesta?" },
        a: { en: "The Essential trial is free. We tell you the price of each plan before anything is agreed.", es: "La prueba de Essential es gratuita. El precio de cada plan te lo decimos antes de acordar nada." },
      },
      {
        kb: "Q-14",
        q: { en: "Can I pay by card on the website?", es: "¿Puedo pagar con tarjeta en la web?" },
        a: {
          en: "No. We issue an invoice and you pay it by bank transfer. There is no card payment and no automatic renewal.",
          es: "No. Emitimos una factura y la pagas por transferencia. No hay pago con tarjeta ni renovación automática.",
        },
        keys: ["plans"], // Copy 1107 D-20: production has no billing part
      },
      {
        kb: "Q-15",
        q: { en: "When is my plan active?", es: "¿Cuándo está activo mi plan?" },
        a: { en: "When the payment is confirmed. An issued invoice does not activate anything on its own.", es: "Cuando el pago está confirmado. Una factura emitida no activa nada por sí sola." },
        keys: ["plans"], // Copy 1107 D-20
      },
      {
        kb: "Q-16",
        q: { en: "Do I have to talk to a salesperson first?", es: "¿Tengo que hablar antes con un comercial?" },
        // K-2 (Copy 29f08a9): activation on request (Q-1), as Q-11b says
        a: { en: "You don't need a sales call: you request the Essential trial and we write to you to set it up with you.", es: "No hace falta una llamada comercial: pides la prueba de Essential y te escribimos para activarla contigo." },
        keys: ["trial", "publicSignup"],
      },
      {
        kb: "Q-21",
        // Copy 51e32c1 §D: the question asks how, not how long (no time promised); no keys
        q: { en: "How is it set up?", es: "¿Cómo se configura?" },
        a: {
          en: "You prepare your agency's details. We connect each channel with you and test it with a real message before calling it connected.",
          es: "Tú preparas los datos de tu agencia. Conectamos contigo cada canal y lo probamos con un mensaje real antes de darlo por conectado.",
        },
      },
    ],
  },
  {
    id: "data",
    title: { en: "Your data", es: "Tus datos" },
    items: [
      {
        kb: "Q-32",
        q: { en: "What happens to the data of the people who write to me?", es: "¿Qué pasa con los datos de las personas que me escriben?" },
        a: {
          en: "It is processed to answer and to organise the enquiry for your agency. It is not sold and not used to advertise to anyone. The privacy notice states the detail.",
          es: "Se tratan para responder y organizar la consulta para tu agencia. No se venden y no se usan para hacer publicidad a nadie. El aviso de privacidad indica el detalle.",
        },
      },
      {
        kb: "Q-33",
        q: { en: "Where is the data stored?", es: "¿Dónde se guardan los datos?" },
        a: {
          en: "In the European Union. The database and the files sit with our infrastructure provider in Frankfurt, and the servers that run the automation are in Germany. Customer files have no public link, and every time a person opens one it is logged.",
          es: "En la Unión Europea. La base de datos y los archivos están con nuestro proveedor de infraestructura en Fráncfort, y los servidores que ejecutan la automatización están en Alemania. Los archivos de clientes no tienen enlace público, y cada vez que una persona abre uno queda registrado.",
        },
      },
      {
        kb: "Q-34",
        q: { en: "Can a customer ask for their data to be deleted?", es: "¿Puede un cliente pedir que se eliminen sus datos?" },
        a: {
          en: "Yes. The data deletion page explains how to ask, and we help your agency answer such a request.",
          es: "Sí. La página de eliminación de datos explica cómo pedirlo, y ayudamos a tu agencia a responder a esa solicitud.",
        },
      },
      {
        kb: "Q-44",
        q: { en: "How long do you keep the data, and do you keep backups?", es: "¿Cuánto tiempo guardáis los datos y hacéis copias de seguridad?" },
        a: {
          // unchanged until counsel has answered (§14, §21)
          en: "We do not publish a retention period yet, and we will not print one we do not keep to. Ask us and you get the answer that applies to your agency in writing.",
          es: "Todavía no publicamos un plazo de conservación y no vamos a imprimir uno que no cumplamos. Pregúntanos y recibes por escrito la respuesta que se aplica a tu agencia.",
        },
      },
      {
        kb: "Q-45",
        q: { en: "Which services process our messages, and where?", es: "¿Qué servicios tratan nuestros mensajes y dónde?" },
        a: {
          en: "The privacy notice names each one and what it is for. The servers that run the automation are in Germany and the database and files are in the European Union. For the message channels and the AI provider we state what each provider declares, because we have not verified those regions ourselves.",
          es: "El aviso de privacidad nombra cada uno y para qué sirve. Los servidores que ejecutan la automatización están en Alemania y la base de datos y los archivos en la Unión Europea. Para los canales de mensajes y el proveedor de IA indicamos lo que declara cada proveedor, porque esas regiones no las hemos verificado nosotros.",
        },
      },
      {
        kb: "Q-46",
        q: { en: "If I enter my opening hours, does the assistant respect them?", es: "Si indico mi horario, ¿lo respeta el asistente?" },
        a: {
          // K-10 (Copy 29f08a9): the reminders count within the agency's hours
          en: "A reply to a message goes out when it arrives, at any hour. Your hours count for the reminders to your team and, on the phone, they steer the assistant.",
          es: "La respuesta a un mensaje sale cuando llega, a cualquier hora. Tu horario cuenta para los recordatorios a tu equipo y, en el teléfono, dirige el asistente.",
        },
        keys: ["phoneAssistant"],
      },
    ],
  },
  {
    id: "other",
    title: { en: "Other questions", es: "Otras preguntas" },
    items: [
      {
        kb: "Q-18 / Q-19",
        // Copy 018ba6c §6.4 + correction 23.11. (D-7, the owner limits the CRMs to those relevant in Spain): no CRM names, no automatic connection
        q: { en: "Does it work with my CRM?", es: "¿Funciona con mi CRM?" },
        a: {
          en: "NuovaSolution includes its own CRM, so you do not need another one. If you already work with one, we look at connecting it with you.",
          es: "NuovaSolution incluye su propio CRM, así que no necesitas otro. Si ya trabajas con uno, vemos contigo cómo conectarlo.",
        },
        keys: ["integrations"],
      },
      {
        kb: "Q-20",
        q: { en: "Does it work with Outlook or Microsoft 365?", es: "¿Funciona con Outlook o Microsoft 365?" },
        // Copy d020f99 §3a (Monday (a)): while `outlook` is not live in production the answer names Gmail and offers the conversation; the question stays
        a: { en: "We connect Gmail mailboxes. If your agency works with Outlook or Microsoft 365, tell us and we look at it with you.", es: "Conectamos buzones de Gmail. Si tu agencia trabaja con Outlook o Microsoft 365, dínoslo y lo vemos contigo." },
        keys: ["outlook"],
      },
      {
        kb: "Q-27",
        q: { en: "Does it take phone calls?", es: "¿Atiende llamadas de teléfono?" },
        a: {
          en: "Yes. The phone assistant answers the call, leaves what the customer asks for on their record and a task for your team. A person gives the price.",
          es: "Sí. El asistente telefónico atiende la llamada, deja lo que pide el cliente en su ficha y una tarea a tu equipo. El precio lo da una persona.",
        },
        keys: ["phoneAssistant"],
      },
      {
        kb: "Q-28",
        q: { en: "Does it manage my Instagram?", es: "¿Gestiona mi Instagram?" },
        a: {
          en: "Not on its own: you prepare the post with the listing's details and it goes out on your account when you approve it.",
          es: "No lo gestiona solo: preparas la publicación con los datos del inmueble y sale en tu cuenta cuando tú la apruebas.",
        },
        keys: ["instagram"],
      },
      {
        kb: "Q-29",
        q: { en: "What is Property Experience?", es: "¿Qué es Property Experience?" },
        a: {
          en: "An interactive 3D model of a property in the browser, as a service we build on request from your dimensioned plans.",
          es: "Un modelo 3D interactivo de un inmueble en el navegador, como servicio que construimos a petición a partir de tus planos con medidas.",
        },
        keys: ["model3d"],
      },
      {
        kb: "Q-30",
        q: { en: "Do you bring me leads from advertising?", es: "¿Me traéis leads de publicidad?" },
        a: { en: "We do not run campaigns or buy leads. We take in the leads from the ads you already run.", es: "No hacemos campañas ni compramos leads. Recogemos los leads de los anuncios que ya tienes." },
        keys: ["adsLeads"],
      },
    ],
  },
];

/** The groups, with every answer resolved to its text (a question whose key is hidden in every view is left out); groups with no question left are hidden. */
export function faqGroupsFor(locale: Locale): { id: string; title: string; items: { kb: string; q: string; a: string }[] }[] {
  return faqGroups
    .map((g) => ({
      id: g.id,
      title: g.title[locale],
      items: g.items
        .map((it) => {
          const on = !it.keys || live(it.keys);
          return on ? { kb: it.kb, q: it.q[locale], a: withChannels(it.a[locale], locale) } : null;
        })
        .filter((it): it is { kb: string; q: string; a: string } => it !== null),
    }))
    .filter((g) => g.items.length > 0);
}

/** All questions, counted (twenty-six in five groups). */
export const faqCount = faqGroups.reduce((n, g) => n + g.items.length, 0);

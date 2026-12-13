import type { Locale } from "@/lib/i18n/config";

/**
 * The home page story (master order 2026-10-10 §3; final order 2026-10-12; R19 closing order 2026-10-19 §2, §6, §9):
 * one example enquiry, carried through six chapters that read in the normal scroll. Roles, names, properties and
 * the clock agree everywhere:
 *
 *   Tuesday 11:00–12:00  Antonio (agent) shows the villa EST-118 in Marbella; nobody is at the desk.
 *   Tuesday 11:20        Carina D. (buyer, Madrid) writes on WhatsApp about the flat EST-204: a question and her budget.
 *   Tuesday 11:21        NuovaSolution answers from the listing's own data, asks one question, saves what she wants, updates her
 *                        record and alerts the team: an important enquiry (a property, an area and a budget named).
 *   Tuesday 11:23        Carina answers: to live all year; she would like to see it next week.
 *   Tuesday 11:24        Owners in Elviria (sellers, Elviria) write by email in German for a valuation: the reply is
 *                        held as a draft for a person (the AI notice is approved in Spanish only).
 *   Tuesday 11:31        Maria G. (tenant) sends the web form in Spanish, long-term rental in Fuengirola.
 *   Tuesday 11:37        Alejandro J. (buyer) calls about the price of EST-118.
 *   Wednesday 08:30      the morning assistant tells Rafael what comes first and why; it proposes Thursday 10:00 to Carina.
 *   Wednesday 17:30      A new listing EST-240 fits Carina; an allowed follow-up goes out by email.
 *   The week             The weekly overview counts what was handled; the details are in the login.
 *
 * Texts: WORKING by the implementer; the R19 changes are listed for Copy in WEBSITE_R19_RETURN_v1.md §6. Nothing shown
 * is a real person, a real listing or a real agency. The product states behind each chapter stand in
 * ACCEPTANCE_LIST_1010.md and, in a line, under every chapter.
 */
export type L = Record<Locale, string>;
export type ChannelKey = "whatsapp" | "email" | "webform" | "phone";
export type ChapterKey = "situation" | "reply" | "match" | "task" | "followup" | "result";

export const REFERENCE = "EST-204";
export const REFERENCE_2 = "EST-231";
export const REFERENCE_VIEWING = "EST-118";
export const REFERENCE_NEW = "EST-240";

/** The people of the story. */
export const people = {
  agent: { name: "Antonio D.", short: "Antonio" },
  colleague: { name: "Rafael D.", short: "Rafael" },
  buyer: { name: "Carina D.", short: "Carina", city: "Madrid" },
  sellers: { name: "Propietarios de Elviria", nameEn: "Owners in Elviria", short: "propietarios de Elviria" },
  tenant: { name: "Maria G.", short: "Maria" },
  caller: { name: "Alejandro J.", short: "Alejandro", phone: "+34 XXX XXX XXX" }, // closing order 27.10. §9: a demo contact carries no dialable number
};

/** The listings of the example portfolio. Photos: licensed stock (docs/website_redesign/MEDIA_SOURCES_1010.md), never a real listing. */
export interface Listing {
  ref: string;
  title: L;
  place: L;
  facts: L;
  price: string;
  photo: string;
  photoAlt: L;
  /** What the picture shows, said on the card (R19 §9: a room, the outside or the plan, never "the sea" four times). */
  photoKind: L;
}
export const listings: Record<"est204" | "est231" | "est118" | "est240", Listing> = {
  est204: {
    ref: REFERENCE,
    title: { es: "Piso de 2 dormitorios con terraza", en: "Two bedroom flat with terrace" },
    place: { es: "Estepona · zona puerto", en: "Estepona · marina area" },
    facts: { es: "2 dorm. · 2 baños · 78 m² · terraza 14 m² al sur · garaje", en: "2 bed · 2 bath · 78 m² · 14 m² south-facing terrace · garage" },
    price: "315.000 €",
    photo: "/media/world/listing-est204.webp",
    photoAlt: { es: "Salón abierto a una terraza", en: "Living room opening onto a terrace" },
    photoKind: { es: "Salón", en: "Living room" },
  },
  est231: {
    ref: REFERENCE_2,
    title: { es: "Ático de 2 dormitorios con vistas", en: "Two bedroom penthouse with views" },
    place: { es: "Estepona · Seghers", en: "Estepona · Seghers" },
    facts: { es: "2 dorm. · 2 baños · 71 m² · terraza 22 m²", en: "2 bed · 2 bath · 71 m² · 22 m² terrace" },
    price: "319.000 €",
    photo: "/media/world/listing-est231.webp",
    photoAlt: { es: "Edificio blanco con balcones y un ático arriba", en: "White building with balconies and a penthouse on top" },
    photoKind: { es: "Exterior", en: "Outside" },
  },
  est118: {
    ref: REFERENCE_VIEWING,
    title: { es: "Villa con piscina y vistas al mar", en: "Villa with pool and sea views" },
    place: { es: "Marbella · Elviria", en: "Marbella · Elviria" },
    facts: { es: "4 dorm. · 3 baños · 240 m² · parcela 900 m²", en: "4 bed · 3 bath · 240 m² · 900 m² plot" },
    price: "1.150.000 €",
    photo: "/media/world/listing-est118.webp",
    photoAlt: { es: "Villa blanca con piscina y terraza de piedra", en: "White villa with a pool and a stone terrace" },
    photoKind: { es: "Exterior", en: "Outside" },
  },
  est240: {
    ref: REFERENCE_NEW,
    title: { es: "Piso de 2 dormitorios, primera línea", en: "Two bedroom flat, seafront" },
    place: { es: "Estepona · paseo marítimo", en: "Estepona · seafront promenade" },
    facts: { es: "2 dorm. · 1 baño · 74 m² · terraza 12 m²", en: "2 bed · 1 bath · 74 m² · 12 m² terrace" },
    price: "318.000 €",
    photo: "/media/world/listing-est240.webp",
    photoAlt: { es: "Salón de un piso reformado con balcón", en: "Living room of a renovated flat with a balcony" },
    photoKind: { es: "Salón", en: "Living room" },
  },
};

/** The four channels, in the order they appear. */
export const channels: { key: ChannelKey; name: L }[] = [
  { key: "whatsapp", name: { es: "WhatsApp", en: "WhatsApp" } },
  { key: "email", name: { es: "Email", en: "Email" } },
  { key: "webform", name: { es: "Formulario web", en: "Web form" } },
  { key: "phone", name: { es: "Teléfono", en: "Phone" } },
];

/**
 * One enquiry per channel. `text` and `reply` are in the customer's language; `translation` gives the page's reader
 * the same in Spanish and English (shown by default, the original one tap away). `held` marks the case where NuovaSolution
 * prepares a draft and sends nothing: the notice is approved in Spanish only, so a German email waits for a person.
 */
export interface Enquiry {
  channel: ChannelKey;
  who: string;
  role: L;
  /** What the enquiry is about, in a few words: with the name the main line of the arrivals (closing order 26.10. §3). */
  concern: L;
  time: L;
  language: L;
  lang: "en" | "es" | "de";
  /** The customer's message, in their language. */
  text: string;
  /** The short form for the chapter that must not repeat the hero's dialogue. */
  textShort: L;
  /** NuovaSolution's reply (or the draft) in the customer's language; phone: what the assistant noted. */
  reply: string;
  translation: { text: L; reply: L };
  /** The reply is a draft held for a person, not a sent message. */
  held?: boolean;
  notice: string;
  noticeIsSample: boolean;
  recorded: { k: L; v: L }[];
  /** The result of this enquiry, in one line: what stands afterwards. */
  next: L;
}

export const enquiries: Enquiry[] = [
  {
    channel: "whatsapp",
    who: people.buyer.name,
    role: { es: "Compradora · escribe desde Madrid", en: "Buyer · writing from Madrid" },
    concern: { es: "Pregunta por el piso con terraza de Estepona · hasta 320.000 €", en: "Asks about the flat with a terrace in Estepona · up to €320,000" },
    time: { es: "martes 11:23", en: "Tuesday 11:23" },
    language: { es: "español", en: "Spanish" },
    lang: "es",
    // Carina's second message: she answers NuovaSolution's one question and says what she wants next.
    text: "Vivienda habitual. Nos gustaría verlo la semana que viene, si puede ser.",
    textShort: { es: "Carina contesta: vivienda habitual, y quiere ver el piso la semana que viene.", en: "Carina answers: a main home, and she would like to see the flat next week." },
    // Copy 1117 §1.2: one question back, what a person takes over; "Queda en tu ficha" goes
    reply: "Gracias, Carina. ¿Qué días y a qué hora te vienen mejor la semana que viene? Una persona del equipo te propone fecha para la visita.",
    translation: {
      text: { es: "Vivienda habitual. Nos gustaría verlo la semana que viene, si puede ser.", en: "A main home. We'd like to see it next week, if possible." },
      reply: { es: "Gracias, Carina. ¿Qué días y a qué hora te vienen mejor la semana que viene? Una persona del equipo te propone fecha para la visita.", en: "Thank you, Carina. Which days and times next week suit you best? Someone on the team will propose a date for the viewing." },
    },
    notice: "Soy un asistente de inteligencia artificial. Te ayudaré con tu consulta inmobiliaria. Si prefieres hablar con un agente humano, indícamelo en cualquier momento.",
    noticeIsSample: false,
    recorded: [
      { k: { es: "Busca", en: "Looking for" }, v: { es: "2 dormitorios con terraza, Estepona", en: "2 bedrooms with a terrace, Estepona" } },
      { k: { es: "Presupuesto", en: "Budget" }, v: { es: "hasta 320.000 €", en: "up to €320,000" } },
      { k: { es: "Uso", en: "Use" }, v: { es: "vivienda habitual", en: "main home" } },
      { k: { es: "Plazo", en: "Timing" }, v: { es: "quiere visitar la semana que viene", en: "wants to view next week" } },
    ],
    next: { es: "Resultado: la ficha está al día y la visita es una tarea con fecha para tu equipo.", en: "Result: the record is up to date and the viewing is a dated task for your team." },
  },
  {
    channel: "email",
    who: people.sellers.name,
    role: { es: "Quieren vender", en: "Want to sell" },
    concern: { es: "Piden una valoración de su villa en Elviria", en: "Ask for a valuation of their villa in Elviria" },
    time: { es: "martes 11:24", en: "Tuesday 11:24" },
    // Copy 88143c1 §2.2/§2.3 (the owner's week of 16.11.): the Kellers write in Spanish and get the automatic reply; `translation` keeps the same words for the surfaces that read it
    language: { es: "español", en: "Spanish" },
    lang: "es",
    text: "Buenos días, queremos vender nuestra villa en Elviria (Marbella) y pedimos una valoración. ¿Cuándo sería posible una visita?",
    textShort: { es: "Los propietarios quieren vender su villa en Elviria y piden una valoración.", en: "The owners want to sell their villa in Elviria and ask for a valuation." },
    // R19 §9: a personal address, not "Señores Keller". The reply is a draft: nothing goes out in German today.
    reply: "Hola, gracias por vuestro mensaje. Para la valoración de vuestra villa en Elviria, una persona de nuestra agencia os escribe y os propone una visita.",
    translation: {
      text: { es: "Buenos días, queremos vender nuestra villa en Elviria (Marbella) y pedimos una valoración. ¿Cuándo sería posible una visita?", en: "Good morning, we would like to sell our villa in Elviria (Marbella) and ask for a valuation. When would a visit be possible?" },
      reply: { es: "Hola, gracias por vuestro mensaje. Para la valoración de vuestra villa en Elviria, una persona de nuestra agencia os escribe y os propone una visita.", en: "Hello, thank you for your message. For the valuation of your villa in Elviria a colleague from our agency will write to you and propose a visit." },
    },
    held: false, // Copy 88143c1: answered automatically, in Spanish
    notice: "Ich bin ein KI-Assistent und helfe Ihnen bei Ihrer Immobilienanfrage. Wenn Sie lieber mit einer Person sprechen möchten, sagen Sie es mir jederzeit.",
    noticeIsSample: true,
    recorded: [
      { k: { es: "Piden", en: "Ask for" }, v: { es: "valoración de una villa", en: "a villa valuation" } },
      { k: { es: "Zona", en: "Area" }, v: { es: "Marbella · Elviria", en: "Marbella · Elviria" } },
      { k: { es: "Plazo", en: "Timing" }, v: { es: "visita de valoración esta semana", en: "valuation visit this week" } },
      { k: { es: "Escriben en", en: "Write in" }, v: { es: "español", en: "Spanish" } /* Copy 88143c1 §2.3 */ },
    ],
    next: { es: "Resultado: los propietarios tienen respuesta en español y ficha; proponer la fecha de la valoración es una tarea para tu equipo.", en: "Result: the owners have a reply in Spanish and a record; proposing a date for the valuation is a task for your team." } /* Copy 006bad9 §2.2 */,
  },
  {
    channel: "webform",
    who: people.tenant.name,
    role: { es: "Inquilina · alquiler de larga temporada", en: "Tenant · long-term rental" },
    concern: { es: "Busca un alquiler de larga temporada en Fuengirola", en: "Looking for a long-term rental in Fuengirola" },
    time: { es: "martes 11:31", en: "Tuesday 11:31" },
    language: { es: "español", en: "Spanish" },
    lang: "es",
    text: "Busco un piso de dos dormitorios en Fuengirola para alquiler de larga temporada, hasta 1.200 € al mes, a partir de enero. ¿Tenéis algo?",
    textShort: { es: "Maria busca un alquiler de larga temporada en Fuengirola desde enero.", en: "Maria is looking for a long-term rental in Fuengirola from January." },
    reply: "Hola Maria, gracias por escribirnos. Anoto dos dormitorios en Fuengirola, hasta 1.200 € al mes y desde enero. Una persona de la agencia te envía lo que tenemos en larga temporada. ¿Prefieres que te contestemos por email o por WhatsApp?",
    translation: {
      text: { es: "Busco un piso de dos dormitorios en Fuengirola para alquiler de larga temporada, hasta 1.200 € al mes, a partir de enero. ¿Tenéis algo?", en: "I'm looking for a two-bedroom flat in Fuengirola for a long-term rental, up to €1,200 a month, from January. Do you have anything?" },
      reply: { es: "Hola Maria, gracias por escribirnos. Anoto dos dormitorios en Fuengirola, hasta 1.200 € al mes y desde enero. Una persona de la agencia te envía lo que tenemos en larga temporada. ¿Prefieres que te contestemos por email o por WhatsApp?", en: "Hi Maria, thank you for writing. Noted: two bedrooms in Fuengirola, up to €1,200 a month, from January. A colleague from the agency will send you what we have for long-term rental. Would you rather hear back by email or on WhatsApp?" },
    },
    notice: "🤖 Soy un asistente de inteligencia artificial. Te ayudaré con tu consulta inmobiliaria. Si prefieres hablar con un agente humano, indícamelo en cualquier momento.",
    noticeIsSample: false,
    recorded: [
      { k: { es: "Busca", en: "Looking for" }, v: { es: "alquiler, 2 dormitorios, Fuengirola", en: "rental, 2 bedrooms, Fuengirola" } },
      { k: { es: "Presupuesto", en: "Budget" }, v: { es: "hasta 1.200 € al mes", en: "up to €1,200 a month" } },
      { k: { es: "Plazo", en: "Timing" }, v: { es: "a partir de enero", en: "from January" } },
      { k: { es: "Escribe en", en: "Writes in" }, v: { es: "español", en: "Spanish" } },
    ],
    next: { es: "Resultado: Maria tiene respuesta y ficha; enviar lo disponible es una tarea para tu equipo.", en: "Result: Maria has a reply and a record; sending what is available is a task for your team." },
  },
  {
    channel: "phone",
    who: people.caller.name,
    role: { es: "Comprador · llama por una villa", en: "Buyer · calling about a villa" },
    concern: { es: "Llama por el precio de la villa de Elviria", en: "Calls about the price of the villa in Elviria" },
    time: { es: "martes 11:37", en: "Tuesday 11:37" },
    language: { es: "español", en: "Spanish" },
    lang: "es",
    text: "Llamo por la villa de Elviria. Quería saber el precio y si hay margen. Me viene mejor que me llamen por la tarde.",
    textShort: { es: "Alejandro llama por la villa de Elviria y pide que le devuelvan la llamada por la tarde.", en: "Alejandro calls about the villa in Elviria and asks for a call back in the afternoon." },
    reply: "El asistente anota el motivo de la llamada, el inmueble y el horario que prefiere. No da precio ni negocia: una persona de la agencia le devuelve la llamada por la tarde.",
    translation: {
      text: { es: "Llamo por la villa de Elviria. Quería saber el precio y si hay margen. Me viene mejor que me llamen por la tarde.", en: "I'm calling about the villa in Elviria. I'd like to know the price and whether there is room to negotiate. The afternoon suits me better for a call back." },
      reply: { es: "El asistente anota el motivo de la llamada, el inmueble y el horario que prefiere. No da precio ni negocia: una persona de la agencia le devuelve la llamada por la tarde.", en: "The assistant notes the reason for the call, the property and the preferred time. It gives no price and does not negotiate: a colleague from the agency calls back in the afternoon." },
    },
    notice: "Al descolgar, el asistente dice que es un asistente de inteligencia artificial y que se puede pedir hablar con una persona.",
    noticeIsSample: false,
    recorded: [
      { k: { es: "Pregunta por", en: "Asks about" }, v: { es: "la villa de Elviria · precio y margen", en: "the villa in Elviria · price and room to negotiate" } },
      { k: { es: "Prefiere", en: "Prefers" }, v: { es: "llamada por la tarde", en: "a call in the afternoon" } },
      { k: { es: "Teléfono", en: "Phone" }, v: { es: people.caller.phone, en: people.caller.phone } },
      { k: { es: "Habla en", en: "Speaks" }, v: { es: "español", en: "Spanish" } },
    ],
    next: { es: "Resultado: la llamada deja una nota y una tarea de rellamada; la llamada la hace una persona.", en: "Result: the call leaves a note and a callback task; the call back is made by a person." },
  },
];


/** Words inside the stages, by chapter. */
export const storyWords = {
  common: {
    example: { es: "Ejemplo con datos e inmuebles inventados", en: "Example with invented data and listings" },
    photo: { es: "Foto de muestra", en: "Sample photo" },
    assistant: { es: "Asistente automático de la agencia", en: "The agency's automated assistant" }, // Copy 1107 D-8 (§3, §10.5: the customer writes to the agency)
    record: { es: "Ficha del cliente", en: "Customer record" },
    noticeTitle: { es: "El aviso que lleva la respuesta", en: "The notice the reply carries" },
    noticeSample: { es: "Traducción de muestra; el aviso aprobado es el español.", en: "Sample translation; the approved notice is the Spanish one." },
    showNotice: { es: "Ver el aviso de IA", en: "Show the AI notice" },
    hideNotice: { es: "Ocultar el aviso", en: "Hide the notice" },
    channelLabel: { es: "Canal", en: "Channel" },
    language: { es: "Idioma", en: "Language" },
    showOriginal: { es: "Ver el original en {lang}", en: "See the original in {lang}" },
    showTranslation: { es: "Ver la traducción", en: "See the translation" },
    translated: { es: "Traducido del {lang}", en: "Translated from {lang}" },
    original: { es: "Original en {lang}", en: "Original in {lang}" },
    replay: { es: "Reproducir otra vez", en: "Play again" },
    stateLabel: { es: "Estado", en: "State" },
    demoHint: { es: "Prueba la demo", en: "Try the demo" }, // closing order 27.10. §5
    inbound: { es: "Qué llega", en: "What comes in" },
    did: { es: "Qué hace NuovaSolution", en: "What NuovaSolution does" },
    result: { es: "Resultado", en: "Result" },
  },
  situation: {
    now: { es: "Martes · 11:20", en: "Tuesday · 11:20" },
    viewing: { es: "Visita en curso", en: "Viewing in progress" },
    viewingWho: { es: "Antonio · 11:00 a 12:00", en: "Antonio · 11:00 to 12:00" },
    desk: { es: "Nadie en la oficina", en: "Nobody at the desk" },
    arriving: { es: "Mientras tanto, llega", en: "Meanwhile, arriving" },
    arrivedMark: { es: "Llega", en: "Arrives" },
    answered: { es: "Respondida", en: "Replied" },
    drafted: { es: "Sin respuesta automática", en: "No automatic reply" }, // COPY_RV4_1027 Z-1b
    noted: { es: "Llamada atendida", en: "Call answered" },
    after: { es: "Cuando Antonio termina la visita, las cuatro consultas están registradas: tres con respuesta escrita y una llamada atendida con nota.", en: "When Antonio finishes the viewing, all four enquiries are recorded: three with a written reply and one call answered with a note." }, // HANDOVER_1021 A-6; COPY_SYNC_1026 Y-3 ("están registradas": the held German enquiry is an intake with a reason, not a record with a reply; no task before Release U); closing order 26.10. §3 (the count matches the states)
  },
  reply: {
    pick: { es: "Elige el canal", en: "Pick the channel" },
    incoming: { es: "Lo que escribe el cliente", en: "What the customer writes" },
    incomingPhone: { es: "Lo que dice al llamar", en: "What they say on the call" },
    replied: { es: "Lo que responde NuovaSolution", en: "What NuovaSolution replies" },
    repliedPhone: { es: "Lo que hace el asistente", en: "What the assistant does" },
    noted: { es: "Ficha actualizada", en: "Record updated" },
    notedAt: { es: "martes 11:23", en: "Tuesday 11:23" },
    formTitle: { es: "Formulario de tu web", en: "Your website's form" },
    formReply: { es: "Respuesta por email", en: "Reply by email" },
    emailSubject: { es: "Asunto", en: "Subject" },
    emailSubjectKeller: "Re: Valoración de nuestra villa en Elviria", // Copy 88143c1 §2.2
    emailSubjectKellerTranslated: { es: "Re: Valoración de nuestra villa en Elviria", en: "Re: Valuation of our villa in Elviria" },
    /** The held reply (R19 §2, §7): a draft is a draft, never shown as sent. */
    heldTitle: { es: "Sin respuesta automática", en: "No automatic reply" },
    heldLine: { es: "El email llegó en alemán y hoy solo respondemos en español: NuovaSolution no envía nada. La consulta queda registrada en la ficha y la contesta una persona de tu equipo.", en: "The e-mail arrived in German and today we only answer in Spanish: NuovaSolution sends nothing. The enquiry is recorded and a person on your team answers it." }, // HANDOVER_1021 §E
    earlier: { es: "Antes, a las 11:20: la pregunta de Carina y la primera respuesta (la del primer bloque de la página).", en: "Earlier, at 11:20: Carina's question and the first reply (the one in the first block of the page)." }, // COPY_RV4_1027 Z-2
    callIncoming: { es: "Llamada entrante", en: "Incoming call" },
    callAnswered: { es: "Atendida por el asistente · solo en español", en: "Answered by the assistant · Spanish only" },
    phoneCaveat: { es: "El asistente telefónico habla solo español. Una llamada atendida deja una nota y una tarea; no confirma citas ni da precios.", en: "The phone assistant speaks Spanish only. An answered call leaves a note and a task; it confirms no appointments and gives no prices." },
    languages: { es: "La web está en español o inglés. Cada ejemplo se muestra traducido; el original está a un toque.", en: "The website is in Spanish or English. Each example is shown translated; the original is one tap away." },
  },
  match: {
    wants: { es: "Lo que busca Carina", en: "What Carina wants" },
    criteria: { es: ["Estepona", "2 dormitorios", "Terraza", "Hasta 320.000 €", "Vivienda habitual"], en: ["Estepona", "2 bedrooms", "Terrace", "Up to €320,000", "Main home"] },
    fits: { es: "Dos inmuebles de tu cartera encajan", en: "Two listings from your portfolio fit" },
    yours: { es: "Tu cartera", en: "Your portfolio" },
    rights: { es: "Se muestra solo lo que tu fuente marca como publicable y actual. Sin disponibilidad confirmada no se afirma disponibilidad.", en: "Only what your source marks as publishable and current is shown. Without confirmed availability, no availability is claimed." },
    sent: { es: "Propuesta enviada a Carina por WhatsApp · martes 11:25", en: "Proposal sent to Carina on WhatsApp · Tuesday 11:25" },
    proposal: "Carina, tenemos dos pisos que encajan con lo que buscas: el de la terraza al sur, por 315.000 €, y un ático con terraza de 22 m² en Seghers, por 319.000 €. Te paso las dos fichas.",
    proposalTranslated: { es: "Carina, tenemos dos pisos que encajan con lo que buscas: el de la terraza al sur, por 315.000 €, y un ático con terraza de 22 m² en Seghers, por 319.000 €. Te paso las dos fichas.", en: "Carina, we have two flats that fit what you are looking for: the one with the south-facing terrace at €315,000, and a penthouse with a 22 m² terrace in Seghers at €319,000. Here are both listings." },
    details: { es: "Ver ficha", en: "See details" },
  },
  task: {
    /** The alert (Gate §18: the hot-lead mail to the right person is proven end to end in production). */
    alert: {
      label: { es: "Aviso de consulta importante · por email · martes 11:21", en: "Important-enquiry alert · by e-mail · Tuesday 11:21" },
      to: { es: "Para Rafael D.", en: "To Rafael D." },
      subject: { es: "Consulta importante: Carina D. · piso de Estepona", en: "Important enquiry: Carina D. · flat in Estepona" },
      why: { es: "Motivo: nombró inmueble, zona y presupuesto (hasta 320.000 €).", en: "Reason: she named a property, an area and a budget (up to €320,000)." },
      open: { es: "Abrir la ficha", en: "Open the record" },
    },
    greeting: { es: "Buenos días, Rafael.", en: "Good morning, Rafael." },
    greetingLine: { es: "Desde ayer han llegado cuatro consultas. Esta es la que más importa hoy, y por qué.", en: "Four enquiries came in since yesterday. This is the one that matters most today, and why." },
    morning: { es: "Miércoles · 08:30 · el asistente de la mañana para Rafael", en: "Wednesday · 08:30 · the morning assistant for Rafael" },
    important: { es: "Consulta importante · aviso enviado", en: "Important enquiry · alert sent" },
    importantWhy: { es: "inmueble, zona y presupuesto concretos", en: "a property, an area and a budget named" },
    why: { es: "Por qué", en: "Why" },
    nextStep: { es: "Siguiente paso", en: "Next step" },
    items: {
      es: [
        { who: "Carina D.", what: "Quiere ver el piso de Estepona la semana que viene · vivienda habitual", why: "Nombró inmueble, zona y presupuesto", next: "Proponerle día y hora por WhatsApp" },
        { who: "Propietarios de Elviria", what: "Valoración de una villa en Elviria · respondida por email", why: "Propietarios que quieren vender; piden cita esta semana", next: "Proponer una fecha para la visita" },
        { who: "Alejandro J.", what: "Rellamada por la villa de Elviria · precio y margen", why: "Pidió que le llamen por la tarde (+34 XXX XXX XXX)", next: "Llamar a partir de las 16:00" },
        { who: "Maria G.", what: "Alquiler de larga temporada en Fuengirola", why: "Sin fecha; a partir de enero", next: "Enviar lo disponible en alquiler" },
      ],
      en: [
        { who: "Carina D.", what: "Wants to see the flat in Estepona next week · main home", why: "She named a property, an area and a budget", next: "Propose a day and time on WhatsApp" },
        { who: "Owners in Elviria", what: "Valuation of a villa in Elviria · answered by e-mail", why: "Owners who want to sell; they ask for an appointment this week", next: "Propose a date for the viewing" },
        { who: "Alejandro J.", what: "Callback about the villa in Elviria · price and room to negotiate", why: "He asked to be called in the afternoon (+34 XXX XXX XXX)", next: "Call from 16:00" },
        { who: "Maria G.", what: "Long-term rental in Fuengirola", why: "No date; from January", next: "Send what is available to rent" },
      ],
    },
    listTitle: { es: "Las tareas de tu equipo", en: "Your team's tasks" }, // COPY_SYNC_1024 X-8
    listSubtitle: { es: "Esta semana", en: "This week" },
    take: { es: "Tomar", en: "Take" },
    taken: { es: "Tomada por Rafael", en: "Taken by Rafael" },
    confirm: { es: "Proponer la hora a Carina", en: "Propose the time to Carina" },
    confirmed: { es: "Hora propuesta a Carina · miércoles 08:58", en: "Time proposed to Carina · Wednesday 08:58" },
    complete: { es: "Marcar como hecha", en: "Mark as done" },
    done: { es: "Hecha · miércoles 09:02 · Rafael", en: "Done · Wednesday 09:02 · Rafael" },
    doneLine: { es: "Carina acepta: jueves a las 10:00. Queda en la ficha y en la lista de Rafael.", en: "Carina accepts: Thursday at 10:00. It is on the record and on Rafael's list." },
    open: { es: "Abierta · nadie la ha tomado", en: "Open · nobody has taken it" },
    again: { es: "Volver a empezar", en: "Start again" },
    othersSee: { es: "Al tomarla, sigue en tu lista con su historial y desaparece de la lista de tus compañeros.", en: "Once you take it, it stays in your list with its history and leaves your colleagues' lists." }, // COPY_SYNC_1026 Y-1 (Daily's sentence, API's Q-4 answer; X-10 withdrawn)
    /**
     * The appointment, step by step (closing order 26.10. §7: a request, a proposal, a person's confirmation and a booking are four
     * different things). The first three are what the story shows; the fourth is the calendar (its proof: KALENDER decision, Audit).
     */
    agenda: {
      title: { es: "La cita, paso a paso", en: "The appointment, step by step" },
      steps: {
        es: [
          { k: "Petición", v: "Carina quiere verlo la semana que viene (martes 11:23)" },
          { k: "Propuesta", v: "Rafael propone el jueves a las 10:00 (miércoles 08:58)" },
          { k: "Confirmación", v: "Carina acepta; Rafael la marca como hecha (09:02)" },
          { k: "En la agenda", v: "la cita en el calendario de Rafael" }, // the owner's brief 20.11.: the finished product (the calendar's proof is Audit's open launch point)
        ],
        en: [
          { k: "Request", v: "Carina wants to see it next week (Tuesday 11:23)" },
          { k: "Proposal", v: "Rafael proposes Thursday at 10:00 (Wednesday 08:58)" },
          { k: "Confirmation", v: "Carina accepts; Rafael marks it done (09:02)" },
          { k: "In the diary", v: "the appointment in Rafael's calendar" },
        ],
      },
    },
    chatConfirm: "Hola, Carina, soy Rafael, de la agencia. ¿Te viene bien el jueves a las 10:00 para ver el piso de Estepona? Te paso la dirección y mi número.",
    chatConfirmTranslated: { es: "Hola, Carina, soy Rafael, de la agencia. ¿Te viene bien el jueves a las 10:00 para ver el piso de Estepona? Te paso la dirección y mi número.", en: "Hi Carina, it's Rafael from the agency. Does Thursday at 10:00 work for you to see the flat in Estepona? I'll send you the address and my number." },
  },
  followup: {
    trigger: { es: "Miércoles · 17:30 · entra en tu cartera", en: "Wednesday · 17:30 · enters your portfolio" },
    triggerLine: { es: "Un piso nuevo de dos dormitorios en primera línea de Estepona encaja con lo que busca Carina.", en: "A new two-bedroom flat on the seafront in Estepona fits what Carina is looking for." },
    limit: { es: "Sale solo si Carina aceptó recibir propuestas y tú activaste los seguimientos; nunca repetido.", en: "It goes out only if Carina agreed to receive proposals and you switched follow-ups on; never repeated." },
    detailsTitle: { es: "Ver las condiciones", en: "See the conditions" },
    matches: { es: "Encaja con lo que busca Carina", en: "Fits what Carina is looking for" },
    conditions: { es: "Condiciones para enviarlo", en: "Conditions for sending it" },
    conditionList: {
      es: ["Carina aceptó recibir propuestas por WhatsApp (martes 11:25)", "Tienes los seguimientos activados", "El inmueble está marcado como publicable y actual"],
      en: ["Carina agreed to receive proposals on WhatsApp (Tuesday 11:25)", "You have follow-ups switched on", "The listing is marked publishable and current"],
    },
    email: { es: "El WhatsApp que recibe Carina", en: "The WhatsApp message Carina receives" },
    from: { es: "De: tu agencia · miércoles 17:32", en: "From: your agency · Wednesday 17:32" },
    subject: "Un piso nuevo en Estepona que encaja con lo que buscas",
    subjectTranslated: { es: "Un piso nuevo en Estepona que encaja con lo que buscas", en: "A new flat in Estepona that fits what you're looking for" },
    body: "Hola Carina, antes del jueves: acaba de entrar un piso de dos dormitorios en primera línea en Estepona, dentro de tu presupuesto. ¿Quieres verlo el jueves también?",
    bodyTranslated: { es: "Hola Carina, antes del jueves: acaba de entrar un piso de dos dormitorios en primera línea en Estepona, dentro de tu presupuesto. ¿Quieres verlo el jueves también?", en: "Hi Carina, before Thursday: a two-bedroom flat on the seafront in Estepona has just come in, within your budget. Would you like to see it on Thursday as well?" }, // closing order 27.10. §5: short; the listings stand as cards under the message
    cta: { es: "Responder: sí, el jueves también", en: "Reply: yes, on Thursday too" },
    ctaDemo: { es: "Demo: pulsa para ver qué pasa con la respuesta de Carina", en: "Demo: press to see what happens with Carina's reply" },
    replyText: { es: "Sí, el jueves también.", en: "Yes, on Thursday too." },
    requested: { es: "Petición recibida en tu agencia · nadie ha confirmado todavía", en: "Request received by your agency · nobody has confirmed yet" },
    requestedLine: { es: "Una petición no es una cita. Rafael la ve en su lista y confirma la hora con Carina.", en: "A request is not an appointment. Rafael sees it on his list and confirms the time with Carina." },
    footer: { es: "Un seguimiento por inmueble nuevo, nunca repetido, dentro del horario de contacto de tu agencia y siempre con la opción de dejar de recibirlos.", en: "One follow-up per new listing, never repeated, within your agency's contact hours and always with the option to stop receiving them." },
  },
  result: {
    weekly: { es: "Resumen semanal · tu agencia", en: "Weekly summary · your agency" },
    period: { es: "Semana del lunes al domingo", en: "Monday to Sunday" },
    basis: { es: "Base: consultas registradas en NuovaSolution en los canales conectados", en: "Basis: enquiries recorded in NuovaSolution on the connected channels" },
    demo: { es: "Cifras de ejemplo · no son datos de ninguna agencia", en: "Example figures · not any agency's data" },
    handled: { title: { es: "Lo que atendió NuovaSolution", en: "What NuovaSolution handled" }, value: "25", line: { es: "consultas respondidas y registradas · WhatsApp 14 · email 11 · la entrega al cliente no se mide", en: "enquiries answered and recorded · WhatsApp 14 · e-mail 11 · delivery to the customer is not measured" } /* COPY_1019 R-10 */ },
    chances: { title: { es: "Oportunidades que han surgido", en: "Opportunities that came up" }, value: "6", line: { es: "visitas pedidas, 4 acordadas por el equipo (la de Carina entre ellas) · 2 valoraciones pedidas", en: "viewings asked for, 4 agreed by the team (Carina's among them) · 2 valuations asked for" } /* HANDOVER_1021 A-13 */ },
    next: { title: { es: "Lo que toca hacer", en: "What to do next" }, value: "2", line: { es: "cosas para tu equipo: proponer fecha a los propietarios de Elviria y la respuesta de Maria", en: "things for your team: a date for the owners in Elviria and Maria's reply" } /* Copy 88143c1 §2.2 */ },
    openTitle: { es: "Sigue abierto", en: "Still open" },
    open: {
      es: ["Valoración en Elviria · falta proponer la visita", "Maria G. · esperando su respuesta"],
      en: ["Valuation in Elviria · the visit still to propose", "Maria G. · waiting for her reply"],
    },
    emailTitle: { es: "El email del lunes", en: "Monday's email" },
    emailLine: { es: "Lo esencial en tres cifras y un botón.", en: "The essentials in three figures and one button." }, // the owner's brief 20.11.: the finished product; `weeklyEmail`'s proof is Audit's open launch point
    button: { es: "Ver el informe de ejemplo completo", en: "See the full example report" }, // closing order 27.10. §7: a public example, never a login
    inLogin: { es: "Sin acceso: cifras, gráfico, lo abierto y los pasos siguientes de la semana de ejemplo.", en: "No login: the figures, the chart, what is open and the next steps of the example week." }, // 13.12. (the owner via Audit, answer 6): the sentence about the real report in the login is out, the sentence before stays
  },
  /** Social (R19 §8): listing → post with picture and text → approval → published → a prospect's question → the allowed reply, the next step. */
  social: {
    eyebrow: { es: "Captar desde lo que ya publicas", en: "Attract from what you already publish" },
    title: { es: "Una publicación de tu inmueble, aprobada por ti, y cada comentario en su ficha.", en: "A post of your listing, approved by you, and every comment in a record." },
    // Closing order 26.10. §6: a comment lands on the commenter's record (the one they already have, or a new one); repeated comments are
    // not shown as ever new leads. WORKING, for Copy.
    line: { es: "NuovaSolution prepara el texto con la foto y los datos del inmueble, tú lo apruebas, se publica en tu cuenta. Un comentario público con una pregunta queda en la ficha de quien lo escribe, con el inmueble; la respuesta la escribe una persona de tu equipo.", en: "NuovaSolution prepares the text with the listing's photo and data, you approve it, it is published on your account. A public comment with a question lands on the commenter's record, with the listing; a person on your team writes the reply." },
    inbound: { es: "Un inmueble de tu cartera con sus fotos y datos.", en: "A listing from your portfolio with its photos and data." },
    did: { es: "Prepara la publicación, espera tu aprobación, la publica y lleva cada pregunta pública a la ficha de quien la hace.", en: "Prepares the post, waits for your approval, publishes it and takes each public question to the record of the person asking." },
    result: { es: "Un contacto con el inmueble y su pregunta en la ficha. No es una consulta atendida: es una consulta nueva para una persona.", en: "A contact with the listing and the question on a record. Not an enquiry handled: a new enquiry for a person." },
    state: { es: "Se publica en tu cuenta cuando tú lo apruebas.", en: "It is published on your account when you approve it." }, // the owner's brief 20.11.: the finished product (Meta's approval is Audit's open launch point) — WORKING for Copy
    post: {
      account: "@tu_agencia",
      caption: { es: "Dos dormitorios, terraza al sur y garaje en la zona del puerto de Estepona. 78 m², a dos calles del paseo. ¿Quieres verlo? Escríbenos.", en: "Two bedrooms, a south-facing terrace and a garage in Estepona's marina area. 78 m², two streets from the promenade. Want to see it? Write to us." },
      exampleCaption: { es: "Ejemplo: así funcionará cuando la plataforma lo apruebe.", en: "Example: how it will work once the platform approves it." }, // COPY_SYNC_1024 X-13
      draftLabel: { es: "Borrador preparado por NuovaSolution · miércoles 11:40", en: "Draft prepared by NuovaSolution · Wednesday 11:40" },
      approved: { es: "Aprobada por ti · miércoles 12:10", en: "Approved by you · Wednesday 12:10" },
      published: { es: "Publicada en tu cuenta · jueves 09:00", en: "Published on your account · Thursday 09:00" },
      nextTitle: { es: "Siguiente paso", en: "Next step" },
      // 12.12. names mapping C (Copy BEISPIELNAMEN §3): the commenter is Alejandro J.
      next: { es: "Alejandro queda en su ficha, con el inmueble y su pregunta; si vuelve a comentar, se añade a la misma ficha. Una persona del equipo le escribe por privado; nada se responde en público sin una persona.", en: "Alejandro is on a record, with the listing and his question; if he comments again, it goes on the same record. A person from the team writes to him privately; nothing is answered in public without a person." },
    },
    example: { es: "Ejemplo · prototipo", en: "Example · prototype" }, // R24 picture 04 (4): the published post is an example of a prototype
    photoSource: { es: "Foto de muestra con licencia (Pexels 12715501), no es un inmueble real.", en: "Licensed sample photo (Pexels 12715501), not a real listing." },
    commentLabel: { es: "Comentario público", en: "Public comment" },
    comment: "¿Sigue disponible? Me interesa.",
    commenter: "Alejandro J.",
    replyLabel: { es: "Respuesta pública · la escribe una persona de tu equipo", en: "Public reply · written by a person on your team" },
    reply: "Gracias por tu interés, Alejandro. Te escribimos por privado.",
    noAvailability: { es: "NuovaSolution no responde en público por sí sola; deja el comentario como contacto nuevo en su ficha. La respuesta no afirma disponibilidad.", en: "NuovaSolution does not reply in public on its own; it leaves the comment as a new contact on a record. The reply claims no availability." },
    noAds: { es: "No se crea ninguna campaña ni se gasta nada: solo lo que ya publicas. Los comentarios y las cifras son de ejemplo.", en: "No campaign is created and nothing is spent: only what you already publish. The comments and the figures are examples." },
  },
};

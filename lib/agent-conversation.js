import { estimatePrice, formatRange } from "./pricing.js";
import { HOME_SIZES, labelFor, SERVICES, URGENCIES } from "./site.js";

export const MAX_MESSAGES = 40;
export const MAX_USER_CHARS = 1000;
export const MAX_MODEL_CHARS = 4000;

/**
 * Checks the untrusted chat history and keeps only the role and text of each turn.
 * Returns null if anything is off, or if the last turn isn't from the user.
 */
export function parseMessages(input) {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_MESSAGES) return null;

  const messages = [];
  for (const item of input) {
    if (!["user", "model"].includes(item?.role) || typeof item.text !== "string") return null;
    const maxChars = item.role === "user" ? MAX_USER_CHARS : MAX_MODEL_CHARS;
    const text = item.text.trim();
    if (!text || text.length > maxChars) return null;
    messages.push({ role: item.role, text });
  }

  return messages.at(-1).role === "user" ? messages : null;
}

export const SAFETY_MESSAGES = {
  en: "Please leave your home immediately. Don't use light switches, appliances or your phone inside. Once you're outside and at a safe distance, call 911 or your gas utility. Don't go back in until they tell you it's safe.",
  es: "Salga de su casa de inmediato. No use interruptores, electrodomésticos ni el teléfono adentro. Cuando esté afuera y a una distancia segura, llame al 911 o a su compañía de gas. No vuelva a entrar hasta que le digan que es seguro.",
};

// Text is lowercased and stripped of accents before these run.
const DANGER_PATTERNS = {
  es: [
    /\b(huel\w*|olor\w*|oliendo)\b.{0,25}\bgas\b/,
    /\bgas\b.{0,15}\b(huel\w*|olor\w*)\b/,
    /\bfuga de gas\b(?! refrigerante)/,
    /\bhuevos? podridos?\b/,
    /\b(alarma|detector)\b.{0,15}\bde (monoxido|co)\b/,
    /\bmonoxido\b.{0,30}\b(alarma|detector)\b/,
  ],
  en: [
    /\bsmell\w*\b.{0,25}\bgas\b/,
    /\bgas\b.{0,15}\b(smell\w*|odor)\b/,
    /(?<!refrigerant )\bgas leak/,
    /\brotten eggs?\b/,
    /\b(carbon monoxide|co)\b.{0,15}\b(alarm|detector)/,
    /\b(alarm|detector)\b.{0,30}\b(carbon monoxide|co)\b/,
  ],
};

// Clear denials, such as "I don't smell gas", are removed before looking for danger.
const DENIALS =
  /\b(don't|do not|didn't) smell (any )?gas\b(?! any ?more)|\bno gas (smell|odor)\b|(?<!\bya )\bno (huele|huelo|hay olor) a gas\b/g;

/** Returns "en" or "es" when a message mentions a gas smell or CO alarm, otherwise null. */
export function detectDanger(text) {
  const plain = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/’/g, "'")
    .replace(DENIALS, "");
  const matches = (language) => DANGER_PATTERNS[language].some((pattern) => pattern.test(plain));
  return ["es", "en"].find(matches) ?? null;
}

export function isSafetyMessage(text) {
  return Object.values(SAFETY_MESSAGES).includes(text);
}

// Asked by the server when the model's submit_lead arguments fail validation.
// The order is the order in which problems are raised, one at a time.
const FIELD_QUESTIONS = {
  serviceType: {
    en: "Which service do you need: AC repair, heating repair, a system replacement, a tune-up, duct work or indoor air quality?",
    es: "¿Qué servicio necesita: reparación de aire acondicionado, reparación de calefacción, reemplazo del sistema, mantenimiento, ductos o calidad del aire?",
  },
  urgency: {
    en: "How soon do you need help: is it an emergency, this week, or are you flexible?",
    es: "¿Qué tan pronto necesita ayuda: es una emergencia, esta semana o tiene flexibilidad?",
  },
  homeSize: {
    en: "About how many square feet is your home? It's fine if you're not sure.",
    es: "¿Cuántos pies cuadrados tiene su casa, más o menos? No pasa nada si no está seguro.",
  },
  zipCode: {
    en: "I need a valid 5-digit US ZIP code. What's yours?",
    es: "Necesito un código postal válido de 5 dígitos de Estados Unidos. ¿Cuál es el suyo?",
  },
  name: {
    en: "What name should I put on the request?",
    es: "¿Qué nombre pongo en la solicitud?",
  },
  email: {
    en: "I need a valid email address or phone number. What's the best way to reach you?",
    es: "Necesito un correo electrónico o un teléfono válido. ¿Cuál es la mejor forma de contactarle?",
  },
  phone: {
    en: "That phone number doesn't look right. Could you send a 10-digit US number?",
    es: "Ese número de teléfono no parece correcto. ¿Me da un número de Estados Unidos de 10 dígitos?",
  },
  message: {
    en: "Could you describe the problem in a sentence or two?",
    es: "¿Puede describir el problema en una o dos frases?",
  },
};

export function questionForErrors(errors, language) {
  const field = Object.keys(FIELD_QUESTIONS).find((name) => errors[name]);
  return FIELD_QUESTIONS[field][language];
}

const SPANISH_LABELS = {
  ac_repair: "reparación de aire acondicionado",
  heating_repair: "reparación de calefacción",
  system_replacement: "reemplazo del sistema",
  maintenance: "mantenimiento de temporada",
  duct_service: "sellado y reparación de ductos",
  air_quality: "calidad del aire interior",
  small: "menos de 1,500 pies cuadrados",
  medium: "de 1,500 a 2,500 pies cuadrados",
  large: "de 2,500 a 3,500 pies cuadrados",
  xlarge: "más de 3,500 pies cuadrados",
  flexible: "fecha flexible",
  soon: "esta semana",
  emergency: "emergencia",
};

const DELIVERY_FAILED = {
  en: "I couldn't deliver your request. Your details are still in this chat. Reply \"try again\" or use the quote form.",
  es: "No pude entregar su solicitud. Sus datos siguen en este chat. Escriba «intentar de nuevo» o use el formulario de cotización.",
};

/** Summary of the details for the user to confirm before anything is submitted. */
export function recapLead(lead) {
  const spanish = lead.preferredLanguage === "es";
  const label = (options, id) => (spanish ? SPANISH_LABELS[id] : labelFor(options, id));
  const range = estimatePrice(lead);

  const rows = [
    [spanish ? "Nombre" : "Name", lead.name],
    [spanish ? "Contacto" : "Contact", [lead.email, lead.phone].filter(Boolean).join(", ")],
    [spanish ? "Código postal" : "ZIP code", lead.zipCode],
    [spanish ? "Servicio" : "Service", label(SERVICES, lead.serviceType)],
    [spanish ? "Urgencia" : "Timing", label(URGENCIES, lead.urgency)],
    lead.homeSize && [spanish ? "Tamaño de la casa" : "Home size", label(HOME_SIZES, lead.homeSize)],
    range && [
      spanish ? "Estimado sin compromiso" : "Non-binding estimate",
      formatRange(range, spanish ? "a" : "to"),
    ],
  ];
  return [
    spanish ? "Estos son los datos que tengo:" : "Here's what I have:",
    ...rows.filter(Boolean).map(([title, value]) => `${title}: ${value}`),
    spanish ? "¿Es correcto? ¿Envío la solicitud?" : "Is this correct, and should I send it?",
  ].join("\n");
}

/**
 * True when the assistant's last turn showed the user these details, so their reply can count as a
 * confirmation. A retry after a failed delivery counts too, because the details were confirmed.
 */
export function wasRecapped(messages, lead) {
  const previous = messages.at(-2);
  if (previous?.role !== "model") return false;
  if (Object.values(DELIVERY_FAILED).includes(previous.text)) return true;

  const text = previous.text.toLowerCase();
  const digits = (value) => value.replace(/\D/g, "");
  return (
    text.includes(lead.name.toLowerCase()) &&
    text.includes(lead.zipCode) &&
    (!lead.email || text.includes(lead.email)) &&
    (!lead.phone || digits(text).includes(digits(lead.phone)))
  );
}

const SPANISH_WORDS =
  /\b(el|la|los|las|mi|su|un|una|de|del|que|en|con|para|por|muy|esta|hace|casa|aire|acondicionado|calefaccion|enfria|calienta|funciona|necesita|cliente)\b/g;

/** Rough check that a summary is in Spanish. Three hits, so a name like "de la Cruz" won't match. */
export function looksSpanish(text) {
  const plain = text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  return (plain.match(SPANISH_WORDS) ?? []).length >= 3;
}

/** Server-written reply after a submit_lead call, so the model can't misreport the outcome. */
export function deliveryReply(lead, delivery) {
  const spanish = lead.preferredLanguage === "es";

  if (!delivery.ok) return DELIVERY_FAILED[lead.preferredLanguage];

  const live = delivery.mode === "live";
  const range = lead.estimatedRange;
  const sentences = spanish
    ? [
        `Gracias, ${lead.name}.`,
        live
          ? "Su solicitud fue entregada."
          : "Su solicitud pasó la validación, pero esta demostración no tiene un webhook conectado, así que no se envió.",
        range && `Estimado sin compromiso: de ${formatRange(range, "a")}.`,
        "Todavía no hay ninguna visita programada.",
      ]
    : [
        `Thanks, ${lead.name}.`,
        live
          ? "Your request was delivered."
          : "Your request passed validation, but this demo has no webhook connected, so it wasn't sent.",
        range && `Non-binding estimate: ${formatRange(range)}.`,
        "No visit has been booked yet.",
      ];
  return sentences.filter(Boolean).join(" ");
}

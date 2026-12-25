import { HOME_SIZES, SERVICES, URGENCIES } from "./site.js";

export const LIMITS = { name: 80, email: 120, phone: 30, zipCode: 10, message: 1000 };
export const LANGUAGES = ["en", "es"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;

const isOption = (options, value) => options.some((option) => option.id === value);

// Numbers are accepted because an AI model may send a ZIP code or phone number as one.
function toText(value) {
  return typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
}

// Returns a US number as (512) 555-0142, or null if it isn't valid.
function normalizePhone(value) {
  if (!/^[\d\s().+-]+$/.test(value)) return null;
  const digits = value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  const match = digits.match(/^([2-9]\d{2})([2-9]\d{2})(\d{4})$/);
  return match ? `(${match[1]}) ${match[2]}-${match[3]}` : null;
}

/**
 * Normalizes and validates untrusted lead input from the form, the API or the AI agent.
 * Only known fields are returned, so a client-sent price, id or source is dropped.
 * Returns { ok, lead, errors }, where errors maps a field name to a message.
 */
export function validateLead(input) {
  const source = input !== null && typeof input === "object" ? input : {};
  const errors = {};

  const name = toText(source.name).replace(/\s+/g, " ");
  const email = toText(source.email).toLowerCase();
  const phoneInput = toText(source.phone);
  const zipCode = toText(source.zipCode);
  const serviceType = toText(source.serviceType);
  const urgency = toText(source.urgency);
  const homeSize = toText(source.homeSize);
  const message = toText(source.message);
  const preferredLanguage = toText(source.preferredLanguage) || "en";

  if (name.length < 2) errors.name = "Enter your name.";
  else if (name.length > LIMITS.name) errors.name = `Keep your name under ${LIMITS.name} characters.`;

  if (!ZIP_PATTERN.test(zipCode)) errors.zipCode = "Enter a 5-digit US ZIP code.";
  if (!isOption(SERVICES, serviceType)) errors.serviceType = "Choose a service.";
  if (!isOption(URGENCIES, urgency)) errors.urgency = "Choose how soon you need help.";
  if (homeSize && !isOption(HOME_SIZES, homeSize)) {
    errors.homeSize = "Choose a home size from the list.";
  }

  if (!email && !phoneInput) {
    errors.email = "Enter an email address or a phone number.";
  }
  if (email && (email.length > LIMITS.email || !EMAIL_PATTERN.test(email))) {
    errors.email = "Enter a valid email address, like name@example.com.";
  }
  const phone = phoneInput ? normalizePhone(phoneInput) : null;
  if (phoneInput && !phone) errors.phone = "Enter a 10-digit US phone number.";

  if (message.length > LIMITS.message) {
    errors.message = `Keep your message under ${LIMITS.message} characters.`;
  }

  if (!LANGUAGES.includes(preferredLanguage)) {
    errors.preferredLanguage = "Choose English (en) or Spanish (es).";
  }

  if (Object.keys(errors).length > 0) return { ok: false, lead: null, errors };

  return {
    ok: true,
    lead: {
      name,
      email: email || null,
      phone,
      zipCode,
      serviceType,
      urgency,
      homeSize: homeSize || null,
      message: message || null,
      preferredLanguage,
    },
    errors,
  };
}

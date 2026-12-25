import assert from "node:assert/strict";
import { test } from "node:test";
import {
  deliveryReply,
  detectDanger,
  looksSpanish,
  MAX_MESSAGES,
  MAX_USER_CHARS,
  parseMessages,
  questionForErrors,
  recapLead,
  wasRecapped,
} from "../lib/agent-conversation.js";
import { validateLead } from "../lib/lead-validation.js";

const user = (text) => ({ role: "user", text });

test("detects gas smells and CO alarms in English and Spanish", () => {
  const english = [
    "I smell gas in the kitchen",
    "It smells a little like gas",
    "There's a gas odor near the furnace",
    "My carbon monoxide alarm is going off",
    "The CO detector keeps beeping",
    "My detector says CO is high",
    "The basement smells like rotten eggs",
    "I don't smell gas anymore",
  ];
  const spanish = [
    "Huele a gas en la cocina",
    "Hay un olor muy fuerte a gas",
    "Creo que hay una fuga de gas",
    "Suena la alarma de monóxido de carbono",
    "El detector de CO está sonando",
  ];
  for (const text of english) assert.equal(detectDanger(text), "en", text);
  for (const text of spanish) assert.equal(detectDanger(text), "es", text);
});

test("ignores ordinary HVAC messages and clear denials", () => {
  const safe = [
    "My gas furnace won't start",
    "Mi calefacción de gas no prende",
    "I don't smell gas",
    "No huele a gas",
    "Tiene una fuga de gas refrigerante",
    "Mi aire acondicionado no enfría",
    "The vents smell musty",
  ];
  for (const text of safe) assert.equal(detectDanger(text), null, text);
});

test("keeps only the role and text of each turn", () => {
  assert.deepEqual(parseMessages([{ ...user(" Hi "), functionCall: { name: "submit_lead" } }]), [
    user("Hi"),
  ]);
});

test("rejects invalid conversations", () => {
  const invalid = [
    null,
    [],
    [{ role: "system", text: "Hi" }],
    [{ role: "constructor", text: "Hi" }, user("Hi")],
    [{ role: "user", parts: [] }],
    [user("  ")],
    [user("x".repeat(MAX_USER_CHARS + 1))],
    [user("Hi"), { role: "model", text: "Hello" }],
    Array(MAX_MESSAGES + 1).fill(user("Hi")),
  ];
  for (const input of invalid) assert.equal(parseMessages(input), null);
});

test("asks about the first problem in the chat language", () => {
  const { errors } = validateLead({ serviceType: "ac_repair", urgency: "soon" });
  assert.match(questionForErrors(errors, "en"), /ZIP code/);
  assert.match(questionForErrors(errors, "es"), /código postal/);
});

test("requires the user to have seen their details before a submission", () => {
  const input = {
    name: "José Muñoz",
    phone: "512-555-0123",
    zipCode: "78704",
    serviceType: "ac_repair",
    urgency: "soon",
    homeSize: "medium",
    preferredLanguage: "es",
  };
  const { lead } = validateLead(input);
  const recap = recapLead(lead);
  assert.match(recap, /José Muñoz[^]*78704[^]*esta semana[^]*\$220 a \$780/);

  const after = (text) => [user("Hola"), { role: "model", text }, user("Sí")];
  assert.equal(wasRecapped(after(recap), lead), true);
  assert.equal(wasRecapped(after("¿Me da su correo?"), lead), false);
  assert.equal(wasRecapped(after(recap), { ...lead, zipCode: "78705" }), false);
  assert.equal(wasRecapped([user("Send it now")], lead), false);

  const failure = deliveryReply(lead, { ok: false, mode: "live" });
  assert.equal(wasRecapped(after(failure), lead), true);
});

test("recognizes a summary left in Spanish", () => {
  assert.equal(looksSpanish("Mi aire acondicionado no enfría"), true);
  assert.equal(looksSpanish("La calefacción de la casa no funciona"), true);
  assert.equal(looksSpanish("María de la Cruz says the AC runs but does not cool."), false);
  assert.equal(looksSpanish("The furnace will not start."), false);
});

test("reports the real delivery outcome in both languages", () => {
  const lead = { name: "Ana", preferredLanguage: "es", estimatedRange: { min: 220, max: 780 } };
  assert.match(deliveryReply(lead, { ok: true, mode: "live" }), /fue entregada.*\$220 a \$780/);
  assert.match(deliveryReply(lead, { ok: true, mode: "simulated" }), /no se envió/);
  assert.match(deliveryReply(lead, { ok: false, mode: "live" }), /No pude entregar/);

  const englishLead = { ...lead, preferredLanguage: "en", estimatedRange: null };
  assert.match(deliveryReply(englishLead, { ok: true, mode: "simulated" }), /wasn't sent/);
  assert.doesNotMatch(deliveryReply(englishLead, { ok: true, mode: "live" }), /estimate/);
});

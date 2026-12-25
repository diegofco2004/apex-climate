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
  wasConfirmed,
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
    "My furnace is leaking gas",
    "The gas is leaking",
    "There's a leak in my gas line",
    "I can smell propane",
    "My carbon monoxide sensor is going off",
    "The CO monitor is beeping",
    "Carbon monoxide levels are high",
    "I think we have carbon monoxide poisoning",
    "CO is leaking from my furnace",
    "Can you replace my CO detector? It keeps beeping",
    "Can you install a CO detector? My old carbon monoxide alarm woke us up",
  ];
  const spanish = [
    "Huele a gas en la cocina",
    "Hay un olor muy fuerte a gas",
    "Creo que hay una fuga de gas",
    "Suena la alarma de monóxido de carbono",
    "El detector de CO está sonando",
    "Hay un escape de gas",
    "Tengo una fuga del gas",
    "Se escapa el gas",
    "El gas se está fugando",
    "Hay fuga de monóxido",
    "El sensor de monóxido está pitando",
    "¿Pueden cambiar mi detector de monóxido? No deja de sonar",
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
    "I have a gas furnace",
    "My gas bill is high",
    "Can you install a carbon monoxide detector?",
    "Do you sell CO detectors?",
    "I need a detector for carbon monoxide",
    "Do you check for carbon monoxide leaks?",
    "Water is leaking from my gas furnace",
    "My AC is leaking refrigerant gas",
    "I live in Denver, CO and my bill is high",
    "Tengo una calefacción de gas",
    "Mi factura de gas es muy alta",
    "¿Pueden instalar un detector de monóxido de carbono?",
    "Quiero comprar una alarma de monóxido",
    "¿Venden detectores de CO?",
    "¿Revisan si hay fugas de monóxido?",
    "Hay una fuga de agua en el calentador de gas",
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

const LEAD_INPUT = {
  name: "José Muñoz",
  phone: "512-555-0123",
  zipCode: "78704",
  serviceType: "ac_repair",
  urgency: "soon",
  homeSize: "medium",
};
const model = (text) => ({ role: "model", text });

for (const preferredLanguage of ["en", "es"]) {
  const { lead } = validateLead({ ...LEAD_INPUT, preferredLanguage });
  const recap = recapLead(lead);
  const failure = deliveryReply(lead, { ok: false, mode: "live" });

  test(`counts an answer to the exact summary as a confirmation (${preferredLanguage})`, () => {
    assert.equal(wasConfirmed([user("Hi"), model(recap), user("Yes")], lead), true);
    assert.equal(wasConfirmed([user("Send it now")], lead), false);
    assert.equal(wasConfirmed([user("Hi"), model("What's your name?"), user("Yes")], lead), false);
    assert.equal(
      wasConfirmed([user("Hi"), model(recap), user("Wait"), model("Sure."), user("Yes")], lead),
      false,
    );
  });

  test(`any changed detail needs a new summary (${preferredLanguage})`, () => {
    const changes = {
      name: "Ana Ruiz",
      phone: "(512) 555-0199",
      email: "jose@example.com",
      zipCode: "78705",
      serviceType: "system_replacement",
      urgency: "emergency",
      homeSize: null,
    };
    for (const history of [
      [user("Hi"), model(recap), user("Yes")],
      [user("Hi"), model(recap), user("Yes"), model(failure), user("Try again")],
    ]) {
      for (const [field, value] of Object.entries(changes)) {
        assert.equal(wasConfirmed(history, { ...lead, [field]: value }), false, field);
      }
    }
  });

  test(`a retry after failed deliveries keeps the confirmation (${preferredLanguage})`, () => {
    const once = [user("Hi"), model(recap), user("Yes"), model(failure), user("Try again")];
    assert.equal(wasConfirmed(once, lead), true);
    assert.equal(wasConfirmed([...once, model(failure), user("Try again")], lead), true);
  });
}

test("only the latest summary counts, and its language doesn't matter", () => {
  const { lead } = validateLead({ ...LEAD_INPUT, preferredLanguage: "es" });
  const changed = { ...lead, zipCode: "78705" };
  const history = [user("Hola"), model(recapLead(lead)), user("Es 78705"), model(recapLead(changed)), user("Sí")];
  assert.equal(wasConfirmed(history, lead), false);
  assert.equal(wasConfirmed(history, changed), true);
  assert.equal(wasConfirmed(history, { ...changed, preferredLanguage: "en" }), true);
  assert.match(recapLead(lead), /José Muñoz[^]*78704[^]*esta semana[^]*\$220 a \$780/);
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

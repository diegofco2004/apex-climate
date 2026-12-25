import assert from "node:assert/strict";
import { test } from "node:test";
import { validateLead } from "../lib/lead-validation.js";

const validInput = {
  name: "Jordan Sample",
  email: "jordan@example.com",
  phone: "512-555-0123",
  zipCode: "78704",
  serviceType: "ac_repair",
  urgency: "soon",
};

test("normalizes a valid lead", () => {
  const { ok, lead } = validateLead({
    ...validInput,
    name: "  Jordan   Sample ",
    email: " Jordan@Example.COM ",
    phone: "+1 512.555.0123",
  });
  assert.equal(ok, true);
  assert.equal(lead.name, "Jordan Sample");
  assert.equal(lead.email, "jordan@example.com");
  assert.equal(lead.phone, "(512) 555-0123");
  assert.equal(lead.homeSize, null);
  assert.equal(lead.message, null);
});

test("reports each missing required field", () => {
  const { ok, lead, errors } = validateLead({});
  assert.equal(ok, false);
  assert.equal(lead, null);
  assert.deepEqual(Object.keys(errors).sort(), [
    "email",
    "name",
    "serviceType",
    "urgency",
    "zipCode",
  ]);
});

test("accepts either email or phone on its own", () => {
  assert.equal(validateLead({ ...validInput, email: "" }).ok, true);
  assert.equal(validateLead({ ...validInput, phone: "" }).ok, true);
});

test("rejects malformed values", () => {
  const { errors } = validateLead({
    ...validInput,
    email: "not-an-email",
    phone: "12345",
    zipCode: "ABC12",
    homeSize: "castle",
    message: "x".repeat(1001),
  });
  assert.deepEqual(Object.keys(errors).sort(), [
    "email",
    "homeSize",
    "message",
    "phone",
    "zipCode",
  ]);
});

test("drops server-generated and unknown fields sent by the client", () => {
  const { lead } = validateLead({
    ...validInput,
    id: "fake",
    source: "ai_agent",
    estimatedRange: { min: 1, max: 2 },
  });
  assert.equal("id" in lead, false);
  assert.equal("source" in lead, false);
  assert.equal("estimatedRange" in lead, false);
});

test("defaults preferredLanguage to English", () => {
  assert.equal(validateLead(validInput).lead.preferredLanguage, "en");
  assert.equal(validateLead({ ...validInput, preferredLanguage: "" }).lead.preferredLanguage, "en");
});

test("accepts Spanish as preferredLanguage and keeps the name as written", () => {
  const { ok, lead } = validateLead({
    ...validInput,
    name: "José Muñoz",
    preferredLanguage: "es",
  });
  assert.equal(ok, true);
  assert.equal(lead.preferredLanguage, "es");
  assert.equal(lead.name, "José Muñoz");
});

test("rejects an unsupported preferredLanguage", () => {
  for (const preferredLanguage of ["fr", "ES", "Spanish"]) {
    const { ok, errors } = validateLead({ ...validInput, preferredLanguage });
    assert.equal(ok, false);
    assert.deepEqual(Object.keys(errors), ["preferredLanguage"]);
  }
});

test("handles input that is not an object", () => {
  for (const input of [null, undefined, "text", 42, []]) {
    assert.equal(validateLead(input).ok, false);
  }
});

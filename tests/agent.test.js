import "./server-modules.js";
import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";

const { runAgent } = await import("../lib/agent.js");

// Every request is faked, so these tests never reach Gemini or a webhook.
const WEBHOOK_URL = "https://webhook.example/hook";
let modelArgs;
let webhookStatus;
let delivered;
let geminiCalls;

beforeEach(() => {
  process.env.GEMINI_API_KEY = "test-key";
  process.env.CRM_WEBHOOK_URL = WEBHOOK_URL;
  webhookStatus = 200;
  delivered = [];
  geminiCalls = 0;
  mock.method(console, "error", () => {});
  mock.method(globalThis, "fetch", async (url, { body }) => {
    if (url === WEBHOOK_URL) {
      delivered.push(JSON.parse(body));
      return new Response("", { status: webhookStatus });
    }
    assert.match(url, /^https:\/\/generativelanguage\.googleapis\.com\//);
    geminiCalls += 1;
    const functionCall = { name: "submit_lead", args: modelArgs };
    return Response.json({ candidates: [{ content: { parts: [{ functionCall }] } }] });
  });
});

afterEach(() => {
  mock.restoreAll();
  delete process.env.GEMINI_API_KEY;
  delete process.env.CRM_WEBHOOK_URL;
});

const PHRASES = {
  en: { start: "My AC is broken", yes: "Yes, send it", change: "The ZIP is 78705", retry: "Try again", gas: "I smell gas" },
  es: { start: "Mi aire no enfría", yes: "Sí, envíela", change: "El código es 78705", retry: "Intentar de nuevo", gas: "Huele a gas" },
};

for (const [preferredLanguage, phrases] of Object.entries(PHRASES)) {
  const args = {
    name: "José Muñoz",
    phone: "512-555-0123",
    zipCode: "78704",
    serviceType: "ac_repair",
    urgency: "soon",
    homeSize: "medium",
    message: "The AC does not cool.",
    preferredLanguage,
  };

  // Sends one user message and adds both sides to the conversation, as the chat widget does.
  function startChat() {
    const messages = [];
    return async (text) => {
      messages.push({ role: "user", text });
      const result = await runAgent({ messages, leadSubmitted: false });
      messages.push({ role: "model", text: result.reply });
      return result;
    };
  }

  test(`asks once, then sends exactly what was confirmed (${preferredLanguage})`, async () => {
    const say = startChat();
    modelArgs = args;
    assert.match((await say(phrases.start)).reply, /José Muñoz/);
    assert.equal(delivered.length, 0);

    assert.equal((await say(phrases.yes)).delivery.ok, true);
    assert.equal(delivered.length, 1);
    assert.equal(delivered[0].source, "ai_agent");
    assert.equal(delivered[0].serviceType, "ac_repair");
  });

  test(`a changed detail gets a new summary before it is sent (${preferredLanguage})`, async () => {
    const say = startChat();
    modelArgs = args;
    await say(phrases.start);

    modelArgs = { ...args, zipCode: "78705", serviceType: "system_replacement" };
    const { reply, delivery } = await say(phrases.change);
    assert.match(reply, /78705/);
    assert.equal(delivery, undefined);
    assert.equal(delivered.length, 0);

    await say(phrases.yes);
    assert.equal(delivered[0].zipCode, "78705");
    assert.equal(delivered[0].serviceType, "system_replacement");
  });

  test(`a retry needs no new confirmation unless something changed (${preferredLanguage})`, async () => {
    const say = startChat();
    modelArgs = args;
    webhookStatus = 500;
    await say(phrases.start);
    assert.equal((await say(phrases.yes)).delivery.ok, false);

    webhookStatus = 200;
    modelArgs = { ...args, zipCode: "78705" };
    assert.equal((await say(phrases.change)).delivery, undefined);
    assert.equal(delivered.length, 1);

    const sayAgain = startChat();
    modelArgs = args;
    webhookStatus = 500;
    await sayAgain(phrases.start);
    await sayAgain(phrases.yes);
    webhookStatus = 200;
    assert.equal((await sayAgain(phrases.retry)).delivery.ok, true);
  });

  test(`a gas smell gets the fixed notice without calling the model (${preferredLanguage})`, async () => {
    const { safety } = await startChat()(phrases.gas);
    assert.equal(safety, preferredLanguage);
    assert.equal(geminiCalls, 0);
  });
}

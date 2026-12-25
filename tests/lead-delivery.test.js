import "./server-modules.js";
import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";

const { deliverLead } = await import("../lib/lead-delivery.js");

const WEBHOOK_URL = "https://webhook.example/secret-path";
const LEAD = {
  name: "Jordan Sample",
  email: "jordan@example.com",
  phone: "(512) 555-0123",
  zipCode: "78704",
  serviceType: "ac_repair",
  urgency: "soon",
  homeSize: "medium",
  message: "The fan is stuck.",
  preferredLanguage: "en",
};

afterEach(() => {
  mock.restoreAll();
  delete process.env.CRM_WEBHOOK_URL;
});

async function deliver(fetchStub) {
  process.env.CRM_WEBHOOK_URL = WEBHOOK_URL;
  mock.method(globalThis, "fetch", fetchStub);
  const log = mock.method(console, "error", () => {});
  const result = await deliverLead(LEAD, "web_form");
  return { ...result, logs: log.mock.calls.map((call) => call.arguments.join(" ")) };
}

test("simulates the delivery when no webhook is set", async () => {
  delete process.env.CRM_WEBHOOK_URL;
  const fetchStub = mock.method(globalThis, "fetch", () => assert.fail("nothing should be sent"));
  const { delivery } = await deliverLead(LEAD, "web_form");
  assert.equal(delivery.mode, "simulated");
  assert.equal(fetchStub.mock.callCount(), 0);
});

test("posts the lead and logs nothing on success", async () => {
  const { lead, delivery, logs } = await deliver(async (url, { body }) => {
    assert.equal(url, WEBHOOK_URL);
    assert.equal(JSON.parse(body).name, LEAD.name);
    return new Response("Accepted");
  });
  assert.equal(delivery.ok, true);
  assert.deepEqual(lead.estimatedRange, { min: 220, max: 780 });
  assert.deepEqual(logs, []);
});

test("logs only the ID, error type, status and duration of a failure", async () => {
  const failures = [
    ["http_error", 500, async () => new Response("no", { status: 500 })],
    ["network_error", null, async () => { throw new TypeError(`fetch failed: ${WEBHOOK_URL}`); }],
    ["timeout", null, async () => { throw new DOMException(WEBHOOK_URL, "TimeoutError"); }],
  ];
  for (const [error, status, fetchStub] of failures) {
    const { lead, delivery, logs } = await deliver(fetchStub);
    assert.equal(delivery.error, error);
    assert.equal(logs.length, 1);
    const [label, json] = logs[0].split(/: (.*)/);
    assert.equal(label, "Webhook delivery failed");
    assert.deepEqual(JSON.parse(json), {
      leadId: lead.id,
      error,
      status,
      durationMs: delivery.durationMs,
    });
    mock.restoreAll();
  }
});

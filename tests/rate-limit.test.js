import assert from "node:assert/strict";
import { test } from "node:test";
import { rateLimit } from "../lib/rate-limit.js";

const requestFrom = (ip) =>
  new Request("http://localhost/api/leads", { headers: { "x-forwarded-for": ip } });

test("allows 20 requests per IP in 10 minutes, then returns 429 with Retry-After", () => {
  const start = 1_000_000;
  for (let i = 0; i < 20; i += 1) assert.equal(rateLimit(requestFrom("192.0.2.1"), start), null);

  const limited = rateLimit(requestFrom("192.0.2.1"), start + 60_000);
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("Retry-After"), "540");

  assert.equal(rateLimit(requestFrom("192.0.2.2"), start + 60_000), null);
  assert.equal(rateLimit(requestFrom("192.0.2.1"), start + 600_000), null);
});

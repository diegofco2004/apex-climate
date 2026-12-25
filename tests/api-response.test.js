import assert from "node:assert/strict";
import { test } from "node:test";
import { readApiResponse } from "../lib/api-response.js";

const read = (body, status) => readApiResponse(new Response(body, { status }));

test("returns the data of a successful response without an error", async () => {
  assert.deepEqual(await read('{"reply":"Hi"}', 200), { reply: "Hi", error: undefined });
});

test("keeps the API's own error message and field errors", async () => {
  const body = JSON.stringify({ error: "Check the fields.", fieldErrors: { name: "Enter it." } });
  assert.deepEqual(await read(body, 422), JSON.parse(body));
});

test("explains a 429 from a firewall, whatever its body looks like", async () => {
  const bodies = ["<html></html>", "", "null", "[]", '{"error":{"code":"429","message":"Slow down"}}'];
  for (const body of bodies) assert.match((await read(body, 429)).error, /^Too many requests/);
});

test("always gives a text error when a response can't be used", async () => {
  for (const [body, status] of [
    ["A server error", 500],
    ['{"error":{"code":"500"}}', 500],
    ["{}", 502],
    ["not JSON", 200],
  ]) {
    assert.match((await read(body, status)).error, /^Something went wrong/);
  }
});

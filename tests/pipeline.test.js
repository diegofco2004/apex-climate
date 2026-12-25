import assert from "node:assert/strict";
import test from "node:test";
import { getAnnouncement, getStages } from "../lib/pipeline.js";

const states = (activity) => getStages(activity).map(({ state }) => state);
const done = (response) => ({ phase: "done", response });
const live = { mode: "live", ok: true, status: 200, durationMs: 120, error: null };

test("every stage is idle before a lead is sent", () => {
  assert.deepEqual(states(null), ["idle", "idle", "idle", "idle"]);
});

test("the webhook is not shown as reached while the request is pending", () => {
  assert.deepEqual(states({ phase: "sending" }), ["done", "active", "idle", "idle"]);
});

test("a live delivery shows the webhook's real status", () => {
  const stages = getStages(done({ httpStatus: 200, delivery: live }));
  assert.equal(stages[2].badge, "Delivered");
  assert.match(stages[2].detail, /HTTP 200 in 120 ms/);
});

test("simulated mode never says delivered", () => {
  const delivery = { mode: "simulated", ok: true, status: null, durationMs: 0, error: null };
  const stages = getStages(done({ httpStatus: 200, delivery }));
  assert.equal(stages[2].badge, "Simulated");
  assert.doesNotMatch(JSON.stringify(stages), /Delivered/);
});

test("only a webhook error or timeout fails the webhook stage", () => {
  for (const error of ["timeout", "http_error", "network_error"]) {
    const delivery = { ...live, ok: false, status: error === "http_error" ? 500 : null, error };
    const stages = getStages(done({ httpStatus: 502, delivery }));
    assert.deepEqual(stages.map(({ state }) => state), ["done", "done", "failed", "done"]);
    assert.ok(stages[2].detail);
  }
});

test("a rejected request fails the server check and never reaches the webhook", () => {
  const responses = [
    { httpStatus: 422, fieldErrors: { name: "Enter your name." } },
    { httpStatus: 429 },
    { httpStatus: 400 },
  ];
  for (const response of responses) {
    assert.deepEqual(states(done(response)), ["done", "failed", "skipped", "skipped"]);
  }
});

test("a lost connection or server crash leaves the webhook unconfirmed", () => {
  assert.deepEqual(states(done({})), ["failed", "unknown", "unknown", "unknown"]);
  assert.deepEqual(states(done({ httpStatus: 500 })), ["done", "failed", "unknown", "unknown"]);
});

test("the announcement names the failed stage, or the webhook's result", () => {
  const simulated = { mode: "simulated", ok: true, status: null, durationMs: 0, error: null };
  assert.equal(getAnnouncement(null), "");
  assert.equal(getAnnouncement({ phase: "sending" }), "");
  assert.match(getAnnouncement(done({ httpStatus: 200, delivery: simulated })), /3 of 4: Simulated/);
  assert.match(getAnnouncement(done({ httpStatus: 429 })), /2 of 4: Failed. Too many requests/);
});

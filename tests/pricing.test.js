import assert from "node:assert/strict";
import { test } from "node:test";
import { estimatePrice, formatRange, PRICING } from "../lib/pricing.js";
import { HOME_SIZES, SERVICES, URGENCIES } from "../lib/site.js";

test("returns the base range for a small home with flexible timing", () => {
  assert.deepEqual(
    estimatePrice({ serviceType: "ac_repair", homeSize: "small", urgency: "flexible" }),
    { min: 180, max: 650 },
  );
});

test("applies both multipliers and rounds to the nearest $10", () => {
  // 180 * 1.35 * 1.3 = 315.9 and 650 * 1.35 * 1.3 = 1140.75
  assert.deepEqual(
    estimatePrice({ serviceType: "ac_repair", homeSize: "large", urgency: "emergency" }),
    { min: 320, max: 1140 },
  );
});

test("returns null for missing or unknown inputs", () => {
  assert.equal(estimatePrice({ serviceType: "ac_repair", urgency: "soon" }), null);
  assert.equal(
    estimatePrice({ serviceType: "constructor", homeSize: "small", urgency: "soon" }),
    null,
  );
});

test("every option offered on the site has a price", () => {
  const ids = (options) => options.map((option) => option.id).sort();
  assert.deepEqual(ids(SERVICES), Object.keys(PRICING.services).sort());
  assert.deepEqual(ids(HOME_SIZES), Object.keys(PRICING.homeSizeMultipliers).sort());
  assert.deepEqual(ids(URGENCIES), Object.keys(PRICING.urgencyMultipliers).sort());
});

test("formats a range in US dollars", () => {
  assert.equal(formatRange({ min: 6200, max: 11500 }), "$6,200 to $11,500");
});

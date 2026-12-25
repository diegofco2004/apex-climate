// The single source of truth for every price shown on the site or sent in a lead.
export const PRICING = {
  // Base range in USD for a small home with flexible timing.
  services: {
    ac_repair: { min: 180, max: 650 },
    heating_repair: { min: 170, max: 700 },
    system_replacement: { min: 6200, max: 11500 },
    maintenance: { min: 90, max: 180 },
    duct_service: { min: 450, max: 1600 },
    air_quality: { min: 350, max: 1800 },
  },
  homeSizeMultipliers: { small: 1, medium: 1.15, large: 1.35, xlarge: 1.6 },
  urgencyMultipliers: { flexible: 1, soon: 1.05, emergency: 1.3 },
  roundTo: 10,
};

function lookup(table, key) {
  return Object.hasOwn(table, key) ? table[key] : null;
}

/** Returns { min, max } in USD, or null when an input is missing or unknown. */
export function estimatePrice({ serviceType, homeSize, urgency }) {
  const base = lookup(PRICING.services, serviceType);
  const sizeMultiplier = lookup(PRICING.homeSizeMultipliers, homeSize);
  const urgencyMultiplier = lookup(PRICING.urgencyMultipliers, urgency);
  if (!base || !sizeMultiplier || !urgencyMultiplier) return null;

  const adjust = (amount) =>
    Math.round((amount * sizeMultiplier * urgencyMultiplier) / PRICING.roundTo) *
    PRICING.roundTo;

  return { min: adjust(base.min), max: adjust(base.max) };
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatRange({ min, max }, separator = "to") {
  return `${usd.format(min)} ${separator} ${usd.format(max)}`;
}

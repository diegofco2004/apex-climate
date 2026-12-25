export const COMPANY = {
  name: "Apex Climate Systems",
  city: "Austin",
  region: "TX",
  phone: "(512) 555-0142",
  phoneHref: "tel:+15125550142",
  description:
    "Heating, cooling and indoor air quality for Austin homes. Get an instant price range and request a quote in under a minute.",
};

export const NAV_LINKS = [
  { href: "#services", label: "Services" },
  { href: "#estimate", label: "Price estimator" },
  { href: "#reviews", label: "Reviews" },
  { href: "#faq", label: "FAQ" },
];

// The ids below are the allowed values for a lead and the keys in PRICING.
export const SERVICES = [
  {
    id: "ac_repair",
    label: "AC repair",
    icon: "snowflake",
    description: "Warm air, short cycling, strange noises or a unit that won't start.",
  },
  {
    id: "heating_repair",
    label: "Heating repair",
    icon: "flame",
    description: "Furnace and heat pump fixes, from bad igniters to failed blower motors.",
  },
  {
    id: "system_replacement",
    label: "System replacement",
    icon: "unit",
    description: "A new heating and cooling system, sized for your home and not just swapped like for like.",
  },
  {
    id: "maintenance",
    label: "Seasonal tune-up",
    icon: "wrench",
    description: "Coil cleaning, refrigerant check and a full inspection before the season turns.",
  },
  {
    id: "duct_service",
    label: "Duct sealing and repair",
    icon: "duct",
    description: "Fix the leaks that leave one bedroom hot and the hallway freezing.",
  },
  {
    id: "air_quality",
    label: "Indoor air quality",
    icon: "leaf",
    description: "Filtration, humidity control and ventilation for allergy-prone households.",
  },
];

export const HOME_SIZES = [
  { id: "small", label: "Under 1,500 sq ft" },
  { id: "medium", label: "1,500 to 2,500 sq ft" },
  { id: "large", label: "2,500 to 3,500 sq ft" },
  { id: "xlarge", label: "Over 3,500 sq ft" },
];

export const URGENCIES = [
  { id: "flexible", label: "Flexible", hint: "Any time this month" },
  { id: "soon", label: "This week", hint: "Next few days" },
  { id: "emergency", label: "Emergency", hint: "No heat or no cooling" },
];

export function labelFor(options, id) {
  return options.find((option) => option.id === id)?.label ?? "Not provided";
}

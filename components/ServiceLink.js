"use client";

import { useLead } from "./LeadProvider";

// Jumps to the estimator with this service already selected.
export default function ServiceLink({ serviceType, label }) {
  const { updateValue } = useLead();

  return (
    <a
      href="#estimate"
      onClick={() => updateValue("serviceType", serviceType)}
      // The ::after layer makes the whole card a click target.
      className="mt-auto self-start py-1 font-bold text-rust text-link after:absolute after:inset-0 after:-bottom-1 hover:text-rust-dark"
    >
      See prices<span className="sr-only"> for {label}</span>
    </a>
  );
}

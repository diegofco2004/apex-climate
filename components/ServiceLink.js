"use client";

import { useLead } from "./LeadProvider";

// Jumps to the estimator with this service already selected.
export default function ServiceLink({ serviceType, label }) {
  const { updateValue } = useLead();

  return (
    <a
      href="#estimate"
      onClick={() => updateValue("serviceType", serviceType)}
      className="mt-auto self-start py-1 font-bold text-rust underline underline-offset-4 hover:text-rust-dark"
    >
      See prices<span className="sr-only"> for {label}</span>
    </a>
  );
}

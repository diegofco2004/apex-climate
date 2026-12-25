"use client";

import { useLead } from "./LeadProvider";

/** Opens the Inspector, on one lead's entry if leadId is given. */
export default function InspectorButton({ leadId, className, children }) {
  const { openInspector } = useLead();

  return (
    <button type="button" onClick={() => openInspector(leadId)} className={className}>
      {children}
    </button>
  );
}

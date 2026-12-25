"use client";

import { useLead } from "./LeadProvider";

export default function InspectorButton({ className, children }) {
  const { openInspector } = useLead();

  return (
    <button type="button" onClick={openInspector} className={className}>
      {children}
    </button>
  );
}

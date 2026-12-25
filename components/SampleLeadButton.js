"use client";

import { useLead } from "./LeadProvider";

export default function SampleLeadButton() {
  const { sending, sendSampleLead } = useLead();

  return (
    <button
      type="button"
      aria-disabled={sending}
      onClick={sendSampleLead}
      className="my-1 min-h-9 rounded bg-amber px-3 font-bold text-navy hover:bg-white aria-disabled:opacity-70"
    >
      {sending ? "Sending..." : "Send a sample lead"}
    </button>
  );
}

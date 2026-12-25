"use client";

import { useLead } from "./LeadProvider";
import SwapLabel from "./SwapLabel";

const IDLE = "Send a sample lead";
const SENDING = "Sending...";

export default function SampleLeadButton() {
  const { sending, sendSampleLead } = useLead();

  return (
    <button
      type="button"
      aria-disabled={sending}
      onClick={sendSampleLead}
      className="my-1 min-h-9 rounded bg-amber px-3 font-bold text-navy hover:bg-white aria-disabled:opacity-70"
    >
      <SwapLabel labels={[IDLE, SENDING]} active={sending ? SENDING : IDLE} />
    </button>
  );
}

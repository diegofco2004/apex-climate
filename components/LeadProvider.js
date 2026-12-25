"use client";

import { createContext, useContext, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { readApiResponse } from "@/lib/api-response";
import { addEntry } from "@/lib/inspector-store";
import Inspector from "./Inspector";

export const LAST_STEP = 3;

// Tells the "Behind the form" panel when a new lead starts, so it can play from the beginning.
let leadCount = 0;

const EMPTY_VALUES = {
  serviceType: "ac_repair",
  urgency: "soon",
  homeSize: "medium",
  zipCode: "",
  message: "",
  name: "",
  email: "",
  phone: "",
  preferredLanguage: "en",
  companyWebsite: "",
};

const SAMPLE_VALUES = {
  ...EMPTY_VALUES,
  urgency: "emergency",
  zipCode: "78704",
  message: "The outdoor unit hums but the fan doesn't spin. The house is at 88 degrees.",
  name: "Jordan Sample",
  email: "jordan.sample@example.com",
  phone: "(512) 555-0123",
};

const LeadContext = createContext(null);

export function useLead() {
  return useContext(LeadContext);
}

async function postLead(values) {
  // Stays undefined if the server never answers.
  let httpStatus;
  try {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    httpStatus = response.status;
    const data = await readApiResponse(response);
    return { ...data, ok: !data.error, httpStatus };
  } catch {
    return {
      ok: false,
      httpStatus,
      error: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

// Brings "Behind the form" to the top of the screen. It scrolls smoothly unless the user prefers
// reduced motion, because CSS sets the scroll behavior.
function showPipeline() {
  document.getElementById("pipeline-title").scrollIntoView();
}

// Calls back on the user's first scroll, tap or key press. Returns a function that stops listening.
function onNextInput(callback) {
  const controller = new AbortController();
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(type, callback, { passive: true, signal: controller.signal });
  }
  return () => controller.abort();
}

/** Shares the quote form's state with the estimator, service links and sample button. */
export default function LeadProvider({ children }) {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [step, setStep] = useState(1);
  const [fieldErrors, setFieldErrors] = useState({});
  const [sending, setSending] = useState(false);
  // The last form response: { ok, httpStatus?, error?, lead?, delivery?, fieldErrors?, isSample }
  const [result, setResult] = useState(null);
  // The last lead sent from anywhere, for the "Behind the form" panel. See lib/pipeline.js.
  const [activity, setActivity] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const inspectorRef = useRef(null);

  function updateValue(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  function openInspector(leadId) {
    const dialog = inspectorRef.current;
    if (!dialog.open) dialog.showModal();
    if (!leadId) return;
    const entry = document.getElementById(`lead-${leadId}`);
    if (!entry) return;
    entry.querySelector("details").open = true;
    // The newest entry is already in view, right under the introduction.
    if (entry.previousElementSibling) entry.scrollIntoView();
  }

  // The chat sends its lead as part of a reply, so there is only a finished delivery to show.
  function recordChatDelivery(delivery) {
    addEntry(delivery);
    setActivity({ id: ++leadCount, phase: "done", response: { delivery } });
  }

  async function submitLead(leadValues, { isSample = false } = {}) {
    const id = ++leadCount;
    setSending(true);
    setResult(null);
    setActivity({ id, phase: "sending" });
    const response = { ...(await postLead(leadValues)), isSample };
    if (response.delivery) addEntry(response.delivery);
    // Render now, so callers can move focus or scroll to the result.
    flushSync(() => {
      setFieldErrors(response.fieldErrors ?? {});
      setResult(response);
      setActivity({ id, phase: "done", response });
      setSending(false);
    });
    return response;
  }

  async function sendSampleLead() {
    if (sending) return;
    let request;
    flushSync(() => {
      setChatOpen(false);
      setValues(SAMPLE_VALUES);
      setStep(LAST_STEP);
      request = submitLead(SAMPLE_VALUES, { isSample: true });
    });
    document.getElementById("pipeline-title").focus({ preventScroll: true });
    showPipeline();

    // The form above the panel changes height with the result, so line the panel up again unless
    // the user has moved on.
    let movedOn = false;
    const stopListening = onNextInput(() => (movedOn = true));
    await request;
    stopListening();
    if (!movedOn) showPipeline();
  }

  function resetForm() {
    setValues(EMPTY_VALUES);
    setFieldErrors({});
    setResult(null);
    setActivity(null);
    setStep(1);
  }

  return (
    <LeadContext
      value={{
        values,
        step,
        fieldErrors,
        sending,
        result,
        activity,
        chatOpen,
        setChatOpen,
        recordChatDelivery,
        setStep,
        setFieldErrors,
        updateValue,
        openInspector,
        submitLead,
        sendSampleLead,
        resetForm,
      }}
    >
      {children}
      <Inspector ref={inspectorRef} />
    </LeadContext>
  );
}

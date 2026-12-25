"use client";

import { createContext, useContext, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { addEntry } from "@/lib/inspector-store";
import Inspector from "./Inspector";

export const LAST_STEP = 3;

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
  try {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    return { ok: response.ok, ...(await response.json()) };
  } catch {
    return {
      ok: false,
      error: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

/** Shares the quote form's state with the estimator, service links and sample button. */
export default function LeadProvider({ children }) {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [step, setStep] = useState(1);
  const [fieldErrors, setFieldErrors] = useState({});
  const [sending, setSending] = useState(false);
  // The last API response: { ok, error?, lead?, delivery?, fieldErrors? }
  const [result, setResult] = useState(null);
  const inspectorRef = useRef(null);

  function updateValue(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  function openInspector() {
    inspectorRef.current.showModal();
  }

  async function submitLead(leadValues) {
    setSending(true);
    setResult(null);
    const response = await postLead(leadValues);
    if (response.delivery) addEntry(response.delivery);
    // Render now, so the confirmation takes focus before the Inspector can open on top of it.
    flushSync(() => {
      setFieldErrors(response.fieldErrors ?? {});
      setResult(response);
      setSending(false);
    });
    return response;
  }

  async function sendSampleLead() {
    if (sending) return;
    setValues(SAMPLE_VALUES);
    setStep(LAST_STEP);
    const response = await submitLead(SAMPLE_VALUES);
    // Without a delivery there is nothing to inspect, so show the form's error instead.
    if (response.delivery) openInspector();
    else document.getElementById("quote").scrollIntoView();
  }

  function resetForm() {
    setValues(EMPTY_VALUES);
    setFieldErrors({});
    setResult(null);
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

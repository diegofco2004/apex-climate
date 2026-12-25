"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { validateLead } from "@/lib/lead-validation";
import { estimatePrice, formatRange } from "@/lib/pricing";
import { HOME_SIZES, labelFor, SERVICES, URGENCIES } from "@/lib/site";
import DeliveryBadge from "./DeliveryBadge";
import { Field, OptionList, RadioCards } from "./FormControls";
import InspectorButton from "./InspectorButton";
import { LAST_STEP, useLead } from "./LeadProvider";
import SwapLabel from "./SwapLabel";

const STEPS = {
  1: { title: "What do you need?", fields: ["serviceType", "urgency"] },
  2: { title: "About your home", fields: ["zipCode", "homeSize", "message"] },
  3: { title: "How can we reach you?", fields: ["name", "email", "phone"] },
};

const SUBMIT_LABELS = ["Continue", "Send request", "Sending...", "Try again"];

function submitLabel({ step, sending, result }) {
  if (step < LAST_STEP) return "Continue";
  if (sending) return "Sending...";
  return result?.error ? "Try again" : "Send request";
}

const hasErrorInStep = (errors, step) => STEPS[step].fields.some((field) => errors[field]);

export default function QuoteForm() {
  const {
    values,
    step,
    fieldErrors,
    sending,
    result,
    setStep,
    setFieldErrors,
    updateValue,
    submitLead,
    resetForm,
  } = useLead();
  const formRef = useRef(null);
  const headingRef = useRef(null);

  // Remembers which way the last step change went. There is none on load, so nothing slides then.
  const [lastMove, setLastMove] = useState({ step, animation: "" });
  if (lastMove.step !== step) {
    setLastMove({ step, animation: step > lastMove.step ? "step-forward" : "step-back" });
  }

  // flushSync renders the change first, so the element to focus already exists.
  function goToStep(nextStep) {
    flushSync(() => setStep(nextStep));
    headingRef.current.focus();
  }

  function showErrors(errors, errorStep) {
    flushSync(() => {
      setStep(errorStep);
      setFieldErrors(errors);
    });
    formRef.current.querySelector('[aria-invalid="true"]')?.focus();
  }

  function startOver() {
    flushSync(resetForm);
    headingRef.current.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending) return;

    const { errors } = validateLead(values);
    if (hasErrorInStep(errors, step)) {
      const stepErrors = STEPS[step].fields.map((field) => [field, errors[field]]);
      showErrors(Object.fromEntries(stepErrors), step);
      return;
    }
    if (step < LAST_STEP) {
      goToStep(step + 1);
      return;
    }

    const response = await submitLead(values);
    const errorStep = [1, 2, 3].find((n) => hasErrorInStep(response.fieldErrors ?? {}, n));
    if (errorStep) showErrors(response.fieldErrors, errorStep);
    else formRef.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: "center" });
  }

  if (result?.ok) return <Confirmation result={result} takeFocus={!result.isSample} onStartOver={startOver} />;

  const fieldProps = (name) => ({
    id: `quote-${name}`,
    name,
    value: values[name],
    error: fieldErrors[name],
    onChange: (event) => updateValue(name, event.target.value),
  });
  const range = estimatePrice(values);

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      // Clips the sideways slide of a new step, so narrow screens never scroll sideways.
      className="overflow-x-clip rounded-lg border border-line bg-paper p-5 sm:p-8"
    >
      <p className="text-base font-semibold text-teal">
        Step {step} of {LAST_STEP}
      </p>
      <div aria-hidden="true" className="mt-2 grid grid-cols-3 gap-1.5">
        {Object.keys(STEPS).map((key) => (
          <span key={key} className="h-2 overflow-hidden rounded-full bg-line">
            <span
              className={`step-bar block h-full origin-left bg-teal ${Number(key) > step ? "scale-x-0" : ""}`}
            />
          </span>
        ))}
      </div>

      <div key={step} className={`space-y-6 ${lastMove.animation}`}>
        <h3 ref={headingRef} tabIndex={-1} className="mt-4 text-2xl font-bold outline-none">
          {STEPS[step].title}
        </h3>
        {step === 1 && (
          <>
            <RadioCards
              legend="Service"
              name="serviceType"
              options={SERVICES}
              value={values.serviceType}
              onChange={(value) => updateValue("serviceType", value)}
              className="sm:grid-cols-2"
            />
            <RadioCards
              legend="How soon do you need help?"
              name="urgency"
              options={URGENCIES}
              value={values.urgency}
              onChange={(value) => updateValue("urgency", value)}
              className="sm:grid-cols-3"
            />
          </>
        )}

        {step === 2 && (
          <>
            <Field
              {...fieldProps("zipCode")}
              label="ZIP code"
              inputMode="numeric"
              autoComplete="postal-code"
              required
            />
            <Field {...fieldProps("homeSize")} as="select" label="Home size (optional)">
              <option value="">Not sure</option>
              <OptionList options={HOME_SIZES} />
            </Field>
            <Field
              {...fieldProps("message")}
              as="textarea"
              rows={4}
              label="What's going on? (optional)"
            />
          </>
        )}

        {step === 3 && (
          <>
            <Field {...fieldProps("name")} label="Name" autoComplete="name" required />
            <p className="text-base text-slate">Enter an email, a phone number, or both.</p>
            <Field
              {...fieldProps("email")}
              type="email"
              label="Email"
              autoComplete="email"
            />
            <Field
              {...fieldProps("phone")}
              type="tel"
              label="Phone"
              hint="For example, (512) 555-0123"
              autoComplete="tel"
            />
            <p className="border-l-4 border-amber pl-4 text-base">
              <strong>{labelFor(SERVICES, values.serviceType)}</strong>,{" "}
              {labelFor(URGENCIES, values.urgency).toLowerCase()}, ZIP {values.zipCode}.{" "}
              {range ? `Estimated ${formatRange(range)}.` : "Add a home size to see a price range."}
            </p>
          </>
        )}
      </div>

      {/* Honeypot: hidden from people and assistive technology, but bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="quote-companyWebsite">Leave this field empty</label>
        <input
          id="quote-companyWebsite"
          name="companyWebsite"
          tabIndex={-1}
          autoComplete="off"
          value={values.companyWebsite}
          onChange={(event) => updateValue("companyWebsite", event.target.value)}
        />
      </div>

      {result?.error && (
        <div role="alert" className="mt-6 rounded-md border-2 border-rust bg-white p-4">
          <p className="font-semibold">{result.error}</p>
          {result.delivery && (
            <InspectorButton
              leadId={result.delivery.payload.id}
              className="mt-1 py-1 font-bold text-link"
            >
              View the failed delivery
            </InspectorButton>
          )}
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {step > 1 && (
          <button
            type="button"
            aria-disabled={sending}
            onClick={() => !sending && goToStep(step - 1)}
            className="btn-secondary"
          >
            Back
          </button>
        )}
        <button type="submit" aria-disabled={sending} className="btn-primary grow border-2 border-transparent sm:grow-0">
          <SwapLabel labels={SUBMIT_LABELS} active={submitLabel({ step, sending, result })} />
        </button>
      </div>
    </form>
  );
}

// A sample lead keeps focus on the "Behind the form" panel instead.
function Confirmation({ result, takeFocus, onStartOver }) {
  const { lead, delivery } = result;
  const headingRef = useRef(null);

  useEffect(() => {
    if (takeFocus) headingRef.current.focus();
  }, [takeFocus]);

  return (
    <div className="rounded-lg border border-line bg-paper p-5 sm:p-8">
      <DeliveryBadge delivery={delivery} />
      <h3 ref={headingRef} tabIndex={-1} className="mt-3 text-2xl font-bold outline-none">
        {delivery.mode === "live"
          ? `Thanks, ${lead.name}. Your request was delivered.`
          : `Thanks, ${lead.name}. Your request passed every check.`}
      </h3>
      <p className="mt-2 text-slate">
        {delivery.mode === "live"
          ? "The webhook accepted your lead. Open the Inspector to see exactly what it received."
          : "No webhook is connected to this deployment, so nothing was sent. Open the Inspector to see the payload a live webhook would receive."}
      </p>
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
        <dt className="text-slate">Service</dt>
        <dd className="font-semibold">{labelFor(SERVICES, lead.serviceType)}</dd>
        <dt className="text-slate">Estimate</dt>
        <dd className="font-semibold">
          {lead.estimatedRange ? formatRange(lead.estimatedRange) : "Needs a home size"}
        </dd>
      </dl>
      <div className="mt-7 flex flex-wrap gap-3">
        <InspectorButton leadId={lead.id} className="btn-primary">
          View payload
        </InspectorButton>
        <button type="button" onClick={onStartOver} className="btn-secondary">
          Start a new request
        </button>
      </div>
    </div>
  );
}

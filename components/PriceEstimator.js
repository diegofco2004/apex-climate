"use client";

import { estimatePrice } from "@/lib/pricing";
import { HOME_SIZES, SERVICES, URGENCIES } from "@/lib/site";
import { Field, OptionList, RadioCards } from "./FormControls";
import { useLead } from "./LeadProvider";
import PriceRange from "./PriceRange";
import Reveal from "./Reveal";

// Reads and writes the quote form's own values, so choices here carry over automatically.
export default function PriceEstimator() {
  const { values, updateValue, result, resetForm } = useLead();

  // After a finished request the form shows a confirmation, so start a fresh one with these choices.
  function startQuote() {
    if (!result?.ok) return;
    const { serviceType, homeSize, urgency } = values;
    resetForm();
    updateValue("serviceType", serviceType);
    updateValue("homeSize", homeSize);
    updateValue("urgency", urgency);
  }

  return (
    <section id="estimate" className="border-y border-line bg-sand">
      <div className="section grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <div>
          <Reveal as="h2" self className="section-title">
            Price it before you call
          </Reveal>
          <p className="mt-3 text-slate">Change any answer and the range updates right away.</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <Field
              as="select"
              id="estimate-service"
              label="Service"
              value={values.serviceType}
              onChange={(event) => updateValue("serviceType", event.target.value)}
            >
              <OptionList options={SERVICES} />
            </Field>
            <Field
              as="select"
              id="estimate-size"
              label="Home size"
              value={values.homeSize}
              onChange={(event) => updateValue("homeSize", event.target.value)}
            >
              <option value="">Not sure</option>
              <OptionList options={HOME_SIZES} />
            </Field>
            <div className="sm:col-span-2">
              <RadioCards
                legend="How soon do you need help?"
                name="estimate-urgency"
                options={URGENCIES}
                value={values.urgency}
                onChange={(value) => updateValue("urgency", value)}
                className="sm:grid-cols-3"
              />
            </div>
          </div>
        </div>
        <Reveal
          self
          className="on-dark flex flex-col justify-center rounded-lg bg-navy p-7 text-paper"
        >
          <PriceRange range={estimatePrice(values)} />
          <p className="mt-4 text-base">
            Non-binding estimate, parts and labor included. Your firm quote comes after an in-home
            visit.
          </p>
          <a href="#quote" onClick={startQuote} className="btn-primary mt-6">
            Continue with these details
          </a>
        </Reveal>
      </div>
    </section>
  );
}

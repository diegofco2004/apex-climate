"use client";

import { useSyncExternalStore } from "react";
import { clearEntries, getEntries, getServerEntries, subscribe } from "@/lib/inspector-store";
import DeliveryBadge from "./DeliveryBadge";

const SOURCES = { web_form: "Web form", ai_agent: "AI agent" };

const ERRORS = {
  timeout: "Timed out",
  http_error: "Webhook returned an error",
  network_error: "Could not connect",
};

function statusText({ mode, status, error }) {
  if (mode === "simulated") return "No request sent";
  return [status, ERRORS[error]].filter(Boolean).join(", ");
}

function Entry({ delivery, defaultOpen }) {
  const { payload } = delivery;
  const facts = [
    ["Source", SOURCES[payload.source]],
    ["HTTP status", statusText(delivery)],
    ["Duration", delivery.mode === "simulated" ? "Not measured" : `${delivery.durationMs} ms`],
  ];

  return (
    <li id={`lead-${payload.id}`} className="scroll-mt-20 border-b border-line py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold">
          <time dateTime={payload.createdAt}>
            {new Date(payload.createdAt).toLocaleString("en-US", {
              dateStyle: "medium",
              timeStyle: "medium",
            })}
          </time>
        </h3>
        <DeliveryBadge delivery={delivery} />
      </div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 text-base">
        {facts.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="text-slate">{term}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <details open={defaultOpen} className="mt-3">
        <summary className="py-1 text-base font-bold">JSON payload</summary>
        <pre
          className="on-dark mt-2 whitespace-pre-wrap rounded-md wrap-anywhere bg-navy p-4 font-mono text-sm leading-normal text-paper"
        >
          {JSON.stringify(payload, null, 2)}
        </pre>
      </details>
    </li>
  );
}

export default function Inspector({ ref }) {
  const entries = useSyncExternalStore(subscribe, getEntries, getServerEntries);

  // A click whose target is the dialog itself landed on the backdrop.
  function closeOnBackdrop(event) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="inspector-title"
      onClick={closeOnBackdrop}
      className="drawer m-0 ml-auto h-dvh max-h-none w-full max-w-xl bg-paper text-navy backdrop:bg-navy/60"
    >
      <div className="flex min-h-full flex-col px-5 pb-8 sm:px-7">
        <div className="sticky top-0 -mx-1 flex items-center justify-between gap-4 border-b border-line bg-paper px-1 py-4">
          <h2 id="inspector-title" className="text-2xl font-extrabold">
            Integration Inspector
          </h2>
          <form method="dialog">
            <button className="btn-secondary px-4 text-base">Close</button>
          </form>
        </div>
        <p className="mt-4 text-base text-slate">
          Every lead sent from this browser tab, with the exact JSON the server built. Live means it
          was posted to a real webhook. Simulated means no webhook is configured, so nothing left the
          server.
        </p>
        {entries.length === 0 ? (
          <p className="mt-8 rounded-md border border-dashed border-slate p-6 text-center">
            Nothing sent yet. Close this panel and choose &ldquo;Send a sample lead&rdquo; at the top
            of the page.
          </p>
        ) : (
          <>
            <ul>
              {entries.map((delivery, index) => (
                <Entry key={delivery.payload.id} delivery={delivery} defaultOpen={index === 0} />
              ))}
            </ul>
            <button
              type="button"
              onClick={clearEntries}
              className="mt-5 self-start py-2 text-base font-bold text-link"
            >
              Clear log
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}

"use client";

import { useRef, useSyncExternalStore } from "react";
import { getEntries, getServerEntries, subscribe } from "@/lib/inspector-store";
import { getAnnouncement, getStages } from "@/lib/pipeline";
import InspectorButton from "./InspectorButton";
import { useLead } from "./LeadProvider";
import SwapLabel from "./SwapLabel";
import { useStageSequence } from "./useStageSequence";

const STAGES = [
  ["You submit", "Use this form or the AI assistant. Both run the same server code."],
  ["The server checks", "It validates every field, then adds the ID, timestamp and price range."],
  ["The webhook gets it", "The lead goes to an automation tool such as Make as JSON."],
  ["You see the proof", "The Inspector shows the status, duration and payload."],
];

const DOTS = {
  active: "bg-amber",
  done: "bg-teal text-white",
  simulated: "bg-amber text-navy",
  failed: "bg-rust text-white",
};

const MARKS = {
  done: "m3.5 8.5 3 3 6-7",
  simulated: "M4 8h8",
  failed: "m4.5 4.5 7 7m0-7-7 7",
};

const BADGES = {
  active: "bg-amber text-navy",
  done: "bg-teal text-white",
  simulated: "bg-amber text-navy",
  failed: "bg-rust text-white",
  skipped: "border border-slate text-slate",
  unknown: "border border-slate text-slate",
};

const OPEN = "Open Integration Inspector";
const VIEW = "View payload";

/** Follows the last lead sent from the form, the sample button or the chat. */
export default function PipelinePanel() {
  const { activity } = useLead();
  const entries = useSyncExternalStore(subscribe, getEntries, getServerEntries);
  const stages = getStages(activity);
  const listRef = useRef(null);
  const { lit, resumed } = useStageSequence(activity, listRef);

  const leadId = activity?.response?.delivery?.payload.id;
  // The log can be cleared, and then there is no payload left to view.
  const canView = Boolean(leadId) && entries.some((entry) => entry.payload.id === leadId);

  return (
    <aside aria-labelledby="pipeline-title" className="lg:pt-2">
      <h3 id="pipeline-title" tabIndex={-1} className="text-2xl font-bold outline-none">
        Behind the form
      </h3>
      <InspectorButton
        leadId={canView ? leadId : undefined}
        className={`mt-4 ${canView ? "btn-primary border-2 border-transparent" : "btn-secondary"}`}
      >
        <SwapLabel labels={[OPEN, VIEW]} active={canView ? VIEW : OPEN} />
      </InspectorButton>

      <p role="status" className="sr-only">
        {getAnnouncement(activity)}
      </p>

      {/* The key gives every lead fresh elements, so its sequence starts clean. */}
      <ol key={activity?.id ?? "idle"} ref={listRef} className="mt-6 space-y-5">
        {STAGES.map(([title, text], index) => (
          <Stage
            key={title}
            title={title}
            text={text}
            stage={stages[index]}
            next={stages[index + 1]}
            lit={index < lit}
            // Once the request is on its way, the line to the server check stays filled.
            nextLit={index + 1 < lit || (index === 0 && resumed)}
            // Without a line to wait for, the dot comes first.
            dotFirst={index === 0 || (index === 1 && resumed)}
          />
        ))}
      </ol>
    </aside>
  );
}

function Stage({ title, text, stage, next, lit, nextLit, dotFirst }) {
  const { state, badge, detail } = stage;
  const reachedNext = next && !["idle", "skipped", "unknown"].includes(next.state);

  return (
    <li data-lit={lit} className={`relative pl-9 ${dotFirst ? "dot-first" : ""}`}>
      {next && (
        <span
          aria-hidden="true"
          className={`absolute -bottom-7 left-2 top-3 w-1 ${state === "idle" ? "bg-teal" : "bg-line"}`}
        >
          {reachedNext && <span data-lit={nextLit} className="stage-line absolute inset-0 bg-teal" />}
        </span>
      )}
      <span
        aria-hidden="true"
        className="absolute left-0 top-1 size-5 rounded-full border-4 border-teal bg-sand"
      >
        {DOTS[state] && (
          <span
            key={state}
            className={`stage-dot absolute -inset-1 flex items-center justify-center rounded-full ${DOTS[state]}`}
          >
            {MARKS[state] && (
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-3.5"
              >
                <path d={MARKS[state]} />
              </svg>
            )}
          </span>
        )}
      </span>
      <div className="flex items-center justify-between gap-2 lg:justify-start lg:gap-3">
        <p className="font-bold">{title}</p>
        {badge && (
          <span
            key={state}
            className={`stage-badge shrink-0 rounded px-1.5 text-sm font-bold leading-normal ${BADGES[state]}`}
          >
            {badge}
          </span>
        )}
      </div>
      {/* The description keeps its space under the result, so nothing below it moves. */}
      <div className="grid text-base text-slate">
        <p className={`col-start-1 row-start-1 ${detail ? "invisible" : ""}`}>{text}</p>
        {detail && <p className="col-start-1 row-start-1 text-navy">{detail}</p>}
      </div>
    </li>
  );
}

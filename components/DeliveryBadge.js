export default function DeliveryBadge({ delivery }) {
  const live = delivery.mode === "live";

  return (
    <span className="inline-flex gap-2 text-sm font-bold">
      <span
        className={`rounded px-2 py-0.5 ${live ? "bg-teal text-white" : "bg-amber text-navy"}`}
      >
        {live ? "Live" : "Simulated"}
      </span>
      {!delivery.ok && <span className="rounded bg-rust px-2 py-0.5 text-white">Failed</span>}
    </span>
  );
}

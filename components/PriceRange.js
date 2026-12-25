"use client";

import { useEffect, useRef, useState } from "react";
import { formatRange } from "@/lib/pricing";

const COUNT_MS = 500;
const ANNOUNCE_DELAY_MS = 700;
// As wide as any price gets. It reserves a second line on screens where long ranges wrap.
const WIDEST = formatRange({ min: 88880, max: 88880 });

/** The estimated range. It counts to a new value, and screen readers hear only the final one. */
export default function PriceRange({ range }) {
  const text = range ? formatRange(range) : "Pick a home size";
  const [announced, setAnnounced] = useState(text);

  // Waits for a pause, so quick changes don't queue up announcements.
  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(text), ANNOUNCE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <>
      <p className="font-semibold">Estimated range</p>
      <p
        aria-hidden="true"
        className="mt-1 grid font-display text-4xl font-extrabold leading-tight tabular-nums text-amber"
      >
        <span className="invisible col-start-1 row-start-1">{WIDEST}</span>
        <span className="col-start-1 row-start-1">
          {range ? <CountingRange min={range.min} max={range.max} /> : text}
        </span>
      </p>
      <p aria-live="polite" className="sr-only">
        {announced}
      </p>
    </>
  );
}

function CountingRange({ min, max }) {
  const [shown, setShown] = useState({ min, max });
  const shownRef = useRef(shown);
  const [settles, setSettles] = useState(0);

  useEffect(() => {
    // Starts from the number on screen, so a change during a count carries on smoothly.
    const from = shownRef.current;
    if (from.min === min && from.max === max) return;

    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startedAt = performance.now();
    let frame = requestAnimationFrame(function count(now) {
      const progress = instant ? 1 : Math.min(1, Math.max(0, now - startedAt) / COUNT_MS);
      const eased = 1 - (1 - progress) ** 3;
      const between = (start, end) => Math.round((start + (end - start) * eased) / 10) * 10;
      const next =
        progress === 1
          ? { min, max }
          : { min: between(from.min, min), max: between(from.max, max) };
      shownRef.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(count);
      else setSettles((current) => current + 1);
    });
    return () => cancelAnimationFrame(frame);
  }, [min, max]);

  // A new key replays the emphasis each time a count finishes.
  return (
    <span key={settles} className={`inline-block origin-left ${settles ? "price-settle" : ""}`}>
      {formatRange(shown)}
    </span>
  );
}

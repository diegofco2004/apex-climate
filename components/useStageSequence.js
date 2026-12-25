"use client";

import { useEffect, useRef, useState } from "react";

const STAGE_MS = 350;
const STAGE_COUNT = 4;
// How long the panel has to stay still before its scroll counts as finished.
const STILL_MS = 80;

/** Calls back once the element is in view and has stopped moving. Returns a cancel function. */
function whenSettled(element, callback) {
  let frame;
  let lastTop;
  let stillSince;

  function watch(now) {
    const { top } = element.getBoundingClientRect();
    if (top !== lastTop) {
      lastTop = top;
      stillSince = now;
    } else if (now - stillSince >= STILL_MS) {
      cancel();
      callback();
      return;
    }
    frame = requestAnimationFrame(watch);
  }

  // Nothing runs while the panel is off screen, however long that takes.
  const observer = new IntersectionObserver(
    ([entry]) => {
      cancelAnimationFrame(frame);
      lastTop = undefined;
      if (entry.isIntersecting) frame = requestAnimationFrame(watch);
    },
    { threshold: 0.4 },
  );
  function cancel() {
    observer.disconnect();
    cancelAnimationFrame(frame);
  }

  observer.observe(element);
  return cancel;
}

// Where a lead's sequence stands now. If the response arrives after the check was lit as "In
// progress", that stage plays again with its result.
function currentProgress(progress, { id, phase }) {
  if (progress.id !== id) return { id, phase, lit: 0, resumed: false };
  if (progress.phase === phase) return progress;
  return { ...progress, phase, lit: Math.min(progress.lit, 1), resumed: progress.lit > 1 };
}

/**
 * Decides how many stages are highlighted. The text never waits for this: only the highlights are
 * held until the user can see them. Returns { lit, resumed }.
 */
export function useStageSequence(activity, listRef) {
  const [progress, setProgress] = useState({ id: null, phase: null, lit: 0, resumed: false });
  const progressRef = useRef(progress);
  const litAtRef = useRef(0);

  useEffect(() => {
    if (!activity) return;
    const last = activity.phase === "sending" ? 2 : STAGE_COUNT;
    let timer;

    function lightNext() {
      const { lit, ...rest } = currentProgress(progressRef.current, activity);
      if (lit >= last) return;
      progressRef.current = { ...rest, lit: lit + 1 };
      litAtRef.current = performance.now();
      setProgress(progressRef.current);
      timer = setTimeout(lightNext, STAGE_MS);
    }

    const cancel = whenSettled(listRef.current, () => {
      // Lets a stage that is still playing finish first.
      const { lit, resumed } = currentProgress(progressRef.current, activity);
      const elapsed = performance.now() - litAtRef.current;
      timer = setTimeout(lightNext, lit && !resumed ? Math.max(0, STAGE_MS - elapsed) : 0);
    });
    return () => {
      cancel();
      clearTimeout(timer);
    };
  }, [activity, listRef]);

  return activity ? currentProgress(progress, activity) : { lit: 0, resumed: false };
}

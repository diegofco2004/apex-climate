"use client";

import { useRef, useState } from "react";

/** Plays the house's airflow again when a mouse enters it, unless it is still playing. */
export default function HouseReplay({ children }) {
  const houseRef = useRef(null);
  const [replays, setReplays] = useState(0);

  function replay({ pointerType }) {
    if (pointerType !== "mouse") return;
    // Finished animations aren't listed, so anything here is still waiting or running.
    if (houseRef.current.getAnimations({ subtree: true }).length > 0) return;
    setReplays(replays + 1);
  }

  // A new key recreates the drawing, which starts its CSS animations over.
  return (
    <div
      ref={houseRef}
      onPointerEnter={replay}
      className={`mx-auto w-full max-w-xl ${replays ? "house-replay" : ""}`}
    >
      <div key={replays}>{children}</div>
    </div>
  );
}

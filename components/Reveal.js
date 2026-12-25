"use client";

import { useEffect, useRef } from "react";

const STAGGER_MS = 90;

/**
 * Fades its children in once, one after another, as they scroll into view. With self, it fades in
 * as a single block instead. Items are hidden only after JavaScript loads and only if they are
 * still below the screen. CSS ignores this when the user prefers reduced motion.
 */
export default function Reveal({ as: Element = "div", self = false, className, children }) {
  const elementRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (changes) => {
        changes
          .filter((change) => change.isIntersecting)
          .forEach(({ target }, index) => {
            target.style.setProperty("--reveal-delay", `${index * STAGGER_MS}ms`);
            target.dataset.reveal = "shown";
            observer.unobserve(target);
          });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const items = self ? [elementRef.current] : [...elementRef.current.children];
    for (const item of items) {
      if (item.getBoundingClientRect().top < window.innerHeight) continue;
      item.dataset.reveal = "hidden";
      observer.observe(item);
    }
    return () => {
      observer.disconnect();
      items.forEach((item) => delete item.dataset.reveal);
    };
  }, [self]);

  return (
    <Element ref={elementRef} className={className}>
      {children}
    </Element>
  );
}

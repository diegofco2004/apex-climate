"use client";

import { useRef, useState } from "react";
import { NAV_LINKS } from "@/lib/site";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);

  function handleKeyDown(event) {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    buttonRef.current.focus();
  }

  return (
    <div className="lg:hidden" onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="btn px-2 text-base underline underline-offset-4"
      >
        Menu
      </button>
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        hidden={!open}
        className="absolute inset-x-0 top-full border-y border-line bg-paper px-4 py-2 shadow-lg sm:px-6"
      >
        {NAV_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className="block border-b border-sand py-3 font-semibold last:border-0"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

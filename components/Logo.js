import { COMPANY } from "@/lib/site";

export default function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-lg font-extrabold leading-none tracking-tight">
      <svg viewBox="0 0 32 24" className="h-6 w-8 shrink-0" aria-hidden="true">
        <path
          d="M3 20 16 4l13 16"
          fill="none"
          stroke="var(--color-rust)"
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path d="M11 21h10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {COMPANY.name}
    </span>
  );
}

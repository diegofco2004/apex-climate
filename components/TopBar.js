import InspectorButton from "./InspectorButton";
import SampleLeadButton from "./SampleLeadButton";

export default function TopBar() {
  return (
    <aside aria-label="Demo notice" className="on-dark bg-navy text-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 text-sm sm:px-6">
        {/* display: none also hides the unused version from screen readers. */}
        <p className="sm:hidden">
          Portfolio demo: form → API → webhook. Use made-up details only.
        </p>
        <p className="hidden sm:block">
          Portfolio demo: form → API → webhook. Fictional company, so please don&apos;t enter real
          personal data.
        </p>
        <div className="flex flex-wrap items-center gap-x-5">
          <SampleLeadButton />
          <InspectorButton className="min-h-9 underline underline-offset-4 hover:text-amber">
            Integration Inspector
          </InspectorButton>
        </div>
      </div>
    </aside>
  );
}

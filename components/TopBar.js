import InspectorButton from "./InspectorButton";
import SampleLeadButton from "./SampleLeadButton";

export default function TopBar() {
  return (
    <aside aria-label="Demo notice" className="on-dark bg-navy text-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 text-sm sm:px-6">
        {/* display: none also hides the unused version from screen readers. */}
        <p className="sm:hidden">
          Portfolio demo: turns requests into clean leads, automatically. Use made-up details.
        </p>
        <p className="hidden sm:block">
          Portfolio demo: a form and AI chat turn requests into clean leads, automatically. Fictional
          company, so use made-up details.
        </p>
        <div className="flex flex-wrap items-center gap-x-5">
          <SampleLeadButton />
          <InspectorButton className="min-h-9 text-link hover:text-amber">
            Integration Inspector
          </InspectorButton>
        </div>
      </div>
    </aside>
  );
}

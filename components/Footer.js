import { COMPANY, NAV_LINKS } from "@/lib/site";
import InspectorButton from "./InspectorButton";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="on-dark bg-navy text-paper">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 pb-28 pt-12 sm:px-6 md:flex-row">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-base">
            Fictional company built as a portfolio project. The phone number is not in service.
          </p>
          <a href={COMPANY.phoneHref} className="mt-2 inline-block py-1 font-bold hover:text-amber">
            {COMPANY.phone}
          </a>
        </div>
        <nav aria-label="Footer" className="flex flex-col items-start text-base">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="py-1.5 hover:text-amber">
              {link.label}
            </a>
          ))}
          <InspectorButton className="py-1.5 underline underline-offset-4 hover:text-amber">
            Open Integration Inspector
          </InspectorButton>
        </nav>
      </div>
    </footer>
  );
}

import { COMPANY, NAV_LINKS } from "@/lib/site";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="#main" aria-label={`${COMPANY.name}, back to top`} className="max-w-40 sm:max-w-none">
          <Logo />
        </a>
        <nav aria-label="Main" className="hidden gap-6 text-base font-semibold lg:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="py-2 hover:text-rust">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#quote" className="btn-primary whitespace-nowrap text-base max-sm:px-3">
            Get a quote
          </a>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

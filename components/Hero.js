import { COMPANY } from "@/lib/site";
import HouseDiagram from "./HouseDiagram";
import HouseReplay from "./HouseReplay";
import Icon from "./Icon";

const TRUST_POINTS = [
  "Price range before anyone visits",
  "No-heat and no-cooling calls go first",
  "Written estimate before work starts",
];

export default function Hero() {
  return (
    <section className="border-b border-line bg-sand">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="font-semibold text-teal">
            Heating and cooling in {COMPANY.city}, {COMPANY.region}
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Know the price range before we knock.
          </h1>
          <p className="mt-5 max-w-xl text-xl text-slate">
            Tell us what&apos;s wrong and how big your home is. You&apos;ll see a realistic range
            right away, then we follow up with a firm quote.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#quote" className="btn-primary">
              Request a quote
            </a>
            <a href="#estimate" className="btn-secondary">
              See price ranges
            </a>
          </div>
          <ul className="mt-8 space-y-2">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3 font-semibold">
                <Icon name="check" className="size-5 shrink-0 text-rust" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <HouseReplay>
          <HouseDiagram />
        </HouseReplay>
      </div>
    </section>
  );
}

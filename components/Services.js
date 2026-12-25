import { SERVICES } from "@/lib/site";
import Icon from "./Icon";
import Reveal from "./Reveal";
import ServiceLink from "./ServiceLink";

export default function Services() {
  return (
    <section id="services" className="section">
      <Reveal as="h2" self className="section-title">
        What we fix, install and maintain
      </Reveal>
      <Reveal as="ul" className="mt-10 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((service) => (
          // The card inside moves, not the list item, so the pointer never slips off its edge.
          <li key={service.id} className="service border-b border-r border-line">
            <div className="service-card relative flex h-full flex-col p-6">
              <Icon name={service.icon} className={`size-8 text-rust icon-${service.icon}`} />
              <h3 className="mt-4 text-xl font-bold">{service.label}</h3>
              <p className="mb-4 mt-2 text-slate">{service.description}</p>
              <ServiceLink serviceType={service.id} label={service.label} />
            </div>
          </li>
        ))}
      </Reveal>
    </section>
  );
}

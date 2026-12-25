import { SERVICES } from "@/lib/site";
import Icon from "./Icon";
import ServiceLink from "./ServiceLink";

export default function Services() {
  return (
    <section id="services" className="section">
      <h2 className="section-title">What we fix, install and maintain</h2>
      <ul className="mt-10 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((service) => (
          <li key={service.id} className="flex flex-col border-b border-r border-line p-6">
            <Icon name={service.icon} className="size-8 text-rust" />
            <h3 className="mt-4 text-xl font-bold">{service.label}</h3>
            <p className="mb-4 mt-2 text-slate">{service.description}</p>
            <ServiceLink serviceType={service.id} label={service.label} />
          </li>
        ))}
      </ul>
    </section>
  );
}

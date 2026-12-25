import PipelinePanel from "./PipelinePanel";
import QuoteForm from "./QuoteForm";
import Reveal from "./Reveal";

export default function QuoteSection() {
  return (
    <section id="quote" className="border-t border-line bg-sand">
      <div className="section grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <div>
          <Reveal as="h2" self className="section-title">
            Request your quote
          </Reveal>
          <p className="mb-8 mt-3 text-slate">Three short steps. Use made-up details, please.</p>
          <QuoteForm />
        </div>
        <PipelinePanel />
      </div>
    </section>
  );
}

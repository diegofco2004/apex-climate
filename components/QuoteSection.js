import InspectorButton from "./InspectorButton";
import QuoteForm from "./QuoteForm";

const PIPELINE = [
  ["You submit", "Use this form or the AI assistant. Both run the same server code."],
  ["The server checks", "It validates every field, then adds the ID, timestamp and price range."],
  ["The webhook gets it", "The lead goes to an automation tool such as Make as JSON."],
  ["You see the proof", "The Inspector shows the status, duration and payload."],
];

export default function QuoteSection() {
  return (
    <section id="quote" className="border-t border-line bg-sand">
      <div className="section grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <div>
          <h2 className="section-title">Request your quote</h2>
          <p className="mb-8 mt-3 text-slate">Three short steps. Use made-up details, please.</p>
          <QuoteForm />
        </div>
        <aside aria-labelledby="pipeline-title" className="lg:pt-2">
          <h3 id="pipeline-title" className="text-2xl font-bold">
            Behind the form
          </h3>
          <ol className="mt-6 space-y-5 border-l-4 border-teal pl-5">
            {PIPELINE.map(([title, text]) => (
              <li key={title}>
                <p className="font-bold">{title}</p>
                <p className="text-base text-slate">{text}</p>
              </li>
            ))}
          </ol>
          <InspectorButton className="btn-secondary mt-7">Open Integration Inspector</InspectorButton>
        </aside>
      </div>
    </section>
  );
}

import Reveal from "./Reveal";

const QUESTIONS = [
  {
    question: "How accurate is the online price range?",
    answer:
      "It's a non-binding estimate based on the service, your home size and how soon you need help. The firm quote comes after a technician sees the equipment.",
  },
  {
    question: "What counts as an emergency?",
    answer:
      "No heat in cold weather, no cooling in extreme heat, or a system that is leaking water or tripping breakers. Emergency calls cost more, and the estimator shows by how much.",
  },
  {
    question: "What if I smell gas or my carbon monoxide alarm goes off?",
    answer:
      "Leave the home immediately. Once you're outside, call 911 or your gas utility. Don't use this form for a gas or carbon monoxide emergency.",
  },
  {
    question: "Should I repair or replace an old system?",
    answer:
      "Repair usually makes sense when the system is under 10 years old and the fix is minor. For older systems with a major failure, compare both ranges in the estimator.",
  },
  {
    question: "What happens to the details I submit here?",
    answer:
      "This is a portfolio demo, so please use made-up details. A submission goes to a webhook if one is connected, and a copy stays in this browser tab so you can inspect it. Messages to the AI assistant are processed by Google Gemini.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="border-t border-line">
      <div className="section grid gap-10 lg:grid-cols-[1fr_2fr]">
        <Reveal as="h2" self className="section-title">
          Questions people ask first
        </Reveal>
        <Reveal className="border-t border-line">
          {QUESTIONS.map(({ question, answer }) => (
            <details key={question} name="faq" className="faq group border-b border-line">
              <summary className="flex list-none items-center justify-between gap-4 py-4 text-xl font-bold hover:text-rust [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden="true" className="relative size-4 shrink-0 text-rust">
                  <span className="absolute inset-x-0 top-1.5 h-0.75 bg-current" />
                  <span className="faq-bar absolute inset-y-0 left-1.5 w-0.75 bg-current group-open:scale-y-0" />
                </span>
              </summary>
              <p className="max-w-2xl pb-5 text-slate">{answer}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

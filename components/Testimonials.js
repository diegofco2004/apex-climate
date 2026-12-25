import Reveal from "./Reveal";

const TESTIMONIALS = [
  {
    quote:
      "The AC quit on a Saturday in August. The range I saw online matched the final bill, which I did not expect.",
    author: "Sample customer, South Austin",
  },
  {
    quote:
      "They sealed two leaky ducts instead of selling me a new system. The back bedroom finally cools down.",
    author: "Sample customer, Round Rock",
  },
  {
    quote: "I filled out the form at lunch and knew what I'd be spending before the visit.",
    author: "Sample customer, Mueller",
  },
];

export default function Testimonials() {
  return (
    <section id="reviews" className="section">
      <Reveal as="h2" self className="section-title">
        What customers say
      </Reveal>
      <p className="mt-3 text-slate">
        Sample content. These quotes were written for this demo and are not real reviews.
      </p>
      <Reveal as="ul" className="mt-10 grid gap-8 lg:grid-cols-3">
        {TESTIMONIALS.map(({ quote, author }) => (
          <li key={author}>
            <figure className="border-t-4 border-amber pt-5">
              <blockquote className="text-xl leading-snug">&ldquo;{quote}&rdquo;</blockquote>
              <figcaption className="mt-4 text-base text-slate">{author}</figcaption>
            </figure>
          </li>
        ))}
      </Reveal>
    </section>
  );
}

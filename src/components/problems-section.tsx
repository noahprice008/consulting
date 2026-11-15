import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BOOK_HREF, startWithProblem } from "@/components/sales-sections";

const problems = [
  {
    id: "website",
    title: "People find you, then call someone else",
    gain: "More enquiries from the visitors you already get",
    before: "Your page looks dated on a phone, so people leave and ring the next business on the list.",
    after: "A fast site that shows your best work and reviews, with a one-tap way to ask for a quote, day or night.",
  },
  {
    id: "retyping",
    title: "You type the same details three times",
    gain: "Hours of admin back every week",
    before: "One enquiry means copying the same details into a quote, a customer list and a calendar.",
    after: "One enquiry fills in all three on its own, using the tools you already pay for.",
  },
  {
    id: "after-hours",
    title: "Evening enquiries wait until morning",
    gain: "You stop losing work to whoever replies first",
    before: "A message lands at 9pm and sits there. By morning they've booked someone else.",
    after: "An assistant answers common questions straight away and leaves you a short summary of the serious ones.",
  },
  {
    id: "diary",
    title: "Phone tag, quiet quotes and no-shows",
    gain: "A full diary without chasing anyone",
    before: "You chase people to book them in, quotes go quiet, and a no-show costs you the slot.",
    after: "Customers book into your real availability, get reminders, and quiet quotes get a polite follow-up.",
  },
];

type Problem = (typeof problems)[number];

function Detail({ problem }: { problem: Problem }) {
  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        <div>
          <dt className="text-sm font-bold text-muted-foreground">Today</dt>
          <dd className="mt-1.5 text-muted-foreground">{problem.before}</dd>
        </div>
        <div>
          <dt className="text-sm font-bold text-primary">Once we've fixed it</dt>
          <dd className="mt-1.5 font-semibold text-foreground">{problem.after}</dd>
        </div>
      </dl>
      <Button asChild className="mt-5 w-full sm:w-auto">
        <a href={BOOK_HREF} onClick={() => startWithProblem(problem.title)}>
          Fix this one for me <ArrowRight aria-hidden="true" />
        </a>
      </Button>
    </>
  );
}

/**
 * Four problems in the space of one. On a phone each row opens in place;
 * on a wide screen the list sits beside a single panel that changes.
 */
export function ProblemsSection() {
  const [open, setOpen] = useState(0);
  const active = problems[open] ?? problems[0]!;

  const pick = (i: number) => {
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    setOpen((current) => (!wide && current === i ? -1 : i));
  };

  return (
    <section id="solutions" className="scroll-mt-20 bg-background py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <h2 className="max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">Four everyday problems we fix for good.</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Pick the one that sounds like your week. We'll fix it with the simplest thing that works.
        </p>

        <div className="mt-8 grid gap-6 lg:mt-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          <ul className="flex flex-col gap-2.5">
            {problems.map((problem, i) => {
              const on = i === open;
              return (
                <li
                  key={problem.id}
                  className={`rounded-2xl border transition-colors ${on ? "border-primary/60 bg-card" : "bg-background hover:border-primary/30"}`}
                >
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    aria-expanded={on}
                    aria-controls={`problem-${problem.id}`}
                    className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:px-5 md:py-4"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-extrabold leading-snug md:text-lg">{problem.title}</span>
                      <span className={`mt-0.5 block text-sm font-semibold ${on ? "text-primary" : "text-muted-foreground"}`}>
                        {problem.gain}
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform lg:-rotate-90 ${on ? "rotate-180 text-primary lg:-rotate-90" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                  {/* Phone: the answer opens right under the row. */}
                  {on && (
                    <div id={`problem-${problem.id}`} className="animate-step-in border-t px-4 pb-5 pt-4 lg:hidden">
                      <Detail problem={problem} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Wide screens: one panel beside the list. */}
          <div
            aria-live="polite"
            className="hidden rounded-3xl border bg-secondary p-9 lg:flex lg:flex-col lg:justify-center xl:p-11"
          >
            <div key={active.id} className="animate-step-in">
              <h3 className="text-2xl font-extrabold leading-snug xl:text-3xl">{active.gain}.</h3>
              <div className="mt-7">
                <Detail problem={active} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

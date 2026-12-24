import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { trackSampleOpened } from "@/lib/tracking";

/** An invented business, clearly labelled as an example. */
const IDEAS = [
  { title: "Reply to new enquiries straight away", now: "Calls and messages wait until the evening.", fix: "An automatic reply takes the job details and offers a time to talk.", saves: "about 2.5 hours a week" },
  { title: "Follow up quotes automatically", now: "Quotes are chased from memory, so some are forgotten.", fix: "A polite reminder goes out until the customer answers.", saves: "about 2 hours a week" },
  { title: "Turn finished jobs into invoices", now: "Job details are typed again at night.", fix: "Marking a job as done creates the invoice for you to check and send.", saves: "about 1.5 hours a week" },
] as const;

export function SampleReport() {
  const [opened, setOpened] = useState(false);
  return (
    <section id="sample" aria-labelledby="sample-heading" className="scroll-mt-20 border-b bg-background py-10 md:py-14">
      <div className="mx-auto max-w-3xl px-5 lg:px-8">
        <h2 id="sample-heading" className="text-2xl font-extrabold leading-tight md:text-3xl">See what you get</h2>
        <div className="mt-5 rounded-2xl border bg-card p-5 shadow-lg">
          <p className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-primary">Example, not a real client</p>
          <p className="mt-3 text-lg font-extrabold">A three-person plumbing business</p>
          <p className="mt-1 text-sm text-foreground/75">Three ways to win back about 6 hours a week.</p>
          <button
            type="button"
            aria-expanded={opened}
            aria-controls="sample-body"
            onClick={() => { if (!opened) trackSampleOpened(); setOpened(!opened); }}
            className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-primary text-sm font-bold text-primary"
          >
            {opened ? "Close the sample" : "Open the sample report"}
            <ChevronDown className={`size-4 ${opened ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          <div id="sample-body" hidden={!opened}>
            <ol className="mt-5 grid gap-4">
              {IDEAS.map((idea, i) => (
                <li key={idea.title} className="border-t pt-4">
                  <h3 className="text-base font-extrabold">{i + 1}. {idea.title}</h3>
                  <p className="mt-1 text-sm text-foreground/75"><b>Today:</b> {idea.now}</p>
                  <p className="text-sm text-foreground/75"><b>The fix:</b> {idea.fix}</p>
                  <p className="mt-1 text-sm font-bold text-primary">Saves {idea.saves}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-muted-foreground">Times are illustrative. Your report is based on how your own business works.</p>
            <a href="#book" className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">Book my free video call</a>
          </div>
        </div>
      </div>
    </section>
  );
}

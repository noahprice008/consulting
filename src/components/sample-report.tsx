import { ChevronDown } from "lucide-react";
import { trackSampleOpened } from "@/lib/tracking";

/** An invented business, clearly labelled as an example. */
const IDEAS = [
  { title: "Reply to new customers straight away", now: "Calls and messages wait until the evening.", fix: "An automatic reply takes the job details and offers a time to talk.", saves: "about 2.5 hours a week" },
  { title: "Follow up quotes automatically", now: "Quotes are chased from memory, so some are forgotten.", fix: "A polite reminder goes out until the customer answers.", saves: "about 2 hours a week" },
  { title: "Turn finished jobs into invoices", now: "Job details are typed again at night.", fix: "Marking a job as done creates the invoice, ready to check and send.", saves: "about 1.5 hours a week" },
] as const;

/** A small link that unfolds an illustrative review. */
export function SampleReview() {
  return (
    <details id="sample" className="group mt-5 scroll-mt-24" onToggle={(event) => { if (event.currentTarget.open) trackSampleOpened(); }}>
      <summary className="mx-auto flex min-h-12 w-full cursor-pointer list-none items-center justify-center gap-2 rounded-full border border-primary/40 bg-card px-6 font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-fit [&::-webkit-details-marker]:hidden">
        See a sample review
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="mt-3 rounded-2xl border bg-card p-5">
        <p className="text-sm font-bold text-primary">Illustrative example, not a real client</p>
        <h3 className="mt-1 text-lg font-extrabold">A three-person plumbing business</h3>
        <ol className="mt-3 grid gap-4 md:grid-cols-3 md:gap-6">
          {IDEAS.map((idea, index) => (
            <li key={idea.title} className="border-t pt-3 text-[0.9375rem] text-foreground/80">
              <h4 className="font-extrabold text-foreground">{index + 1}. {idea.title}</h4>
              <p className="mt-1"><b>Today:</b> {idea.now}</p>
              <p><b>The fix:</b> {idea.fix}</p>
              <p className="mt-1"><b>Could save:</b> {idea.saves}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-muted-foreground">The times are made up to show the format. Your review is based on how your own business works.</p>
      </div>
    </details>
  );
}

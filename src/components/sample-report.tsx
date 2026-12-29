import { useSeen } from "@/hooks/use-seen";
import { trackSampleOpened } from "@/lib/tracking";

/** An invented business, clearly labelled as an example. `hours` add up to the total on the report. */
const IDEAS = [
  { title: "Reply to new customers straight away", now: "Calls and messages wait until the evening.", fix: "An automatic reply takes the job details and offers a time to talk.", hours: 2.5 },
  { title: "Follow up quotes automatically", now: "Quotes are chased from memory, so some are forgotten.", fix: "A polite reminder goes out until the customer answers.", hours: 2 },
  { title: "Turn finished jobs into invoices", now: "Job details are typed again at night.", fix: "Marking a job as done creates the invoice, ready to check and send.", hours: 1.5 },
] as const;
const TOTAL = IDEAS.reduce((sum, idea) => sum + idea.hours, 0);

/** An illustrative review, shown the way a customer would see it: a report on a screen. */
export function SampleReview() {
  const ref = useSeen<HTMLDivElement>(trackSampleOpened);
  return (
    <div id="sample" ref={ref} className="scroll-mt-24">
      <div className="report">
        <div className="report-top">
          <span>Example Time-Saver Review</span>
          <span>Not a real client</span>
        </div>
        <div className="report-page">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h3 className="max-w-md text-2xl font-extrabold leading-tight md:text-3xl">A three-person plumbing business</h3>
            <p className="leading-snug"><b className="block text-3xl font-extrabold tabular-nums text-[#1d4fd8] md:text-4xl">About {TOTAL} hours</b>a week could be saved</p>
          </div>
          <ol className="mt-5 md:mt-7">
            {IDEAS.map((idea, index) => (
              <li key={idea.title} className="grid gap-x-8 gap-y-1 border-t border-[#d5deeb] py-3 md:grid-cols-[1fr_9.5rem] md:py-5">
                <h4 className="text-lg md:col-start-1 md:row-start-1 font-extrabold leading-snug">{index + 1}. {idea.title}</h4>
                <p className="font-bold text-[#1d4fd8] md:col-start-2 md:row-start-1 md:text-right">{idea.hours} hours a week</p>
                <p className="hidden text-[#3d4a63] md:col-span-2 md:block"><span className="hidden md:inline"><b>Today:</b> {idea.now} </span><b>The fix:</b> {idea.fix}</p>
                <span aria-hidden="true" className="mt-1.5 hidden h-2 md:block overflow-hidden rounded-full bg-[#e3eaf5] md:col-span-2"><span className="block h-full rounded-full bg-[#2f7de0]" style={{ width: `${(idea.hours / TOTAL) * 200}%` }} /></span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="mt-10 text-center text-sm text-muted-foreground md:mt-16">The times are made up to show the format. Your review is based on how your own business works.</p>
    </div>
  );
}

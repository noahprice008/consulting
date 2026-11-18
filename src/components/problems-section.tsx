import { ArrowRight, CalendarCheck, Check, Copy, Megaphone, MessagesSquare, Receipt, Smartphone, type LucideIcon } from "lucide-react";
import { BOOK_HREF, startWithProblem } from "@/components/sales-sections";

type Problem = {
  id: string;
  icon: LucideIcon;
  tag: string;
  title: string;
  before: string;
  after: string;
};

const problems: Problem[] = [
  {
    id: "social-quiet",
    icon: Megaphone,
    tag: "Social media",
    title: "Your social pages have gone quiet",
    before: "No time to post, so your pages look like you've closed.",
    after: "Posts written and published for you every week. You just approve.",
  },
  {
    id: "messages",
    icon: MessagesSquare,
    tag: "Social media",
    title: "Messages and comments go unanswered",
    before: "A question lands at 9pm. By morning they've gone elsewhere.",
    after: "Common questions answered straight away, day and night.",
  },
  {
    id: "bookings",
    icon: CalendarCheck,
    tag: "App · Website",
    title: "Phone tag to book every job",
    before: "Back-and-forth calls to find a time, then a no-show.",
    after: "Customers book your real free slots and get reminders.",
  },
  {
    id: "retyping",
    icon: Copy,
    tag: "Admin",
    title: "You type the same details three times",
    before: "One enquiry copied into a quote, a customer list and a calendar.",
    after: "One enquiry fills in all three on its own.",
  },
  {
    id: "chasing",
    icon: Receipt,
    tag: "Admin",
    title: "Quotes go quiet, invoices go unpaid",
    before: "Evenings spent chasing people who said they'd get back to you.",
    after: "Polite follow-ups and payment reminders sent for you.",
  },
  {
    id: "found",
    icon: Smartphone,
    tag: "App · Website",
    title: "People find you, then call someone else",
    before: "Your page looks dated on a phone, so they move on.",
    after: "A fast, modern app or site with a one-tap way to get in touch.",
  },
];

/**
 * Six problem cards. Phone: one swipeable row. Tablet: 2 columns. Desktop: 3 columns.
 * Each whole card starts the intake with that problem pre-selected.
 */
export function ProblemsSection() {
  return (
    <section id="solutions" className="relative scroll-mt-20 overflow-hidden bg-background py-16 md:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-primary">What we fix</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight md:text-5xl">Sound familiar? We fix these for good.</h2>
          </div>
          <p className="max-w-sm text-base text-muted-foreground md:text-right">
            Pick the one that sounds like your week. We'll fix it with the simplest thing that works.
          </p>
        </div>

        <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 md:mt-12 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {problems.map((p) => {
            const Icon = p.icon;
            return (
              <li key={p.id} className="w-[84%] shrink-0 snap-start sm:w-auto">
                <a
                  href={BOOK_HREF}
                  onClick={() => startWithProblem(p.title)}
                  className="group flex h-full flex-col rounded-2xl border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/60 text-primary-foreground shadow-md shadow-primary/25 transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-primary/25 bg-primary/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
                      {p.tag}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-extrabold leading-snug">{p.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{p.before}</p>

                  <p className="mt-4 flex gap-2 border-t pt-4 text-sm font-semibold text-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" />
                    <span>{p.after}</span>
                  </p>

                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-primary">
                    Fix this one for me
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-center text-xs text-muted-foreground sm:hidden">Swipe to see all six →</p>
      </div>
    </section>
  );
}

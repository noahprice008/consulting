import { useLocalizedPrice } from "@/hooks/use-currency";
import { appPlans, socialPlans, packages, extras, terms, FOUNDING_OFFER, SOCIAL_PAYMENT_NOTE, getPackage } from "@/lib/pricing";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

type QA = { q: string; a: React.ReactNode };

const GUARANTEE = `${terms.guarantee} We agree what your system will do in writing before we start, so there's no grey area.`;

function PriceList() {
  const { money } = useLocalizedPrice();
  return (
    <>
      <ul className="space-y-2">
        {[...appPlans, ...socialPlans].map((p) => (
          <li key={p.id} className="flex gap-3"><span aria-hidden="true" className="font-bold text-primary">✓</span>
            <span><strong className="font-extrabold text-foreground">{p.name}</strong> — {p.kind === "social" ? `${SOCIAL_PAYMENT_NOTE} ` : <>{money(p.build)} to build it, which includes your first month, then </>}{money(p.monthly)}/month. {p.tagline}.</span>
          </li>
        ))}
        {packages.map((p) => (
          <li key={p.id} className="flex gap-3"><span aria-hidden="true" className="font-bold text-primary">✓</span>
            <span><strong className="font-extrabold text-foreground">{p.name}</strong> (website) — {money(p.setup)} to build it, which includes your first month, then {money(p.monthly)}/month. {p.tagline}.</span>
          </li>
        ))}
        <li className="flex gap-3"><span aria-hidden="true" className="font-bold text-primary">✓</span><span><strong className="font-extrabold text-foreground">{extras.audit.name}</strong> — {money(extras.audit.price)}, deducted from your build fee if you go ahead, up to the full build fee.</span></li>
        <li className="flex gap-3"><span aria-hidden="true" className="font-bold text-primary">✓</span><span><strong className="font-extrabold text-foreground">{extras.storePublishing.name}</strong> — from {money(extras.storePublishing.price)}, in your own Apple and Google accounts.</span></li>
      </ul>
      <p className="mt-3">{terms.tax} <a href="https://elevex.digital/pricing" className="font-semibold text-primary hover:text-electric">Compare plans →</a></p>
    </>
  );
}


const groups: { category: string; items: QA[] }[] = [
  {
    category: "How it works & our guarantee",
    items: [
      { q: "What's free, exactly?", a: "Your preview. You answer a few questions, we build a real, working version of what you asked for, and we show it to you on a short video call. You don't pay anything — and we don't ask for payment details — until you've seen it and want to go ahead." },
      { q: "How long does it take to go live?", a: `It depends on the package and on how quickly we get your content (logo, photos, wording). As a guide: ${getPackage("launch").name} takes about 2 weeks, ${getPackage("grow").name} 3–4 weeks and ${getPackage("scale").name} 4–6 weeks. We give you a date in writing before we start, and keep you posted along the way.` },
      { q: "When do you pay?", a: "After you've seen your free preview and agreed on the call. You pay the one-off build fee, which already includes your first month, and we start building. Your monthly payment begins the month after that. No hidden extras, no surprise invoices." },
      { q: "What's the launch guarantee?", a: GUARANTEE },
      { q: "What happens in the first 30 days after launch?", a: "That's your settle-in period. Ask for as many small changes as you like — wording, photos, a form field, a reminder time — and we'll show you and your team how everything works." },
    ],
  },
  {
    category: "Pricing & your monthly plan",
    items: [
      { q: "How much does it cost?", a: <PriceList /> },
      { q: "Why is there a build fee?", a: "Because building your system properly takes real work — design, setup, connecting your tools and testing. A fair build fee keeps the monthly price low and means every client gets proper attention, rather than rushed free builds that nobody looks after. Your first month is included in it." },
      { q: "Is there a contract?", a: "No. Once your first month is paid you can stop whenever you like, and you won't be charged again. Many website plans lock you in for 12–36 months; we'd rather keep you because it's working." },
      { q: "What's different for founding clients?", a: `${terms.founding} In return we ask for ${FOUNDING_OFFER.ask}. It applies to apps, social media and websites.` },
      {
        q: "What does the monthly plan cover?",
        a: (
          <>
            <p>Everything needed to keep your system running smoothly and getting better:</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-primary">Included every month</p>
                <ul className="mt-3 space-y-2">
                  {[
                    "Hosting, security and daily backups",
                    "Keeping everything updated and working",
                    "Monitoring your automations and AI",
                    "Support when you need it",
                    "Hours of changes (1, 2 or 4 depending on package)",
                  ].map((item) => <li key={item} className="flex gap-3"><span aria-hidden="true" className="font-bold text-primary">✓</span><span>{item}</span></li>)}
                </ul>
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-foreground">Quoted separately, always up front</p>
                <ul className="mt-3 space-y-2">
                  {[
                    "Big new features or extra pages",
                    "Automations beyond your package",
                    "Connecting extra tools",
                    "Moving up a package (just the difference)",
                  ].map((item) => <li key={item} className="flex gap-3"><span aria-hidden="true" className="font-bold text-muted-foreground">+</span><span>{item}</span></li>)}
                </ul>
              </div>
            </div>
          </>
        ),
      },
      { q: "Do you charge extra for AI and text messages?", a: "Normal use is included in your plan. If your business sends very large volumes of texts or AI conversations, we tell you in advance and agree a fair top-up before anything changes — never after." },
      { q: "If you cancel, do you lose your site and data?", a: "Your domain, content and customer data are yours from day one. We export them in standard formats and hand over the domain, and your social accounts were always yours. What we host stays online until the end of the month you've paid for, then comes down. Nothing held hostage." },
    ],
  },
  {
    category: "Our Services & Technology Integrations",
    items: [
      {
        q: "What types of digital solutions do you build?",
        a: (
          <>
            <p>ELEVEX connects all of your digital pieces under a single, reliable partner. Our four core pillars are:</p>
            <ol className="mt-3 space-y-2">
              {[
                ["A website that wins the job", "before: visitors judge an outdated site and call someone else. After: a fast, mobile-first site that shows your work, your reviews and a quote request within one tap."],
                ["An end to manual admin", "before: quotes typed twice, leads copied into a CRM by hand, follow-ups forgotten. After: one enquiry updates every tool you already use, on its own."],
                ["Answers at 9pm, not 9am", "before: after-hours enquiries sit unread overnight. After: common questions get answered instantly and hot leads are qualified before you open the laptop."],
                ["A diary that fills itself", "before: chasing quotes and losing slots to no-shows. After: customers book themselves in, get reminded automatically, and nothing goes cold."],
              ].map(([title, copy], index) => <li key={title} className="flex gap-3"><span className="font-extrabold text-primary">{index + 1}.</span><span><strong className="font-extrabold text-foreground">{title}</strong> — {copy}</span></li>)}
            </ol>
          </>
        ),
      },
      { q: "Can you connect the software tools your business already uses?", a: "We design systems that respect the tools you already use. Whether it's Gmail, Outlook, HubSpot, Xero, Stripe or an industry-specific CRM, we connect them so information moves between them on its own and you never type the same thing twice. If you'd rather replace an outdated or expensive tool entirely, we can handle that migration too." },
      { q: "Can you build custom AI for your business?", a: "Yes. We use the latest AI models to build assistants that answer your customers, sort enquiries, draft replies and summaries, and handle routine admin. We keep it practical: if AI isn't the simplest way to solve a problem, we'll tell you." },
      { q: "Do you provide branding, content, or graphic design services?", a: "Yes. In addition to designing and developing your core responsive website, we offer branding, graphic design, video, and content support as optional add-ons to ensure your digital presence is completely tailored to your vision." },
    ],
  },
  {
    category: "Who We Work With & Support",
    items: [
      {
        q: "What industries or business types do you work with?",
        a: (
          <>
            <p>We build custom, outcome-focused solutions for growing local businesses and professional services. We frequently work with:</p>
            <ul className="mt-3 space-y-2">
              {[
                ["Tradesmen & Contractors", "helping them manage quotes, scheduling, jobs, and follow-ups without the tedious paperwork."],
                ["Consultants & Professional Services", "building high-credibility digital experiences that drive a steady flow of qualified inquiries."],
                ["Security & Facilities Firms", "setting up connected scheduling, instant reporting, and seamless client communication."],
                ["Wellness Studios & Clinics", "implementing automated bookings, reminders, and client management systems that run themselves."],
                ["Property Managers & Realtors", "automating maintenance requests, tenant applications, and listing follow-ups so nothing sits unanswered overnight."],
              ].map(([title, copy]) => <li key={title} className="flex gap-3"><span aria-hidden="true" className="font-bold text-primary">✓</span><span><strong className="font-extrabold text-foreground">{title}</strong> — {copy}</span></li>)}
            </ul>
          </>
        ),
      },
      { q: "How do you request changes once you're live?", a: "Just email or message us. Small changes — wording, photos, a reminder time, a tweak to your AI assistant — come out of the monthly hours in your plan, and in your first 30 days they're unlimited. Bigger additions are quoted up front before we start." },
      { q: "What if your business grows and you need more later?", a: "Move up a package whenever you like — you only pay the difference in setup, and the new monthly price starts the following month. Or add a single feature, quoted up front." },
    ],
  },
];

/** The six questions people ask first. The home page shows only these; /pricing shows them all. */
const TOP_QUESTIONS = [
  "What's free, exactly?",
  "How much does it cost?",
  "When do you pay?",
  "Is there a contract?",
  "What's different for founding clients?",
  "If you cancel, do you lose your site and data?",
];

export function FaqSection({ short = false }: { short?: boolean }) {
  const { text } = useLocalizedPrice();
  if (short) {
    const all = groups.flatMap((group) => group.items);
    const top = TOP_QUESTIONS.map((q) => all.find((item) => item.q === q)).filter((item): item is QA => Boolean(item));
    return (
      <section id="faq" className="scroll-mt-20 bg-background py-20 md:py-28">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <p className="eyebrow text-primary">Questions people ask us</p>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl">Straight answers.</h2>
          <Accordion type="single" collapsible className="mt-8 rounded-2xl border bg-card px-5 md:px-7">
            {top.map((item) => (
              <AccordionItem key={item.q} value={item.q} className="last:border-b-0">
                <AccordionTrigger className="min-h-12 text-left text-base font-extrabold hover:text-primary">{text(item.q)}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{typeof item.a === "string" ? text(item.a) : item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <a href="https://elevex.digital/pricing#faq" className="mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary underline-offset-4 hover:underline">
            All questions and answers <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    );
  }
  return (
    <section id="faq" className="scroll-mt-20 bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="eyebrow text-primary">Questions people ask us</p>
        <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">Straight answers to the questions we get most.</h2>
        <p className="mt-6 max-w-3xl text-lg text-muted-foreground">Everything you need to know about how we work, what it costs, and what to expect.</p>
        <div className="mt-14 grid gap-10 lg:grid-cols-2">
          {groups.map((group) => (
            <div key={group.category} className="rounded-2xl border bg-secondary p-6 md:p-8">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-primary">{group.category}</h3>
              <Accordion type="single" collapsible className="mt-4">
                {group.items.map((item) => (
                  <AccordionItem key={item.q} value={item.q}>
                    <AccordionTrigger className="text-left text-base font-extrabold hover:text-primary">{text(item.q)}</AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">{typeof item.a === "string" ? text(item.a) : item.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

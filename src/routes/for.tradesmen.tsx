import { createFileRoute } from "@tanstack/react-router";
import { AudienceLayout } from "@/components/audience-layout";
import { PageHero, PainPoints, Pillars, StepFlow, QaStrip, ConsultationSection, FinalCta, PricingSection, processSteps, processCallout } from "@/components/page-blocks";

const title = "Digital Systems for Tradesmen & Contractors | ELEVEX";
const description = "Stop missing jobs while you're on the tools — websites, booking, instant quotes and automatic follow-ups for tradespeople. See a free preview before you pay.";

export const Route = createFileRoute("/for/tradesmen")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: TradesmenPage,
});

function TradesmenPage() {
  return (
    <AudienceLayout>
      <PageHero
        eyebrow="TRADESMEN & CONTRACTORS"
        title="Get Your Evenings Back. Quotes, Jobs, and Follow-Ups Handled—Without the Paperwork."
        subtitle="Your tools belong on-site, not at a desk. We build modern websites, automated booking systems, and instant quoting tools for tradesmen. Get more jobs, secure faster payments, and stop spending your weekends chasing paperwork."
        primary={{ label: "Get My Price →", note: "Your price in about a minute. Then a free preview, shown to you on a call." }}
        secondary={{ label: "See How It Works", note: "A short video call once your preview is ready" }}
        badge="Your price up front • A free preview before you pay • No contract • Money back if it doesn't do what we agreed"
      />
      <PainPoints
        title="Are you running your business, or is your paperwork running you?"
        body="You didn't get into the trade to spend your evenings staring at spreadsheets, drafting quotes, and chasing late invoices. But right now, every hour you spend on admin is an hour you aren't earning—or an hour stolen from your family."
        items={[
          ["The Missed Call Problem", "You're on-site or up a ladder. A prospect calls, you can't pick up, and they immediately call your competitor."],
          ["The Evening Quote Grind", "You finish a 10-hour physical workday, only to sit down at 8:00 PM to type up quotes from a notepad."],
          ["The \u201cGhosted\u201d Follow-Up", "You send a great quote but never find the time to follow up. The lead goes cold."],
          ["The Cash Flow Chase", "Sending invoices late means getting paid late. Chasing deposits is awkward and time-consuming."],
        ]}
        closing="There is a better way. We build the digital foundation so your business runs smoothly in the background while you focus on the job."
      />
      <Pillars
        title="Your Digital Crew: Built to Automate Your Business"
        items={[
          { n: "01", title: "The Non-Stop Lead Capture — never miss a job while you are on site", copy: "A modern, mobile-friendly website designed specifically to showcase your past projects, highlight five-star reviews, and let clients request quotes directly. If you miss a call while on-site, our system automatically sends an SMS back: \u201cSorry I missed you! I'm currently on-site. Click here to instantly upload photos of your job and request a quote.\u201d You never lose a lead again." },
          { n: "02", title: "The 5-Minute Quote Generator (Automation)", copy: "We connect your website to simple, templated quoting software tailored to your trade. Select the job type, input the dimensions, and click \u201cSend.\u201d The system automatically generates a professional, branded PDF quote, emails it to the client, and sends a text notification." },
          { n: "03", title: "The Automated Follow-Up Engine (Growth Systems & AI)", copy: "A smart follow-up system that works even when you're asleep. Once a quote is sent, the system automatically follows up via polite email/SMS at Day 3 and Day 7. When they accept, the system automatically prompts them to pay the deposit online to secure their spot on your schedule." },
          { n: "04", title: "Frictionless Client Booking & Reminders (Growth Systems)", copy: "An online calendar that fits around your real schedule. Customers book their own site visits or consultations based on your actual availability. The system automatically sends them SMS reminders to ensure they're home when you arrive, eliminating wasted trips." },
        ]}
      />
      <StepFlow
        title="From first call to launch — and you see it before you pay."
        steps={processSteps}
        callout={processCallout}
      />
      <QaStrip
        eyebrow="COMMON QUESTIONS"
        title="Built for local trade businesses who want to scale."
        items={[
          ["\u201cI'm not good with tech.\u201d", "You don't have to be. We handle 100% of the setup, hosting, security, and maintenance. If you need a change, just text us and we'll update it for you."],
          ["\u201cWhat software do I need to buy?\u201d", "We connect the tools you already use (like Gmail, Outlook, Xero, or WhatsApp) to create a unified system. If we introduce a tool, we build it directly into your flat monthly fee so there are no surprise bills."],
          ["\u201cWill I lose my personal touch?\u201d", "Never. Automation handles the repetitive chores (like typing addresses, sending reminders, and saving contact info) so you have more time to build real relationships with your customers."],
        ]}
      />
      <PricingSection recommend="grow" />
      <ConsultationSection industry="Tradesmen & Contractors" />
      <FinalCta
        title="Stop wasting your weekends on admin. Let's automate your trade."
        button="Book My Free Demo Call →"
        subtext="No credit card. No obligation. Just a practical plan to get your time back."
        email="sales@elevex.digital"
      />
    </AudienceLayout>
  );
}

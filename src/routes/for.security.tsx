import { createFileRoute } from "@tanstack/react-router";
import { AudienceLayout } from "@/components/audience-layout";
import { IndustryDemo } from "@/components/sales-sections";
import { PageHero, PainPoints, Pillars, StepFlow, QaStrip, ConsultationSection, FinalCta, PricingSection, processSteps, processCallout } from "@/components/page-blocks";

const title = "Digital Systems for Security & Facilities Firms | ELEVEX";
const description = "Connected scheduling, automatic incident reports and real-time client updates for security and facilities firms. See a free preview before you pay.";

export const Route = createFileRoute("/for/security")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: SecurityPage,
});

function SecurityPage() {
  return (
    <AudienceLayout>
      <PageHero
        eyebrow="SECURITY & FACILITIES FIRMS"
        title="The Digital Backbone for Modern Security & Facilities Operations."
        subtitle="Connect your scheduling, automate incident reporting, and give clients real-time transparency—without the administrative headache. See a free preview before you pay anything."
        primary={{ label: "Book a Free Demo Call →" }}
        badge="Free homepage preview in 3–5 days • Live in weeks, not months • Money back if it doesn't do what we agreed"
      />
      <IndustryDemo projectId="abc-security" />
      <PainPoints
        title="You protect people and properties. Who is protecting your time?"
        body="Running a security or facilities firm is a 24/7 logistical puzzle. If you're still relying on disconnected systems, spreadsheets, or paper logs, minor friction points quickly turn into major liabilities:"
        items={[
          ["The Scheduling Chaos", "Spending hours texting guards, cleaners, or technicians to confirm rosters, handle shift changes, and track attendance."],
          ["The Reporting Delay", "Waiting days for handwritten incident logs to reach your desk, leaving clients in the dark and exposing you to liability."],
          ["The Trust Gap", "Property managers and commercial clients demanding immediate proof of service while you struggle to gather the data."],
          ["The Unprofessional First Impression", "An outdated website or slow response times causing lucrative corporate contracts to go to larger competitors."],
        ]}
      />
      <Pillars
        title="Technology built around your field operations, not the other way around."
        sub="We don't sell generic software. We build a unified digital ecosystem designed specifically for your security or facilities brand."
        items={[
          { n: "01", title: "Pass Procurement Before You Are In the Room", copy: "Win More Premium Commercial Contracts. Your website is your digital storefront. We build highly professional, secure, and modern websites designed to pass rigorous corporate procurement standards and position your firm as an industry leader." },
          { n: "02", title: "Connected Scheduling & Attendance", copy: "No More Shift No-Shows or Scattered Text Chains. We connect your scheduling tools to keep your roster organized. Instantly dispatch teams, track check-ins, and notify supervisors of scheduling gaps before they become on-site issues." },
          { n: "03", title: "Automated Field Reporting & Logs", copy: "Turn On-Site Logs into Polished Client Reports, Instantly. Equip your team to file incident reports, safety checks, or daily logs directly from their mobile devices. We automate the workflow, routing formatted, professional PDF reports to your management team and clients." },
          { n: "04", title: "Real-Time Client Communication", copy: "Deliver the Transparency Your Competitors Can't. Build automatic notification flows that text or email clients when a patrol is completed, an incident is resolved, or a scheduled service is checked off." },
        ]}
      />
      <QaStrip
        eyebrow="THE ELEVEX ADVANTAGE"
        title="Practical technology, delivered at operational speed."
        items={[
          ["Business-First Integration", "We start with the software and tools you already use (or help you find the right ones) and connect them seamlessly."],
          ["Speed Over Bureaucracy", "Traditional agencies take 3 to 6 months to deploy custom field tools. You see a free preview in days and go live in weeks."],
          ["A Real Guarantee", "If what we launch doesn't do what we agreed in writing, and we can't fix it within 14 days, we refund your setup fee."],
        ]}
      />
      <StepFlow
        title="From first call to launch — and you see it before you pay."
        steps={processSteps}
        callout={processCallout}
      />
      <PricingSection recommend="grow" />
      <ConsultationSection industry="Security & Facilities Firms" />
      <FinalCta
        title="Ready to run a tighter, more profitable operation?"
        body="Stop chasing rosters and chasing down paper incident reports. Let us build a modern digital foundation that scales alongside your business."
        button="Book My Free Demo Call →"
        email="sales@elevex.digital"
      />
    </AudienceLayout>
  );
}

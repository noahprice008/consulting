import { createFileRoute } from "@tanstack/react-router";
import { AudienceLayout } from "@/components/audience-layout";
import { PageHero, PainPoints, Pillars, StepFlow, ConsultationSection, FinalCta, PricingSection, processSteps, processCallout } from "@/components/page-blocks";

const title = "Digital Systems for Property Managers & Realtors | ELEVEX";
const description = "Every enquiry, maintenance request and application answered and routed automatically — for property managers and letting agents. See a free preview before you pay.";

export const Route = createFileRoute("/for/property-managers")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: PropertyManagersPage,
});

function PropertyManagersPage() {
  return (
    <AudienceLayout>
      <PageHero
        eyebrow="PROPERTY MANAGERS & REALTORS"
        title="Every Missed Call Is a Tenant, Buyer, or Listing You Didn't Get."
        subtitle="Maintenance requests, showings, applications, and follow-ups don't stop at 5pm — and neither should your response time. ELEVEX builds the systems that keep every property, listing, and client moving without you chasing it manually."
        primary={{ label: "Book a Free Demo Call →" }}
        secondary={{ label: "See How It Works" }}
        badge="Free homepage preview in 3–5 days • Live in weeks, not months • Money back if it doesn't do what we agreed"
      />
      <PainPoints
        title="Property doesn't wait for office hours."
        body="Every unit, listing, and client relationship generates its own stream of requests — and they don't pause for the weekend:"
        items={[
          ["The 11pm Maintenance Call", "A tenant reports a leak at night, and by morning it's a missed message buried under twenty others."],
          ["The Listing Going Cold", "A buyer inquiry sits unanswered for hours while they've already booked a viewing somewhere else."],
          ["The Application Black Hole", "Rental applications, ID checks, and references get lost between email, text, and paper — and good tenants move on."],
          ["The Spreadsheet Empire", "Units, leases, showings, and vendor contacts live across a dozen disconnected sheets and sticky notes."],
        ]}
        closing="You don't need more software to check. You need the requests routed, answered, and tracked automatically — the first time."
      />
      <Pillars
        title="One partner. Every property, connected."
        sub="We combine digital development, automation, AI and integrations into one system built around your portfolio — not a generic listing site."
        items={[
          { n: "01", title: "A site and listings page that actually convert", copy: "A modern, mobile-first site and listing pages that turn browsers into booked showings and serious applicants." },
          { n: "02", title: "Automation — maintenance requests that route themselves", copy: "Tenant requests, vendor assignments, and lease reminders handled automatically, so nothing sits in an inbox overnight." },
          { n: "03", title: "AI — answering tenant and buyer questions at any hour", copy: "AI that answers common questions, pre-qualifies leads, and books showings while you sleep." },
          { n: "04", title: "Growth Systems — every inquiry tracked, every follow-up sent", copy: "Every lead, application, and maintenance ticket captured and followed up automatically, so nothing falls through the cracks as your portfolio grows." },
        ]}
      />
      <StepFlow
        title="From first call to launch — and you see it before you pay."
        steps={processSteps}
        callout={processCallout}
      />
      <PricingSection recommend="scale" />
      <ConsultationSection industry="Property Managers & Realtors" />
      <FinalCta
        title="Ready to stop chasing tenants and leads?"
        body="Whether it's maintenance requests, showings, or applications slowing you down, ELEVEX can help you find the right place to start — starting with a free preview, before you pay anything."
        button="Book My Free Demo Call →"
        email="sales@elevex.digital"
      />
    </AudienceLayout>
  );
}

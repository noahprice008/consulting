import { createFileRoute } from "@tanstack/react-router";
import { AudienceLayout } from "@/components/audience-layout";
import { IndustryDemo } from "@/components/sales-sections";
import { PageHero, PainPoints, Pillars, StepFlow, ConsultationSection, FinalCta, PricingSection, processSteps, processCallout } from "@/components/page-blocks";

const title = "Digital Systems for Wellness Studios & Clinics | ELEVEX";
const description = "Online bookings, reminders, digital intake forms and client management for wellness studios and clinics. See a free preview before you pay.";

export const Route = createFileRoute("/for/wellness")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: WellnessPage,
});

function WellnessPage() {
  return (
    <AudienceLayout>
      <PageHero
        eyebrow="WELLNESS STUDIOS & CLINICS"
        title="Bookings, Reminders, and Client Management. Running Beautifully on Autopilot."
        subtitle="Stop wrestling with clunky booking software and chasing class packages. ELEVEX builds custom, high-converting digital systems that handle your scheduling, reminders, and client intake in the background—so you can focus on the people in your studio."
        primary={{ label: "Book a Free Demo Call →", note: "No obligation, no commitment" }}
        secondary={{ label: "See How It Works" }}
        badge="Free homepage preview in 3–5 days • Live in weeks, not months • Money back if it doesn't do what we agreed"
      />
      <IndustryDemo projectId="wellness" />
      <PainPoints
        title="You opened your studio to teach and heal—not to manage software."
        body="As a wellness business owner, your energy belongs to your clients. But instead, too many of your evenings are spent dealing with administrative friction:"
        items={[
          ["The Late-Night Booking Shuffle", "Juggling text messages, Instagram DMs, and emails from clients trying to reschedule or book into a full class."],
          ["The Cost of No-Shows", "Empty mats or treatment tables because of missed appointments and lack of automated, friendly reminders."],
          ["Intake Form Friction", "Handing clients paper clipboards when they walk in, then manually typing their health history and goals into a spreadsheet later."],
          ["Disconnected Software Chaos", "Paying for three different platforms—one for scheduling, one for email marketing, one for credit card processing—that refuse to talk to each other."],
        ]}
      />
      <Pillars
        title="We design and connect a seamless digital ecosystem tailored specifically to how your studio or clinic flows."
        items={[
          { n: "01", title: "Turn Browsers Into First Bookings", copy: "We build modern, beautifully responsive websites that instantly reflect the peaceful, professional energy of your space while making it incredibly easy for new clients to book their first visit.", bullets: ["Mobile-optimized scheduling", "Practitioner bios", "Clear class/service menus"] },
          { n: "02", title: "Bookings & Reminders That Run Themselves", copy: "Give clients the freedom to book, reschedule, or purchase class packs 24/7. Automated workflows send friendly SMS and email confirmations and class reminders to keep your schedule full and eliminate costly no-shows.", bullets: ["Integrated calendar sync", "Automated waitlists", "Recurring membership billing"] },
          { n: "03", title: "Effortless Client Management & Digital Intake", copy: "Ditch the paperwork completely. The moment a new client books, your system automatically sends them a beautiful digital intake form — details, waivers, and preferences logged straight into your system before they walk through your door.", bullets: ["Automated waiver signing", "Secure client profiles", "Practitioner note-taking integrations"] },
          { n: "04", title: "Growth Systems for New Member Nurturing", copy: "Turn one-time drop-ins into committed monthly members. Smart follow-up systems automatically check in on new clients after their first class, ask for feedback, and guide them gently toward your membership options.", bullets: ["First-visit welcome flows", "Automated review requests", "Referral tracking"] },
        ]}
      />
      <StepFlow
        title="From first call to launch — and you see it before you pay."
        steps={processSteps}
        callout={processCallout}
      />
      <PricingSection recommend="grow" />
      <ConsultationSection industry="Wellness Studios & Clinics" />
      <FinalCta
        title="Let's make your studio run beautifully."
        body="Keep your energy where it matters most: with your community. Let ELEVEX build the digital foundation that works in the background so your studio can grow."
        button="Book My Free Demo Call →"
        email="sales@elevex.digital"
      />
    </AudienceLayout>
  );
}

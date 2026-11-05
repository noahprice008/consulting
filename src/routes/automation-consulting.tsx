import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/service-page";

const title = "Automation Consulting & Strategy Roadmaps | ELEVEX";
const description = "Find out what to automate first. Our Automation Audit maps your week, finds the time-wasters and gives you a clear, priced plan — credited if you go ahead.";
const url = "https://elevex.digital/automation-consulting";

export const Route = createFileRoute("/automation-consulting")({
  head: () => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://elevex.digital/" },
          { "@type": "ListItem", position: 2, name: "Automation Consulting", item: url },
        ],
      }),
    }],
  }),
  component: AutomationConsultingPage,
});

function AutomationConsultingPage() {
  return (
    <ServicePage
      path="/automation-consulting"
      recommend="grow"
      serviceFocus="Automation Consulting"
      ctaLabel="Start with a free discovery call."
      hero={{
        breadcrumb: "Automation Consulting",
        eyebrow: "Automation Strategy & Implementation",
        title: "Find Out What to Automate First — Then We Build It for You",
        subtitle: "A fixed-price Automation Audit that pays for itself: credited in full against your build if you go ahead.",
        primary: "Book a Free Demo Call",
        secondary: "See The Process",
      }}
      explanation={{
        eyebrow: "Automation Consulting",
        title: "Not Sure What To Automate First?",
        intro: (
          <>
            <p>Most businesses know they have inefficiencies.</p>
            <p>The challenge isn't finding technology. The challenge is knowing where automation will create the biggest impact.</p>
            <p>That's where ELEVEX comes in.</p>
          </>
        ),
        blocks: [
          {
            title: "We Start With Strategy",
            copy: <p>Before building anything, we take a deep look at how your business operates today. We identify:</p>,
            bullets: [
              "Time-consuming manual tasks",
              "Process bottlenecks",
              "Areas where leads are being lost",
              "Communication breakdowns",
              "Opportunities to reduce costs",
              "Opportunities to improve customer experience",
            ],
          },
          {
            title: "Then We Build The Roadmap",
            copy: <p>You'll receive a clear plan showing:</p>,
            bullets: [
              "What should be automated first",
              "Expected business impact",
              "Recommended systems and tools",
              "Implementation priorities",
              "Quick wins and long-term opportunities",
            ],
          },
          {
            title: "And If You Want, We Build It Too",
            copy: (
              <>
                <p>Unlike traditional consultants, we don't stop at recommendations.</p>
                <p>We can build the whole plan for you, turning it into working systems in weeks — not months.</p>
              </>
            ),
          },
          {
            title: "Strategy That Ends in Working Systems",
            copy: (
              <>
                <p>Every recommendation is tied to a measurable outcome — hours reclaimed, leads recovered, admin removed.</p>
                <p>You get a written plan with prices, and a free preview of the first build before you commit to anything.</p>
              </>
            ),
          },
        ],
        result: ["A clear plan.", "Better processes.", "Faster operations.", "Less guesswork."],
      }}
    />
  );
}

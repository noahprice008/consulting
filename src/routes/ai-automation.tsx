import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/service-page";

const title = "AI Automation Systems for Growing Businesses | ELEVEX";
const description = "AI and automation that answer customers, follow up on leads and take the admin off your desk — set up and run for you, in plain English.";
const url = "https://elevex.digital/ai-automation";

export const Route = createFileRoute("/ai-automation")({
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
          { "@type": "ListItem", position: 2, name: "AI Automation", item: url },
        ],
      }),
    }],
  }),
  component: AiAutomationPage,
});

function AiAutomationPage() {
  return (
    <ServicePage
      path="/ai-automation"
      recommend="scale"
      serviceFocus="AI Automation"
      ctaLabel="Tell us what you'd like taken off your hands."
      hero={{
        breadcrumb: "AI Automation",
        eyebrow: "AI Automation Systems",
        title: "The AI big companies use, set up for a business your size",
        subtitle: "It answers customers, chases leads and does the admin — day and night. We set it up, run it and explain it in plain English.",
        primary: "Build My Free AI Demo",
        secondary: "See How It Works",
      }}
      explanation={{
        eyebrow: "AI Automation",
        title: "Stop doing work that software can do for you",
        intro: (
          <>
            <p>Most businesses waste hours every week on repetitive tasks that slow down growth.</p>
            <p>Following up with leads. Answering the same questions. Updating spreadsheets. Moving information between systems. Chasing appointments. Managing inboxes.</p>
            <p>ELEVEX builds custom AI and automation systems that handle these tasks automatically, so your team can focus on work that actually drives revenue.</p>
          </>
        ),
        blocks: [
          {
            title: "What can be automated",
            bullets: [
              "Lead capture and follow-up",
              "Customer service and support",
              "Appointment booking and reminders",
              "Internal business processes",
              "Data entry and reporting",
              "Team notifications and workflows",
              "CRM and software integrations",
              "AI assistants for staff and customers",
            ],
          },
          {
            title: "Built for your business, not a template",
            copy: (
              <>
                <p>No templates. No generic software.</p>
                <p>We design and build systems around your existing processes, tools, and goals.</p>
                <p>Before you pay anything, we show you a free preview and walk you through exactly what will happen, step by step, in your business.</p>
              </>
            ),
          },
        ],
        result: ["Less manual work.", "Faster response times.", "Better customer experiences.", "More time to focus on growth."],
      }}
    />
  );
}

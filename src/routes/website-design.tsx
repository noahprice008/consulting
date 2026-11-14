import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/service-page";

const title = "Website Design, Build & Hosting for Business | ELEVEX";
const description = "A fast, modern website that turns visitors into enquiries — designed, hosted and looked after for you. We show you a free preview on a call before you pay.";
const url = "https://elevex.digital/website-design";

export const Route = createFileRoute("/website-design")({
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
          { "@type": "ListItem", position: 2, name: "Website Design", item: url },
        ],
      }),
    }],
  }),
  component: WebsiteDesignPage,
});

function WebsiteDesignPage() {
  return (
    <ServicePage
      path="/website-design"
      recommend="launch"
      serviceFocus="Website Design"
      ctaLabel="Tell us about the website you need."
      hero={{
        breadcrumb: "Website Design",
        eyebrow: "Website Design, Build & Hosting",
        title: "A website that turns visitors into enquiries, live in weeks",
        subtitle: "See a free preview of your new homepage in 3–5 days. Live in about 2 weeks. Looked after every month.",
        primary: "Build My Free Website Demo",
        secondary: "View The Process",
      }}
      explanation={{
        eyebrow: "Website Design",
        title: "Your website should answer the phone for you",
        intro: (
          <>
            <p>For many businesses, a website is the first impression customers ever see.</p>
            <p>If it's outdated, confusing, slow, or difficult to use, potential customers leave before contacting you.</p>
            <p>ELEVEX builds modern websites designed to create trust, generate leads, and help your business grow.</p>
          </>
        ),
        blocks: [
          {
            title: "What makes an ELEVEX website different",
            bullets: [
              "Built around your business goals",
              "Mobile-friendly on every device",
              "Fast and responsive",
              "Modern professional design",
              "Clear calls-to-action",
              "Lead generation focused",
              "Easy to update and manage",
              "Hosting, security and backups included",
            ],
          },
          {
            title: "See it before you buy it",
            copy: (
              <>
                <p>Most agencies want a deposit before you've seen a thing.</p>
                <p>We do things differently.</p>
                <p>We design a preview of your new homepage first — free — and walk you through it on a call, so you can see the look, the layout and how customers will use it before you commit.</p>
              </>
            ),
          },
          {
            title: "More than just a website",
            copy: <p>Your website becomes a central part of your growth strategy, working alongside your marketing, automation, and customer experience systems.</p>,
          },
          {
            title: "Connected to everything else you run",
            copy: <p>Enquiries flow straight into your calendar, CRM, and follow-up automations — so the site doesn't just look good, it does the admin for you.</p>,
          },
        ],
        result: ["More credibility.", "More leads.", "More opportunities to grow."],
      }}
    />
  );
}

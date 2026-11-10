import { createFileRoute } from "@tanstack/react-router";
import { Check, Minus } from "lucide-react";
import { AudienceLayout } from "@/components/audience-layout";
import { PageHero, ConsultationSection } from "@/components/page-blocks";
import { PricingSection } from "@/components/pricing-section";
import { FaqSection } from "@/components/faq-section";
import { RoiCalculator } from "@/components/roi-calculator";
import { SavingsPill } from "@/components/savings-pill";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { packages, terms } from "@/lib/pricing";

const title = "Pricing — Websites, Automation & AI | ELEVEX";
const description = "Clear prices for small businesses: apps, social media and websites. One build fee that includes your first month, one monthly price, a free preview first, no contract and a launch guarantee.";
const url = "https://elevex.digital/pricing";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: url }],
  }),
  component: PricingPage,
});

type Row = { label: string; values: (string | boolean)[] };

const rows: Row[] = [
  { label: "Mobile-first website", values: ["Up to 6 pages", "Up to 10 pages", "Up to 15 pages"] },
  { label: "Enquiries to your phone & inbox", values: [true, true, true] },
  { label: "Google Business Profile set up", values: [true, true, true] },
  { label: "Hosting, security & daily backups", values: [true, true, true] },
  { label: "Online booking & reminders", values: [false, true, true] },
  { label: "Missed-call text back", values: [false, true, true] },
  { label: "Quote follow-ups & review requests", values: [false, true, true] },
  { label: "Leads saved to your CRM", values: [false, true, true] },
  { label: "Automations included", values: ["—", "Up to 3", "Up to 6"] },
  { label: "AI assistant trained on your business", values: [false, false, true] },
  { label: "Connections to Xero, HubSpot, WhatsApp…", values: [false, "1 tool", "Up to 4 tools"] },
  { label: "Monthly results email", values: [false, true, true] },
  { label: "Changes included each month", values: ["1 hour", "2 hours", "4 hours"] },
  { label: "Support reply time", values: ["Next working day", "Next working day", "Same day"] },
  { label: "Typical launch time", values: packages.map((p) => p.launchTime.replace(/^Live in /, "")) },
];

function Cell({ v }: { v: string | boolean }) {
  if (v === true) return <Check className="mx-auto h-5 w-5 text-primary" strokeWidth={2.5} aria-label="Included" />;
  if (v === false) return <Minus className="mx-auto h-5 w-5 text-muted-foreground/40" aria-label="Not included" />;
  return <span className="text-sm font-semibold">{v}</span>;
}

function PricingPage() {
  const { money } = useLocalizedPrice();
  return (
    <AudienceLayout>
      <PageHero
        eyebrow="PRICING"
        title="Clear prices. A free preview first. Money back if it doesn't do what we agreed."
        subtitle="Pick a package, see a free preview of your homepage, and only pay once you're happy with the direction. Every plan includes hosting, security, support and monthly improvements."
        primary={{ label: "See My Price →", note: "Your price in about a minute. No payment details." }}
        badge={terms.guarantee}
      />
      <PricingSection title="Pick the package that fits today. Move up any time." />
      <RoiCalculator />

      <section aria-label="Compare packages" className="bg-secondary py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-primary">Compare in detail</p>
          <h2 className="mt-5 text-3xl font-extrabold md:text-4xl">Everything side by side.</h2>
          <div className="mt-10 overflow-x-auto rounded-2xl border bg-card">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b">
                  <th scope="col" className="p-5 text-sm font-bold text-muted-foreground">What's included</th>
                  {packages.map((p) => (
                    <th key={p.id} scope="col" className={`p-5 text-center ${p.popular ? "bg-primary/[0.05]" : ""}`}>
                      <span className="block text-lg font-extrabold">{p.name}</span>
                      <span className="block text-sm font-semibold text-muted-foreground">{p.from ? "from " : ""}{money(p.monthly)}/mo</span>
                      <span className="block text-xs text-muted-foreground">+ {p.from ? "from " : ""}{money(p.setup)} setup</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-b last:border-0">
                    <th scope="row" className="p-5 text-sm font-semibold">{r.label}</th>
                    {r.values.map((v, i) => (
                      <td key={i} className={`p-5 text-center ${packages[i]?.popular ? "bg-primary/[0.05]" : ""}`}><Cell v={v} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">{terms.payment} {terms.term} {terms.tax}</p>
        </div>
      </section>

      <ConsultationSection heading="Book your free demo call." />
      <FaqSection />
      <SavingsPill />
    </AudienceLayout>
  );
}

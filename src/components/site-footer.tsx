import { Button } from "@/components/ui/button";
import { LogoLockup } from "@/components/elevex-logo";
import { Calculator, ChevronDown } from "lucide-react";
import { CompanyLine } from "@/components/trust-sections";

/** Fill these in once you have them — they show in the footer bar. */
const COMPANY = {
  legal: "ELEVEX",
  registration: "", // e.g. "Registered in Israel, no. 000000000"
};

const footerLink =
  "block py-2.5 text-sm text-cloud/60 hover:text-electric focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric md:py-1";

type FooterItem = [label: string, href: string, external?: boolean];

function FooterLinks({ items }: { items: FooterItem[] }) {
  return (
    <ul className="md:mt-3 md:space-y-1">
      {items.map(([label, href, external]) => (
        <li key={label}>
          <a
            href={href}
            className={footerLink}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {label}
            {external ? " ↗" : ""}
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * On a phone each group folds into one tap-to-open row, so the footer is a short
 * list instead of two screens of links. On a computer every group is open.
 */
function FooterColumn({ title, items }: { title: string; items: FooterItem[] }) {
  return (
    <div>
      <details className="group border-b border-cloud/10 md:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm font-extrabold [&::-webkit-details-marker]:hidden">
          {title}
          <ChevronDown className="size-4 text-cloud/50 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="pb-3">
          <FooterLinks items={items} />
        </div>
      </details>
      <div className="hidden md:block">
        <h3 className="text-sm font-extrabold">{title}</h3>
        <FooterLinks items={items} />
      </div>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-navy text-cloud">
      <div className="relative z-10 mx-auto max-w-7xl border-t border-cloud/10 px-5 py-12 md:py-16 lg:px-8">
        <div className="grid md:grid-cols-2 md:gap-12 lg:grid-cols-6">
          <div className="mb-6 md:mb-0">
            <LogoLockup />
            <p className="mt-5 max-w-xs text-sm text-cloud/60">Apps, websites and social media, designed, built and run for you.</p>
            <p className="mt-5 text-xs text-cloud/45"><CompanyLine /></p>
          </div>
          <FooterColumn title="Navigation" items={[["Our Work", "https://elevex.digital/work"], ["Free Apps", "https://apps.elevex.digital/?utm_source=elevex&utm_medium=site&utm_campaign=menu"], ["Solutions", "https://elevex.digital/#solutions"], ["How It Works", "https://elevex.digital/how-it-works"], ["Pricing", "https://elevex.digital/pricing"], ["Automation Blueprints", "https://elevex.digital/blueprints"], ["About", "https://elevex.digital/#about"], ["FAQ", "#faq"], ["Contact", "#contact"]]} />
          <FooterColumn title="Services" items={[["AI Automation", "https://elevex.digital/ai-automation"], ["Automation Consulting", "https://elevex.digital/automation-consulting"], ["Website Design", "https://elevex.digital/website-design"], ["App Development", "https://elevex.digital/app-development"]]} />
          <FooterColumn title="Who We Work With" items={[["Tradesmen & Contractors", "https://elevex.digital/for/tradesmen"], ["Consultants & Professional Services", "https://elevex.digital/for/consultants"], ["Security & Facilities Firms", "https://elevex.digital/for/security"], ["Wellness Studios & Clinics", "https://elevex.digital/for/wellness"], ["Property Managers & Realtors", "https://elevex.digital/for/property-managers"]]} />
          <FooterColumn title="Our platforms" items={[["Magen Alert", "https://magenalert.com", true], ["Travel Safety Watch", "https://travelsafetywatch.com", true], ["TravelPlay", "https://travelplay.fun", true]]} />
          <div className="mt-6 md:mt-0">
            <h3 className="text-sm font-extrabold">Contact</h3>
            <ul className="mt-1 md:mt-3 md:space-y-1">
              {["sales@elevex.digital", "info@elevex.digital", "support@elevex.digital"].map((email) => (
                <li key={email}>
                  <a href={`mailto:${email}`} className={footerLink}>
                    {email}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col items-start gap-3">
              <Button asChild><a href="#consultation">Get Started</a></Button>
              <a
                href="https://elevex.digital/pricing#roi-calculator"
                aria-label="Calculate your savings"
                title="Calculate your savings"
                className="inline-flex items-center gap-2 rounded-full border border-electric/40 bg-electric/10 px-4 py-2 text-sm font-semibold text-electric transition-all duration-200 hover:-translate-y-0.5 hover:border-electric/70 hover:bg-electric/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
              >
                <Calculator className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                Work out what admin costs you
              </a>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-cloud/10 pb-14 pt-6 text-xs text-cloud/45 sm:flex-row">
          <p>© {new Date().getFullYear()} {COMPANY.legal}. All rights reserved.{COMPANY.registration ? ` ${COMPANY.registration}.` : ""}</p>
          <div className="flex gap-5"><a href="https://elevex.digital/privacy" className="py-2 hover:text-electric">Privacy Policy</a><a href="https://elevex.digital/terms" className="py-2 hover:text-electric">Terms of Service</a></div>
        </div>

      </div>
    </footer>
  );
}

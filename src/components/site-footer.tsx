import { Button } from "@/components/ui/button";
import { ElevexLogo } from "@/components/elevex-logo";
import { Calculator } from "lucide-react";
import { CompanyLine } from "@/components/trust-sections";

/** Fill these in once you have them — they show in the footer bar. */
const COMPANY = {
  legal: "ELEVEX",
  registration: "", // e.g. "Registered in Israel, no. 000000000"
};

function FooterColumn({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div>
      <h3 className="text-sm font-extrabold">{title}</h3>
      <ul className="mt-4 space-y-2">
        {items.map(([label, href]) => <li key={label}><a href={href} className="text-sm text-cloud/60 hover:text-electric">{label}</a></li>)}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-navy text-cloud">
      <div className="relative z-10 mx-auto max-w-7xl border-t border-cloud/10 px-5 py-16 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">
          <div>
            <div className="text-2xl"><ElevexLogo /></div>
            <p className="mt-2 text-xs text-cloud/45">Digital solutions development</p>
            <p className="mt-5 max-w-xs text-sm text-cloud/60">The latest AI and automation, set up and looked after for you — explained in plain English.</p>
            <p className="mt-5 text-xs text-cloud/45"><CompanyLine /></p>
          </div>
          <FooterColumn title="Navigation" items={[["Our Work", "/work"], ["ELEVEX Apps", "https://elevexapps.elevex.digital/?utm_source=elevex&utm_medium=site&utm_campaign=menu"], ["Solutions", "/#solutions"], ["How It Works", "/how-it-works"], ["Pricing", "/pricing"], ["Automation Blueprints", "/blueprints"], ["About", "/#about"], ["FAQ", "/#faq"], ["Contact", "/#contact"]]} />
          <FooterColumn title="Services" items={[["AI Automation", "/ai-automation"], ["Automation Consulting", "/automation-consulting"], ["Website Design", "/website-design"], ["App Development", "/app-development"]]} />
          <FooterColumn title="Who We Work With" items={[["Tradesmen & Contractors", "/for/tradesmen"], ["Consultants & Professional Services", "/for/consultants"], ["Security & Facilities Firms", "/for/security"], ["Wellness Studios & Clinics", "/for/wellness"], ["Property Managers & Realtors", "/for/property-managers"]]} />
          <div>
            <h3 className="text-sm font-extrabold">Contact</h3>
            <a href="mailto:sales@elevex.digital" className="mt-4 block text-sm text-cloud/60 hover:text-electric">sales@elevex.digital</a>
            <a href="mailto:info@elevex.digital" className="mt-1 block text-sm text-cloud/60 hover:text-electric">info@elevex.digital</a>
            <a href="mailto:support@elevex.digital" className="mt-1 block text-sm text-cloud/60 hover:text-electric">support@elevex.digital</a>
            <h3 className="mt-6 text-sm font-extrabold">Our platforms</h3>
            <a href="https://magenalert.com" target="_blank" rel="noopener noreferrer" className="mt-3 block text-sm text-cloud/60 hover:text-electric">Magen Alert ↗</a>
            <a href="https://travelsafetywatch.com" target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-cloud/60 hover:text-electric">Travel Safety Watch ↗</a>
            <a href="https://travelplay.fun" target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-cloud/60 hover:text-electric">TravelPlay ↗</a>
            <div className="mt-6 flex flex-col items-start gap-3">
              <Button asChild><a href="/#consultation">Get Started</a></Button>
              <a
                href="/pricing#roi-calculator"
                aria-label="Calculate my savings"
                title="Calculate my savings"
                className="inline-flex items-center gap-2 rounded-full border border-electric/40 bg-electric/10 px-4 py-2 text-sm font-semibold text-electric transition-all duration-200 hover:-translate-y-0.5 hover:border-electric/70 hover:bg-electric/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
              >
                <Calculator className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                Work out what admin costs you
              </a>
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-cloud/10 pb-14 pt-6 text-xs text-cloud/45 sm:flex-row">
          <p>© {new Date().getFullYear()} {COMPANY.legal}. All rights reserved.{COMPANY.registration ? ` ${COMPANY.registration}.` : ""}</p>
          <div className="flex gap-5"><a href="/privacy" className="hover:text-electric">Privacy Policy</a><a href="/terms" className="hover:text-electric">Terms of Service</a></div>
        </div>

      </div>
    </footer>
  );
}

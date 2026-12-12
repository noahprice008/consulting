import { Button } from "@/components/ui/button";
import { LogoLockup } from "@/components/elevex-logo";
import { ChevronDown } from "lucide-react";
import { CompanyLine } from "@/components/trust-sections";
import { appsLink, mainLink } from "@/lib/site-links";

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
  const m = (path: string, hash = "") => mainLink(path, "footer", hash);
  return (
    <footer id="contact" className="relative overflow-hidden bg-navy text-cloud">
      <div className="relative z-10 mx-auto max-w-7xl border-t border-cloud/10 px-5 py-12 md:py-16 lg:px-8">
        <p className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-cloud/55">
          <b className="text-xs font-extrabold uppercase tracking-[0.14em] text-cloud/80">On this page</b>
          <a href="#how" className="py-1 hover:text-electric">How it works</a>
          <a href="#options" className="py-1 hover:text-electric">The advantage</a>
          <a href="#consultation" className="py-1 hover:text-electric">Start your discovery</a>
        </p>
        <div className="grid md:grid-cols-2 md:gap-12 lg:grid-cols-3">
          <div className="mb-6 md:mb-0">
            <LogoLockup />
            <p className="mt-5 max-w-xs text-sm text-cloud/60">Apps, websites and social media, designed, built and run for you.</p>
            <p className="mt-5 text-xs text-cloud/45"><CompanyLine /></p>
          </div>
          <FooterColumn title="ELEVEX" items={[["Our Work", m("/work")], ["How It Works", m("/how-it-works")], ["Free Apps", appsLink("footer")], ["Home", m("/")]]} />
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
              <Button asChild><a href="#consultation">Discover What's Possible</a></Button>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-cloud/10 pb-4 pt-6 text-xs text-cloud/45 sm:flex-row">
          <p>© {new Date().getFullYear()} {COMPANY.legal}. All rights reserved.{COMPANY.registration ? ` ${COMPANY.registration}.` : ""}</p>
          <div className="flex gap-5"><a href={m("/privacy")} className="py-2 hover:text-electric">Privacy Policy</a><a href={m("/terms")} className="py-2 hover:text-electric">Terms of Service</a></div>
        </div>
      </div>
    </footer>
  );
}

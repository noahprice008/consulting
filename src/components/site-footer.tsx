import { useRouterState } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { LogoLockup } from "@/components/elevex-logo";
import { AUDIENCES, DIVISIONS, PRODUCTS, SOLUTIONS, mainLink } from "@/lib/site-links";

const footerLink =
  "block py-3 text-sm text-cloud/75 hover:text-electric focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric md:py-1";

type Item = [label: string, href: string];

function FooterLinks({ items }: { items: Item[] }) {
  return (
    <ul className="md:mt-3 md:space-y-1">
      {items.map(([label, href]) => (
        <li key={label}>
          <a href={href} className={footerLink}>{label}</a>
        </li>
      ))}
    </ul>
  );
}

/** On a phone each group folds into one row; on a computer every group is open. The same as the main site. */
function FooterColumn({ title, items }: { title: string; items: Item[] }) {
  return (
    <div>
      <details className="group border-b border-cloud/10 md:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm font-extrabold [&::-webkit-details-marker]:hidden">
          {title}
          <ChevronDown className="size-4 text-cloud/50 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="pb-3"><FooterLinks items={items} /></div>
      </details>
      <div className="hidden md:block">
        <h2 className="text-sm font-extrabold">{title}</h2>
        <FooterLinks items={items} />
      </div>
    </div>
  );
}

export function SiteFooter() {
  const base = useRouterState({ select: (state) => state.location.pathname }) === "/" ? "" : "/";
  const m = (path: string, hash = "") => mainLink(path, "footer", hash);
  return (
    <footer id="contact" className="relative overflow-hidden bg-navy text-cloud">
      <div className="relative z-10 mx-auto max-w-6xl border-t border-cloud/10 px-5 py-12 md:py-14 lg:px-8">
        <div className="grid md:grid-cols-3 md:gap-8 xl:grid-cols-6">
          <div className="mb-6 md:mb-0">
            <a href={m("/")} aria-label="ELEVEX main site" className="inline-flex min-h-11 items-center hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric">
              <LogoLockup />
            </a>
            <p className="mt-4 max-w-xs text-sm text-cloud/75">Digital offices, apps, websites and social media, designed, built and run for you.</p>
            <p className="mt-4 text-xs text-cloud/75">Serving the UK, US and worldwide, online.</p>
          </div>
          <FooterColumn title="Divisions" items={DIVISIONS("footer")} />
          <FooterColumn title="Products" items={PRODUCTS("footer")} />
          <FooterColumn title="Digital Solutions" items={SOLUTIONS("footer")} />
          <FooterColumn title="Who We Work With" items={AUDIENCES("footer")} />
          <div className="mt-6 md:mt-0">
            <h2 className="text-sm font-extrabold">Company</h2>
            <FooterLinks
              items={[
                ["About", m("/", "#about")],
                ["Our Work", m("/work")],
                ...["sales", "info", "support"].map((box): Item => [`${box}@elevex.digital`, `mailto:${box}@elevex.digital`]),
              ]}
            />
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-cloud/10 pt-4 text-xs text-cloud/75 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ELEVEX. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-5">
            <a href={`${base}#existing-client`} className="inline-flex min-h-11 items-center hover:text-electric">Existing clients</a>
            <a href={m("/privacy")} className="inline-flex min-h-11 items-center hover:text-electric">Privacy Policy</a>
            <a href={m("/terms")} className="inline-flex min-h-11 items-center hover:text-electric">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

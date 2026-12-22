import { LogoLockup } from "@/components/elevex-logo";
import { CompanyLine } from "@/components/trust-sections";
import { mainLink } from "@/lib/site-links";

/** Fill these in once you have them — they show in the footer bar. */
const COMPANY = {
  legal: "ELEVEX",
  registration: "", // e.g. "Registered in Israel, no. 000000000"
};

const footerLink =
  "flex min-h-11 items-center text-sm text-cloud/60 hover:text-electric focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric";

export function SiteFooter() {
  const m = (path: string, hash = "") => mainLink(path, "footer", hash);
  return (
    <footer id="contact" className="relative overflow-hidden bg-navy text-cloud">
      <div className="relative z-10 mx-auto max-w-7xl border-t border-cloud/10 px-5 py-12 md:py-16 lg:px-8">
        <div className="grid md:grid-cols-2 md:gap-12">
          <div className="mb-6 md:mb-0">
            <a href={m("/")} aria-label="ELEVEX main site" className="inline-flex min-h-11 items-center hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric">
              <LogoLockup />
            </a>
            <p className="mt-5 max-w-xs text-sm text-cloud/60">Apps, websites and social media, designed, built and run for you.</p>
            <p className="mt-5 text-xs text-cloud/65"><CompanyLine /></p>
          </div>
          <div className="mt-6 md:mt-0">
            <h2 className="text-sm font-extrabold">Contact</h2>
            <ul className="mt-1 md:mt-3 md:space-y-1">
              {["sales@elevex.digital"].map((email) => (
                <li key={email}>
                  <a href={`mailto:${email}`} className={footerLink}>
                    {email}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-cloud/10 pb-4 pt-6 text-xs text-cloud/65 sm:flex-row">
          <p className="flex flex-wrap items-center gap-x-1">© {new Date().getFullYear()} <a href={m("/")} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-electric">{COMPANY.legal}</a>. All rights reserved.{COMPANY.registration ? ` ${COMPANY.registration}.` : ""}</p>
          <div className="flex gap-5"><a href={m("/privacy")} className="inline-flex min-h-11 items-center hover:text-electric">Privacy Policy</a><a href={m("/terms")} className="inline-flex min-h-11 items-center hover:text-electric">Terms of Service</a></div>
        </div>
      </div>
    </footer>
  );
}

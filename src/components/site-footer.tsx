import { useRouterState } from "@tanstack/react-router";
import { LogoLockup, SLOGAN } from "@/components/elevex-logo";
import { mainLink } from "@/lib/site-links";

/** Fill these in once you have them — they show in the footer bar. */
const COMPANY = {
  legal: "ELEVEX",
  registration: "", // e.g. "Registered in Israel, no. 000000000"
};

const footerLink =
  "flex min-h-11 items-center text-sm text-cloud/75 hover:text-electric focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric";

export function SiteFooter() {
  const base = useRouterState({ select: (state) => state.location.pathname }) === "/" ? "" : "/";
  const m = (path: string, hash = "") => mainLink(path, "footer", hash);
  return (
    <footer id="contact" className="relative overflow-hidden bg-navy text-cloud">
      <div className="relative z-10 mx-auto max-w-6xl border-t border-cloud/10 px-5 py-4 md:py-8 lg:px-8">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:gap-8">
          <div className="min-w-0 sm:flex sm:items-start sm:gap-5">
            <a href={m("/")} aria-label="ELEVEX main site" className="inline-flex min-h-11 shrink-0 items-center hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric">
              <LogoLockup />
            </a>
            <div className="mt-2 min-w-0 sm:mt-0">
              <p className="max-w-sm text-sm text-cloud/75">Practical AI, automation and custom-built systems for trades and small businesses.</p>
              <p className="mt-1 text-sm text-cloud/65">Serving businesses worldwide, online.</p>
            </div>
          </div>
          <div className="flex items-center gap-4 md:block">
            <h2 className="text-sm font-extrabold">Contact</h2>
            <ul>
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
        <div className="mt-3 flex flex-col justify-between gap-0 border-t border-cloud/10 pt-2 text-xs text-cloud/65 sm:flex-row sm:items-center sm:gap-4">
          <p className="flex flex-wrap items-center gap-x-1">© {new Date().getFullYear()} <a href={m("/")} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-electric">{COMPANY.legal}</a> — {SLOGAN}. All rights reserved.{COMPANY.registration ? ` ${COMPANY.registration}.` : ""}</p>
          <div className="flex flex-wrap gap-x-5"><a href={`${base}#existing-client`} className="inline-flex min-h-11 items-center hover:text-electric">Existing clients</a><a href={m("/privacy")} className="inline-flex min-h-11 items-center hover:text-electric">Privacy Policy</a><a href={m("/terms")} className="inline-flex min-h-11 items-center hover:text-electric">Terms of Service</a></div>
        </div>
      </div>
    </footer>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoLockup } from "@/components/elevex-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { AccessibilityApplier, AccessibilityMenu } from "@/components/accessibility-widget";
import { BOOK_LABEL, PromoBar } from "@/components/sales-sections";

type Group = { title: string; items: [string, string][] };

const groups: Group[] = [
  {
    title: "Main",
    items: [
      ["Home", "https://elevex.digital/"],
      ["Our Work", "https://elevex.digital/work"],
      ["Free Apps", "https://apps.elevex.digital/?utm_source=elevex&utm_medium=site&utm_campaign=menu"],
      ["What we fix", "https://elevex.digital/#solutions"],
      ["How It Works", "https://elevex.digital/how-it-works"],
      ["Pricing", "https://elevex.digital/pricing"],
      ["Savings calculator", "https://elevex.digital/pricing#roi-calculator"],
      ["About", "https://elevex.digital/#about"],
      ["FAQ", "#faq"],
      ["Get Started", "#consultation"],
    ],
  },
  {
    title: "Services",
    items: [
      ["AI Automation", "https://elevex.digital/ai-automation"],
      ["Automation Consulting", "https://elevex.digital/automation-consulting"],
      ["Website Design", "https://elevex.digital/website-design"],
      ["App Development", "https://elevex.digital/app-development"],
    ],
  },
  {
    title: "Who We Work With",
    items: [
      ["Tradesmen & Contractors", "https://elevex.digital/for/tradesmen"],
      ["Consultants & Professional Services", "https://elevex.digital/for/consultants"],
      ["Security & Facilities Firms", "https://elevex.digital/for/security"],
      ["Wellness Studios & Clinics", "https://elevex.digital/for/wellness"],
      ["Property Managers & Realtors", "https://elevex.digital/for/property-managers"],
    ],
  },
  {
    title: "More",
    items: [
      ["Automation Blueprints", "https://elevex.digital/blueprints"],
      ["Privacy Policy", "https://elevex.digital/privacy"],
      ["Terms of Service", "https://elevex.digital/terms"],
    ],
  },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [menuOpen]);

  const isActive = (href: string) => href.startsWith("/") && !href.includes("#") && pathname === href;

  return (
    <>
    <AccessibilityApplier />
    <header className="fixed inset-x-0 top-0 z-50 border-b border-cloud/10 bg-navy/95 backdrop-blur">
      {/* On phones the bar scrolls away with the page; only the header stays fixed. */}
      <PromoBar className="relative z-10 hidden sm:block" />
      <div className="relative z-10 mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-10">
        <Link
          to="/"
          resetScroll
          onClick={(event) => {
            setMenuOpen(false);
            if (pathname === "/" && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
              event.preventDefault();
              window.scrollTo({ top: 0, behavior: "instant" });
            }
          }}
          aria-label="ELEVEX home"
          className="shrink-0 text-xl transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
        >
          <LogoLockup />
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <nav aria-label="Main" className="mr-2 hidden items-center gap-1 md:flex">
            {([
              ["Our Work", "https://elevex.digital/work"],
              ["How it works", "https://elevex.digital/how-it-works"],
              ["Pricing", "https://elevex.digital/pricing"],
              ["Free Apps", "https://apps.elevex.digital/?utm_source=elevex&utm_medium=site&utm_campaign=menu"],
            ] as const).map(([label, href]) => (
              <a
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${pathname === href ? "text-electric" : "text-cloud/75 hover:text-electric"}`}
              >
                {label}
              </a>
            ))}
          </nav>

          <Button asChild size="sm" className="h-9 px-4 text-[0.8125rem] sm:text-sm">
            <a href="#consultation">{BOOK_LABEL}</a>
          </Button>

          <div className="relative">
            <button
              ref={triggerRef}
              type="button"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((value) => !value)}
              className={`flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric ${
                menuOpen ? "bg-electric/10 text-electric" : "text-cloud/80 hover:bg-cloud/8 hover:text-electric"
              }`}
            >
              {menuOpen ? <X className="size-5" strokeWidth={1.9} aria-hidden="true" /> : <Menu className="size-5" strokeWidth={1.9} aria-hidden="true" />}
            </button>

            {menuOpen && (
              <div
                ref={panelRef}
                role="menu"
                aria-label="Site navigation"
                className="absolute right-0 top-[calc(100%+0.5rem)] z-50 max-h-[75vh] w-[min(20rem,calc(100vw-2.5rem))] origin-top-right animate-in fade-in-0 zoom-in-95 slide-in-from-top-1 overflow-y-auto rounded-xl border border-cloud/12 bg-navy/95 p-4 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] backdrop-blur-xl duration-150 md:w-[34rem]"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  {groups.map((group) => (
                    <div key={group.title}>
                      <p className="px-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-cloud/40">
                        {group.title}
                      </p>
                      <ul className="mt-1.5 space-y-0.5">
                        {group.items.map(([label, href]) => {
                          const active = isActive(href);
                          return (
                            <li key={href}>
                              <a
                                href={href}
                                role="menuitem"
                                aria-current={active ? "page" : undefined}
                                onClick={() => setMenuOpen(false)}
                                className={`group flex min-h-9 items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric ${
                                  active
                                    ? "bg-electric/10 font-semibold text-electric"
                                    : "font-medium text-cloud/70 hover:translate-x-0.5 hover:bg-cloud/8 hover:text-cloud"
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`h-3.5 w-0.5 rounded-full transition-colors ${active ? "bg-electric" : "bg-transparent group-hover:bg-electric/40"}`}
                                />
                                {label}
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="mt-4 border-t border-cloud/10 pt-3">
                  <p className="px-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-cloud/40">Display and accessibility</p>
                  <div className="mt-1.5 grid gap-0.5">
                    <ThemeToggle inline />
                    <AccessibilityMenu inline />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
          <div aria-hidden="true" className="scroll-progress absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-primary via-electric to-cloud" />
    </header>
    <PromoBar className="absolute inset-x-0 top-[4.5rem] z-40 bg-navy sm:hidden" />
    </>
  );
}

import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { BookCta } from "@/components/ctas";
import { LogoLockup } from "@/components/elevex-logo";
import { HeaderShare, QuickShare } from "@/components/quick-share";
import { ThemeToggle } from "@/components/theme-toggle";
import { AccessibilityApplier, AccessibilityMenu } from "@/components/accessibility-widget";
import { DIVISIONS, SOLUTIONS, mainLink } from "@/lib/site-links";

type Group = { title: string; items: [string, string][] };

/** The header links and menu match elevex.digital and the apps site: change all three together. */
const mainNav: [string, string][] = [
  ["Divisions", mainLink("/", "header", "#divisions")],
  ["Products", mainLink("/", "header", "#products")],
  ["About", mainLink("/", "header", "#about")],
  ["Contact", mainLink("/", "header", "#contact")],
];

const groups: Group[] = [
  {
    title: "On this page",
    items: [
      ["How It Works", "#how"],
      ["Review Options", "#pricing"],
      ["About Us", "#about"],
      ["FAQs", "#faq"],
      ["Get my options by email", "#consultation"],
      ["Had your call? Get your options", "#existing-client"],
    ],
  },
  { title: "Divisions", items: DIVISIONS("menu") },
  { title: "Digital Solutions", items: [["Get a price", mainLink("/solutions", "menu", "#consultation")], ...SOLUTIONS("menu")] },
  {
    title: "Company",
    items: [
      ["ELEVEX home", mainLink("/")],
      ["About", mainLink("/", "menu", "#about")],
      ["Our Work", mainLink("/work")],
      ["Contact", mainLink("/", "menu", "#contact")],
      ["Privacy Policy", mainLink("/privacy")],
      ["Terms of Service", mainLink("/terms")],
    ],
  },
];

export function SiteHeader() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const base = pathname === "/" ? "" : "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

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

  return (
    <>
    <AccessibilityApplier />
    <header className="fixed inset-x-0 top-0 z-50 border-b border-cloud/10 bg-navy/95 backdrop-blur">
      <div className="relative z-10 mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-5 lg:px-8">
        <div className="flex shrink-0 items-center gap-2.5">
          <a
            href={pathname === "/" ? "#top" : "/"}
            className="shrink-0 text-xl transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
          >
            <LogoLockup />
          </a>
          <a
            href={pathname === "/" ? "#top" : "/"}
            aria-label="ELEVEX, back to top"
            className="hidden border-l border-cloud/15 py-4 pl-2.5 text-xs font-extrabold uppercase leading-none tracking-[0.14em] text-electric transition-colors hover:text-cloud sm:inline-block lg:hidden xl:inline-block"
          >
            Time-Saver Review
          </a>
        </div>

        <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex">
          <ul className="flex items-center">
            {mainNav.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-cloud/80 transition-colors hover:text-electric">{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <BookCta placement="header" base={base} size="sm" className="h-11 px-4 text-[0.8125rem] sm:text-sm max-[389px]:hidden" />
          <HeaderShare />

          <div className="relative">
            <button
              ref={triggerRef}
              type="button"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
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
                role="navigation"
                aria-label="Site menu"
                className="absolute right-0 top-[calc(100%+0.5rem)] z-50 max-h-[75vh] w-[min(20rem,calc(100vw-2.5rem))] origin-top-right animate-in fade-in-0 zoom-in-95 slide-in-from-top-1 overflow-y-auto rounded-xl border border-cloud/12 bg-navy p-4 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] backdrop-blur-xl duration-150 md:w-[34rem]"
              >
                <div className="mb-3 flex justify-end md:hidden">
                  <QuickShare inMenu />
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  {groups.map((group) => (
                    <div key={group.title}>
                      <p className="px-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-cloud/65">
                        {group.title}
                      </p>
                      <ul className="mt-1.5 space-y-0.5">
                        {group.items.map(([label, href]) => {
                          return (
                            <li key={href}>
                              <a
                                href={href.startsWith("#") ? `${base}${href}` : href}
                                onClick={() => setMenuOpen(false)}
                                className="group flex min-h-11 items-center gap-2 rounded-lg px-2 py-1.5 text-base transition-all md:min-h-10 md:text-sm duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric font-medium text-cloud/80 hover:bg-cloud/8 hover:text-cloud"
                              >
                                <span
                                  aria-hidden="true"
                                  className="h-3.5 w-0.5 rounded-full bg-transparent transition-colors group-hover:bg-electric/40"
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
                  <p className="px-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-cloud/65">Display and accessibility</p>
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
    </>
  );
}

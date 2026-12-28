import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { ChatProvider } from "@/components/chat-provider";
import { CurrencyProvider } from "@/hooks/use-currency";
import { initGetStartedTracking } from "@/lib/tracking";
import { ConsentBanner } from "@/components/consent-banner";
import { splashBootScript, splashCss } from "@/lib/splash-settings";


function NotFoundComponent() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "AI & Automation for Small Businesses | ELEVEX" },
      { property: "og:site_name", content: "ELEVEX" },
      { name: "description", content: "Practical AI, automation and custom-built systems for trades and small businesses." },
      { name: "author", content: "ELEVEX" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#030915" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      // Our own copy of the Manrope font, fetched alongside the page so text shows in it straight away.
      { rel: "preload", href: "/fonts/manrope-latin.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "icon", href: "/favicon.svg?v=2", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico?v=2", sizes: "any" },
      { rel: "icon", href: "/favicon.png?v=2", type: "image/png" },
      { rel: "icon", href: "/favicon-16x16.png?v=2", type: "image/png", sizes: "16x16" },
      { rel: "icon", href: "/favicon-32x32.png?v=2", type: "image/png", sizes: "32x32" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=4", sizes: "180x180" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: splashCss() }} />
        <script dangerouslySetInnerHTML={{ __html: splashBootScript() }} />
        <HeadContent />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-MQXKF515ZZ" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  var _c='',_tz='';try{_c=localStorage.getItem('elevex-consent')||''}catch(e){}
  try{_tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  var _eu=_tz.indexOf('Europe/')===0||_tz.indexOf('Atlantic/')===0;
  var _on=_c==='granted'||(_c!=='denied'&&!_eu);
  window.__elevexConsentFirst=_eu;
  var _v=_on?'granted':'denied';
  gtag('consent', 'default', {ad_storage:_v,analytics_storage:_v,ad_user_data:_v,ad_personalization:_v,wait_for_update:500});
  gtag('js', new Date());
  gtag('config', 'G-MQXKF515ZZ');`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  if(!_on)fbq('consent','revoke');
  fbq('init','2584415815378384');
  fbq('track','PageView');`,
          }}
        />
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("elevex-theme");if(t==="dark")document.documentElement.classList.add("dark");var a=localStorage.getItem("elevex-a11y");if(a){var s=JSON.parse(a),r=document.documentElement;if(s.fontScale&&s.fontScale!==100){r.style.setProperty("--a11y-font-scale",s.fontScale+"%");r.classList.add("a11y-font-scale");}s.contrast&&r.classList.add("a11y-contrast");s.grayscale&&r.classList.add("a11y-grayscale");s.underlineLinks&&r.classList.add("a11y-underline");s.readableFont&&r.classList.add("a11y-readable");s.reduceMotion&&r.classList.add("a11y-reduce-motion");s.bigCursor&&r.classList.add("a11y-cursor");s.spacing&&r.classList.add("a11y-spacing");}}catch(e){}})();`,
          }}
        />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => initGetStartedTracking(), []);

  return (
    <QueryClientProvider client={queryClient}>
      <CurrencyProvider>
        <ChatProvider>
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
          <ConsentBanner />
        </ChatProvider>
      </CurrencyProvider>
    </QueryClientProvider>
  );

}

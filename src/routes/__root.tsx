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
      { title: "ELEVEX | Digital Solutions & Systems Development: Apps, Websites & Social Media" },
      { property: "og:site_name", content: "ELEVEX" },
      { name: "description", content: "ELEVEX designs, builds and runs custom apps, websites and social media for your business. See a free working preview before you pay." },
      { name: "author", content: "ELEVEX" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://elevex.digital/og-image.jpg?v=4" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:image", content: "https://elevex.digital/og-image.jpg?v=4" },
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
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=3", sizes: "180x180" },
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
        <style dangerouslySetInnerHTML={{ __html: `html[data-splash]::before{content:"";position:fixed;inset:0;z-index:2147483646;background:radial-gradient(60% 45% at 50% 46%,rgba(37,99,235,.30),rgba(37,99,235,0) 70%),#070d1a;transition:opacity .3s ease}html[data-splash]::after{content:"";position:fixed;left:50%;top:50%;z-index:2147483647;width:min(46vw,190px);aspect-ratio:326/287;background:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 326 287%22 width=%22326%22 height=%22287%22%3E%3Cdefs%3E%3ClinearGradient id=%22sltl%22 x1=%220.5%22 y1=%220.5%22 x2=%220%22 y2=%220%22%3E%3Cstop offset=%220%22 stop-color=%22%234ade80%22/%3E%3Cstop offset=%221%22 stop-color=%22%23bbf7d0%22/%3E%3C/linearGradient%3E%3ClinearGradient id=%22sdtl%22 x1=%220.5%22 y1=%220.5%22 x2=%220%22 y2=%220%22%3E%3Cstop offset=%220%22 stop-color=%22%2315803d%22/%3E%3Cstop offset=%221%22 stop-color=%22%2316a34a%22/%3E%3C/linearGradient%3E%3ClinearGradient id=%22sltr%22 x1=%220.5%22 y1=%220.5%22 x2=%221%22 y2=%220%22%3E%3Cstop offset=%220%22 stop-color=%22%23facc15%22/%3E%3Cstop offset=%221%22 stop-color=%22%23fef08a%22/%3E%3C/linearGradient%3E%3ClinearGradient id=%22sdtr%22 x1=%220.5%22 y1=%220.5%22 x2=%221%22 y2=%220%22%3E%3Cstop offset=%220%22 stop-color=%22%23ea580c%22/%3E%3Cstop offset=%221%22 stop-color=%22%23f97316%22/%3E%3C/linearGradient%3E%3ClinearGradient id=%22slbl%22 x1=%220.5%22 y1=%220.5%22 x2=%220%22 y2=%221%22%3E%3Cstop offset=%220%22 stop-color=%22%2322d3ee%22/%3E%3Cstop offset=%221%22 stop-color=%22%23a5f3fc%22/%3E%3C/linearGradient%3E%3ClinearGradient id=%22sdbl%22 x1=%220.5%22 y1=%220.5%22 x2=%220%22 y2=%221%22%3E%3Cstop offset=%220%22 stop-color=%22%234338ca%22/%3E%3Cstop offset=%221%22 stop-color=%22%232563eb%22/%3E%3C/linearGradient%3E%3ClinearGradient id=%22slbr%22 x1=%220.5%22 y1=%220.5%22 x2=%221%22 y2=%221%22%3E%3Cstop offset=%220%22 stop-color=%22%23e879f9%22/%3E%3Cstop offset=%221%22 stop-color=%22%23f5d0fe%22/%3E%3C/linearGradient%3E%3ClinearGradient id=%22sdbr%22 x1=%220.5%22 y1=%220.5%22 x2=%221%22 y2=%221%22%3E%3Cstop offset=%220%22 stop-color=%22%23be123c%22/%3E%3Cstop offset=%221%22 stop-color=%22%23e11d48%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d=%22M111.00,143.50 L163.00,143.50 L52.00,0.00 L0.00,0.00Z%22 fill=%22url%28%23sltl%29%22/%3E%3Cpath d=%22M163.00,76.27 L104.00,0.00 L52.00,0.00 L163.00,143.50Z%22 fill=%22url%28%23sdtl%29%22/%3E%3Cpath d=%22M222.00,0.00 L163.00,76.27 L163.00,143.50 L274.00,0.00Z%22 fill=%22url%28%23sltr%29%22/%3E%3Cpath d=%22M274.00,0.00 L163.00,143.50 L215.00,143.50 L326.00,0.00Z%22 fill=%22url%28%23sdtr%29%22/%3E%3Cpath d=%22M52.00,287.00 L163.00,143.50 L111.00,143.50 L0.00,287.00Z%22 fill=%22url%28%23slbl%29%22/%3E%3Cpath d=%22M104.00,287.00 L163.00,210.73 L163.00,143.50 L52.00,287.00Z%22 fill=%22url%28%23sdbl%29%22/%3E%3Cpath d=%22M274.00,287.00 L163.00,143.50 L163.00,210.73 L222.00,287.00Z%22 fill=%22url%28%23slbr%29%22/%3E%3Cpath d=%22M326.00,287.00 L215.00,143.50 L163.00,143.50 L274.00,287.00Z%22 fill=%22url%28%23sdbr%29%22/%3E%3C/svg%3E") center/contain no-repeat;filter:drop-shadow(0 0 22px rgba(80,160,255,.45));transform:translate(-50%,-50%) perspective(700px) rotateY(0);animation:xsp .95s cubic-bezier(.3,.1,.2,1) both;transition:opacity .3s ease}@keyframes xsp{from{transform:translate(-50%,-50%) perspective(700px) rotateY(-360deg) scale(.8)}to{transform:translate(-50%,-50%) perspective(700px) rotateY(0) scale(1)}}html[data-splash=out]::before,html[data-splash=out]::after{opacity:0}@media (prefers-reduced-motion:reduce){html[data-splash]::after{animation:none}}` }} />
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var d=document.documentElement,q=/[?&]splash\\b/.test(location.search),s=matchMedia('(display-mode: standalone)').matches||navigator.standalone;if(!(s||q))return;if(!q){if(sessionStorage.getItem('xsp'))return;sessionStorage.setItem('xsp','1')}d.setAttribute('data-splash','');var t=Date.now(),f=0;function e(){if(f)return;f=1;setTimeout(function(){d.setAttribute('data-splash','out');setTimeout(function(){d.removeAttribute('data-splash')},350)},Math.max(0,950-(Date.now()-t)))}addEventListener('load',e);setTimeout(e,2500)}catch(x){}})();` }} />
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

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const KEY = "elevex-consent";

/** Tells GA4 and the Meta Pixel what the visitor chose. Never throws. */
function applyConsent(granted: boolean) {
  try {
    const w = window as unknown as {
      gtag?: (...a: unknown[]) => void;
      fbq?: (...a: unknown[]) => void;
    };
    const v = granted ? "granted" : "denied";
    w.gtag?.("consent", "update", {
      ad_storage: v,
      analytics_storage: v,
      ad_user_data: v,
      ad_personalization: v,
    });
    w.fbq?.("consent", granted ? "grant" : "revoke");
  } catch {
    /* ignore */
  }
}

/**
 * Cookie choice for visitors in Europe and the UK. GA4 and the Meta Pixel start switched off for them
 * (see __root.tsx) and only collect after "Accept". Elsewhere they are on by default and no banner shows.
 * The choice is remembered on this device.
 */
export function ConsentBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Visitors in Europe (including the UK) must choose first, so only they see the banner.
    // Everyone else is counted by default, as set up in __root.tsx.
    const consentFirst = (window as unknown as { __elevexConsentFirst?: boolean }).__elevexConsentFirst === true;
    if (!consentFirst) return;
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  const choose = (granted: boolean) => {
    try {
      localStorage.setItem(KEY, granted ? "granted" : "denied");
    } catch {
      /* ignore */
    }
    applyConsent(granted);
    setShow(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie choice"
      className="fixed inset-x-0 bottom-0 z-[60] border-t bg-background/95 p-4 shadow-lg backdrop-blur"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          We use a few cookies to see which of our adverts work, so we can improve them. Nothing is collected unless you accept.{" "}
          <a className="underline" href="https://elevex.digital/privacy">Privacy</a>
        </p>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" onClick={() => choose(false)}>Decline</Button>
          <Button onClick={() => choose(true)}>Accept</Button>
        </div>
      </div>
    </div>
  );
}

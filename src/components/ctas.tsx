import { useEffect, useRef, type ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { trackFunnel } from "@/lib/tracking";

export const CTA_LABEL = "Book My Free Call";

/** Every booking button on the site: same label, same destination, counted by where it sits. */
export function BookCta({ placement, base = "", tabIndex, ...button }: { placement: string; base?: string; tabIndex?: number } & Pick<ButtonProps, "size" | "className">) {
  return (
    <Button asChild {...button}>
      <a href={`${base}#book`} tabIndex={tabIndex} onClick={() => trackFunnel("book_call_clicked", { placement })}>
        {CTA_LABEL}
      </a>
    </Button>
  );
}

/** The quieter route: the email form. */
export function EmailOptionsLink({ placement, children, className = "" }: { placement: string; children: ReactNode; className?: string }) {
  return (
    <a
      href="#consultation"
      onClick={() => trackFunnel("email_options_clicked", { placement })}
      className={`inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4 ${className}`}
    >
      {children}
    </a>
  );
}

/** A folded section that opens itself when a link or the address bar points at it. */
export function LinkedDetails({ id, summary, children }: { id: string; summary: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const open = () => {
      if (ref.current) ref.current.open = true;
    };
    const onHash = () => {
      if (window.location.hash === `#${id}`) open();
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link?.hash === `#${id}`) open();
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick, true);
    };
  }, [id]);

  return (
    <details ref={ref} id={id} className="scroll-mt-24">
      <summary className="flex min-h-11 cursor-pointer items-center">{summary}</summary>
      {children}
    </details>
  );
}

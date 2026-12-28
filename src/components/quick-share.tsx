import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, Copy, Link2, Mail, Share2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { sharePayload, shareTargets } from "@/lib/share";

function pageShare() {
  const title = document.title || "ELEVEX";
  const description =
    document.querySelector('meta[name="description"]')?.getAttribute("content") ||
    document.querySelector('meta[property="og:description"]')?.getAttribute("content") ||
    title;
  return sharePayload({ href: window.location.href, title, description });
}

async function copyLink(url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    try {
      const field = document.createElement("textarea");
      field.value = url;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const triggerClass =
  "flex size-11 cursor-pointer items-center justify-center rounded-full text-cloud/80 transition-colors duration-200 hover:bg-cloud/8 hover:text-electric focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric";

export function QuickShare({ inMenu = false }: { inMenu?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const copiedTimer = useRef<number>(0);
  const menuId = useId();

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const markCopied = () => {
    setCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const onPhoneShare = async () => {
    const payload = pageShare();
    if (navigator.share) {
      try {
        await navigator.share({ title: payload.title, text: payload.text, url: payload.url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    if (await copyLink(payload.url)) markCopied();
  };

  if (inMenu) {
    return (
      <button
        type="button"
        aria-label={copied ? "Link copied" : "Share this page"}
        onClick={() => void onPhoneShare()}
        className="flex size-11 cursor-pointer items-center justify-center rounded-full text-cloud/80 transition-colors duration-200 hover:bg-cloud/8 hover:text-electric focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
      >
        {copied ? (
          <Check className="size-5" strokeWidth={1.9} aria-hidden="true" />
        ) : (
          <Share2 className="size-5" strokeWidth={1.9} aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={copied ? "Link copied" : "Share this page"}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          className={triggerClass}
        >
          {copied ? (
            <Check className="size-5" strokeWidth={1.9} aria-hidden="true" />
          ) : (
            <Share2 className="size-5" strokeWidth={1.9} aria-hidden="true" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        id={menuId}
        align="end"
        sideOffset={8}
        className="z-50 min-w-44 rounded-xl border border-cloud/12 bg-navy p-1.5 text-cloud shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)]"
      >
        <ShareItem
          label={copied ? "Link copied" : "Copy link"}
          onSelect={async () => {
            const payload = pageShare();
            if (await copyLink(payload.url)) markCopied();
          }}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </ShareItem>
        <ShareLink label="WhatsApp" hrefKey="whatsapp" />
        <ShareLink label="Email" hrefKey="email" />
        <ShareLink label="Facebook" hrefKey="facebook" />
        <ShareLink label="X" hrefKey="x" />
        <ShareLink label="LinkedIn" hrefKey="linkedin" />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ShareItem({
  label,
  onSelect,
  children,
}: {
  label: string;
  onSelect: () => void | Promise<void>;
  children: ReactNode;
}) {
  return (
    <DropdownMenuItem
      className="min-h-10 cursor-pointer rounded-lg px-2.5 text-sm font-medium text-cloud/85 focus:bg-cloud/8 focus:text-cloud"
      onSelect={(event) => {
        event.preventDefault();
        void onSelect();
      }}
    >
      {children}
      {label}
    </DropdownMenuItem>
  );
}

function ShareLink({
  label,
  hrefKey,
}: {
  label: string;
  hrefKey: keyof ReturnType<typeof shareTargets>;
}) {
  const [href, setHref] = useState("#");
  useEffect(() => {
    const payload = pageShare();
    setHref(shareTargets(payload.url, payload.title, payload.text)[hrefKey]);
  }, [hrefKey]);
  const external = hrefKey !== "email";
  return (
    <DropdownMenuItem
      asChild
      className="min-h-10 cursor-pointer rounded-lg px-2.5 text-sm font-medium text-cloud/85 focus:bg-cloud/8 focus:text-cloud"
    >
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {hrefKey === "email" ? <Mail aria-hidden="true" /> : <Link2 aria-hidden="true" />}
        {label}
      </a>
    </DropdownMenuItem>
  );
}

export function HeaderShare() {
  return (
    <span className="hidden md:inline-flex">
      <QuickShare />
    </span>
  );
}

export function ElevexLogo({
  dark = true,
  compact = false,
  tagline = false,
}: {
  dark?: boolean;
  compact?: boolean;
  tagline?: boolean;
}) {
  if (compact) {
    return (
      <img
        src="/elevex-x.svg"
        alt="ELEVEX"
        width={986}
        height={873}
        decoding="async"
        className="h-8 w-auto object-contain"
      />
    );
  }
  return (
    <span className="inline-flex flex-col" aria-label="ELEVEX">
      <img
        src={dark ? "/elevex-wordmark-dark.svg" : "/elevex-wordmark-light.svg"}
        alt="ELEVEX"
        width={1652}
        height={290}
        fetchPriority="high"
        decoding="async"
        className="h-7 w-auto object-contain sm:h-8 md:h-9"
      />
      {tagline && (
        <span
          className={`mt-1 text-[0.5em] font-medium uppercase tracking-[0.32em] ${dark ? "text-cloud/50" : "text-navy/50"}`}
        >
          Digital Solutions Development
        </span>
      )}
    </span>
  );
}

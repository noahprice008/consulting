const items = [
  "Custom apps",
  "Social media, done for you",
  "AI assistants",
  "Online booking",
  "Automatic follow-ups",
  "Review requests",
  "Google Play and App Store",
  "Websites that win the job",
  "Your tools, talking to each other",
];

/** A slow ticker of what we build. Decorative, so hidden from screen readers. */
export function CapabilityTicker() {
  const row = [...items, ...items];
  return (
    <div
      aria-hidden="true"
      className="marquee relative overflow-hidden border-y border-cloud/10 bg-navy py-4 text-cloud"
    >
      <div className="[mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
      <div className="marquee-track gap-10">
        {row.map((item, i) => (
          <span key={`${item}-${i}`} className="flex shrink-0 items-center gap-10 text-sm font-extrabold uppercase tracking-widest text-cloud/70">
            {item}
            <span className="size-1.5 rotate-45 bg-electric" />
          </span>
        ))}
      </div>
      </div>
    </div>
  );
}

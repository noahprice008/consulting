/** The ELEVEX slogan. It lives under the logo and nowhere else on the page. */
export const SLOGAN = "Digital Solutions & Systems Development";

/** The slogan as set under the wordmark: two lines, each stretched to the wordmark's exact width. */
const SLOGAN_LINES = ["Digital Solutions &", "Systems Development"] as const;

/** The wordmark artwork is 1641 units wide; the slogan is drawn on the same grid so both share edges. */
const WORDMARK_WIDTH = 1641;

/**
 * The one logo lockup for the whole site: the ELEVEX wordmark with the slogan beneath it.
 * Use this wherever the logo appears, so the slogan is never typed out a second time.
 */
export function LogoLockup({ dark = true, className = "" }: { dark?: boolean; className?: string }) {
  return (
    <span className={`inline-flex flex-col gap-1 ${className}`.trim()} role="img" aria-label={`ELEVEX: ${SLOGAN}`}>
      <img
        src={dark ? "/elevex-wordmark-dark.svg?v=4" : "/elevex-wordmark-light.svg?v=4"}
        alt=""
        width={1641}
        height={290}
        fetchPriority="high"
        decoding="async"
        className="h-7 w-auto object-contain sm:h-8"
      />
      <svg
        viewBox={`0 0 ${WORDMARK_WIDTH} 196`}
        aria-hidden="true"
        className="block h-auto w-0 min-w-full fill-electric/85 font-sans font-semibold uppercase"
      >
        {SLOGAN_LINES.map((line, index) => (
          <text key={line} x="0" y={72 + index * 118} fontSize="98" textLength={WORDMARK_WIDTH} lengthAdjust="spacing">
            {line}
          </text>
        ))}
      </svg>
    </span>
  );
}

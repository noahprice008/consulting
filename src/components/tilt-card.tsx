import { useRef, type ElementType, type ReactNode } from "react";

/**
 * A card that tilts toward the pointer in 3D and catches a soft spotlight.
 * Mouse only: on touch screens it stays flat, and with reduced motion it
 * keeps the spotlight but never moves.
 */
export function TiltCard({
  as,
  className = "",
  children,
  max = 7,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  max?: number;
}) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement | null>(null);

  const reduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("a11y-reduce-motion");

  const move = (event: React.PointerEvent<HTMLElement>) => {
    const node = ref.current;
    if (!node || event.pointerType !== "mouse") return;
    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    node.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    node.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    if (reduced()) return;
    node.style.setProperty("--ry", `${((px - 0.5) * max * 2).toFixed(2)}deg`);
    node.style.setProperty("--rx", `${((0.5 - py) * max * 2).toFixed(2)}deg`);
  };

  const leave = () => {
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--rx", "0deg");
    node.style.setProperty("--ry", "0deg");
  };

  return (
    <Tag
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`tilt-card group relative ${className}`}
    >
      <span aria-hidden="true" className="tilt-spotlight" />
      {children}
    </Tag>
  );
}

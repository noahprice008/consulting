/**
 * Resolves the first time `node` is within `margin` of the screen (or straight
 * away where IntersectionObserver is missing). Used so heavy things, like the
 * 3D library, only download when a visitor is about to see them.
 */
export function whenNearViewport(node: Element, margin = "300px"): { promise: Promise<void>; cancel: () => void } {
  let observer: IntersectionObserver | null = null;
  const promise = new Promise<void>((resolve) => {
    if (typeof IntersectionObserver === "undefined") {
      resolve();
      return;
    }
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect();
          resolve();
        }
      },
      { rootMargin: margin },
    );
    observer.observe(node);
  });
  return { promise, cancel: () => observer?.disconnect() };
}

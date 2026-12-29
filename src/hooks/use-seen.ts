import { useEffect, useRef } from "react";

/** Calls `onSeen` once, when a good part of the element is really on screen. */
export function useSeen<T extends HTMLElement>(onSeen: () => void, threshold = 0.4) {
  const ref = useRef<T>(null);
  const call = useRef(onSeen);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      call.current();
    }, { threshold });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);
  return ref;
}

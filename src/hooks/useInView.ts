import { useEffect, useRef, useState } from "react";

type Options = {
  /** Stop observing after the first intersection. Right for reveal animations. */
  once?: boolean;
  rootMargin?: string;
  threshold?: number;
};

/**
 * Reports whether the referenced element is in view.
 *
 * Used for reveal-on-scroll and to keep the looping animation clips paused
 * until they're actually visible — 13 simultaneously decoding videos would
 * otherwise stall the main thread on the Animation page.
 */
export function useInView<T extends HTMLElement>({
  once = false,
  rootMargin = "0px 0px -10% 0px",
  threshold = 0.15,
}: Options = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin, threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once, rootMargin, threshold]);

  return [ref, inView] as const;
}

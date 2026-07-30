/**
 * Content-box width of an element, kept current through resizes.
 *
 * Measured in a layout effect so the first real measurement lands before the
 * browser paints — the gallery lays itself out from this number, and a value
 * that arrived a frame late would show as a visible reflow.
 */

import { useCallback, useEffect, useLayoutEffect, useState } from "react";

/** react-dom/server has no layout phase; the tests render there. */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useElementWidth<T extends HTMLElement>(fallback: number) {
  const [node, setNode] = useState<T | null>(null);
  const [width, setWidth] = useState(fallback);

  const ref = useCallback((element: T | null) => setNode(element), []);

  useIsomorphicLayoutEffect(() => {
    if (!node) return;

    setWidth(node.clientWidth || fallback);

    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const next = entry.contentRect.width;
        if (next > 0) setWidth(next);
      }
    });

    observer.observe(node);
    return () => observer.disconnect();
  }, [node, fallback]);

  return [ref, width] as const;
}

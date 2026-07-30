/**
 * Scroll-driven parallax — "works with the mouse scroll" (wireframe p04).
 *
 * Design notes:
 *  - One shared rAF loop for the whole page, not one per hero.
 *  - The loop writes a single `--p` custom property (0 -> 1 as the hero passes
 *    through the viewport) onto the hero element. CSS does the transforms, so
 *    React never re-renders while scrolling.
 *  - An IntersectionObserver removes the hero from the loop when it's offscreen,
 *    so a page with several heroes costs the same as a page with one.
 *  - Disabled entirely under prefers-reduced-motion; layers render as a static
 *    stack.
 */

import { useEffect, useRef } from "react";

import { useReducedMotion } from "./useReducedMotion";

const tracked = new Set<HTMLElement>();
let frame = 0;

function update() {
  frame = 0;

  for (const el of tracked) {
    const rect = el.getBoundingClientRect();
    const span = rect.height + window.innerHeight;
    if (span <= 0) continue;

    // 0 when the hero's top edge first enters from below,
    // 1 when its bottom edge has fully left the top.
    const progress = (window.innerHeight - rect.top) / span;
    el.style.setProperty("--p", clamp(progress).toFixed(4));
  }

  if (tracked.size > 0) frame = requestAnimationFrame(update);
}

function clamp(n: number): number {
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

function schedule() {
  if (frame === 0 && tracked.size > 0) frame = requestAnimationFrame(update);
}

function track(el: HTMLElement) {
  tracked.add(el);
  schedule();
}

function untrack(el: HTMLElement) {
  tracked.delete(el);
  if (tracked.size === 0 && frame !== 0) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
}

/** Attach the returned ref to the element that owns the `--p` property. */
export function useParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduced) {
      // Park it mid-range so the composition still reads as intended.
      el.style.setProperty("--p", "0.5");
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) track(el);
          else untrack(el);
        }
      },
      { rootMargin: "10% 0px" },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      untrack(el);
    };
  }, [reduced]);

  return ref;
}

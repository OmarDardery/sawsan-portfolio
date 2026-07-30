/**
 * Layered parallax driven by scroll *and* pointer, in the style of the
 * Crowsworn hero: a stack of oversized planes that separate as the page moves
 * under them and drift apart as the cursor crosses the scene.
 *
 * Design notes:
 *  - One shared rAF loop for the whole page, not one per hero.
 *  - The loop writes three custom properties onto each tracked hero:
 *      --p   0 -> 1 as the hero passes through the viewport (scroll)
 *      --mx  -1 -> 1 cursor position across the viewport
 *      --my  -1 -> 1 cursor position down the viewport
 *    CSS does the transforms, so React never re-renders while scrolling.
 *  - Scroll maps straight through, but the pointer is eased toward its target a
 *    fraction per frame. That lag is the whole character of the effect —
 *    tracking the cursor 1:1 reads as twitchy and cheap; the planes should feel
 *    like they have weight and settle into place.
 *  - Pointer drift is only wired up for a real mouse. On touch there is no
 *    hover position to read and the listener would just cost battery.
 *  - An IntersectionObserver removes the hero from the loop when it's offscreen,
 *    so a page with several heroes costs the same as a page with one.
 *  - Disabled entirely under prefers-reduced-motion; layers render as a static
 *    stack.
 */

import { useEffect, useRef } from "react";

import { useReducedMotion } from "./useReducedMotion";

/** Fraction of the remaining distance the pointer closes each frame. */
const EASE = 0.07;

/** Below this the eased value has visually arrived; stop writing it. */
const EPSILON = 0.0005;

const tracked = new Set<HTMLElement>();
let frame = 0;

let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;

let pointerBound = false;

function finePointer(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

function onPointerMove(event: PointerEvent) {
  const w = window.innerWidth || 1;
  const h = window.innerHeight || 1;
  targetX = (event.clientX / w) * 2 - 1;
  targetY = (event.clientY / h) * 2 - 1;
}

/** Cursor gone — let the scene settle back to its neutral composition. */
function onPointerOut() {
  targetX = 0;
  targetY = 0;
}

function bindPointer() {
  if (pointerBound || !finePointer()) return;
  pointerBound = true;
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerleave", onPointerOut);
}

function unbindPointer() {
  if (!pointerBound) return;
  pointerBound = false;
  window.removeEventListener("pointermove", onPointerMove);
  document.removeEventListener("pointerleave", onPointerOut);
  targetX = targetY = currentX = currentY = 0;
}

function update() {
  frame = 0;

  currentX += (targetX - currentX) * EASE;
  currentY += (targetY - currentY) * EASE;
  if (Math.abs(targetX - currentX) < EPSILON) currentX = targetX;
  if (Math.abs(targetY - currentY) < EPSILON) currentY = targetY;

  const mx = currentX.toFixed(4);
  const my = currentY.toFixed(4);

  for (const el of tracked) {
    const rect = el.getBoundingClientRect();
    const span = rect.height + window.innerHeight;
    if (span <= 0) continue;

    // 0 when the hero's top edge first enters from below,
    // 1 when its bottom edge has fully left the top.
    const progress = (window.innerHeight - rect.top) / span;
    el.style.setProperty("--p", clamp(progress).toFixed(4));
    el.style.setProperty("--mx", mx);
    el.style.setProperty("--my", my);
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
  bindPointer();
  schedule();
}

function untrack(el: HTMLElement) {
  tracked.delete(el);
  if (tracked.size === 0) {
    unbindPointer();
    if (frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
}

/** Attach the returned ref to the element that owns the `--p` / `--mx` / `--my` properties. */
export function useParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduced) {
      // Park it mid-range so the composition still reads as intended.
      el.style.setProperty("--p", "0.5");
      el.style.setProperty("--mx", "0");
      el.style.setProperty("--my", "0");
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

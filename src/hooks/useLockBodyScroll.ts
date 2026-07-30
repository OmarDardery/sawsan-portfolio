import { useEffect } from "react";

/**
 * Freezes the page behind the drawer and the lightbox.
 *
 * Uses `position: fixed` on the body rather than `overflow: hidden`, because iOS
 * Safari ignores the latter, and restores the exact scroll position on release
 * so reopening the page doesn't lose the reader's place.
 *
 * Reference-counted, so a lightbox opened from inside the drawer doesn't release
 * the lock when only one of the two closes.
 */

let locks = 0;
let savedY = 0;

function lock() {
  locks += 1;
  if (locks > 1) return;

  savedY = window.scrollY;
  const { body } = document;
  // Compensate for the scrollbar disappearing, or the layout shifts sideways.
  const gap = window.innerWidth - document.documentElement.clientWidth;

  body.style.position = "fixed";
  body.style.top = `-${savedY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  if (gap > 0) body.style.paddingRight = `${gap}px`;
}

function release() {
  locks = Math.max(0, locks - 1);
  if (locks > 0) return;

  const { body } = document;
  body.style.position = "";
  body.style.top = "";
  body.style.left = "";
  body.style.right = "";
  body.style.width = "";
  body.style.paddingRight = "";

  window.scrollTo({ top: savedY, behavior: "auto" });
}

export function useLockBodyScroll(active: boolean) {
  useEffect(() => {
    if (!active) return;
    lock();
    return release;
  }, [active]);
}

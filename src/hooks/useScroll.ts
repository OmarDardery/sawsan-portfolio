/**
 * The three scroll behaviours the wireframes call for, kept together because
 * they interact and getting one wrong silently breaks another:
 *
 *   1. route change            -> jump to top (unless the URL carries a hash)
 *   2. same-page anchor        -> smooth scroll ("Contact" jumps to the footer)
 *   3. cross-page anchor       -> navigate, wait for paint, then scroll
 *
 * `html { scroll-behavior: smooth }` is deliberately not used; it would fight
 * cases 1 and 3.
 */

import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { prefersReducedMotion } from "./useReducedMotion";

/** Header height in px, read from the token so the two can't drift apart. */
function headerOffset(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--header-h");
  const rem = parseFloat(raw);
  if (Number.isNaN(rem)) return 68;
  const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return raw.includes("rem") ? rem * rootPx : rem;
}

function scrollToElement(el: Element, smooth: boolean) {
  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset() - 16;
  window.scrollTo({
    top: Math.max(0, top),
    behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto",
  });
}

/**
 * Scrolls to an id on the current page. Returns false if the target isn't in
 * the DOM, which is how the cross-page path knows it needs to navigate first.
 */
export function scrollToId(id: string, smooth = true): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  scrollToElement(el, smooth);
  return true;
}

/** Behaviour 1 — reset to top on navigation, but never fight a hash link. */
export function useScrollToTop() {
  const { pathname, hash } = useLocation();
  const previous = useRef(pathname);

  useEffect(() => {
    if (hash) return;
    // Only on an actual path change; a search-param change shouldn't jump.
    if (previous.current === pathname) return;
    previous.current = pathname;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);
}

/**
 * Behaviour 3 — honour `location.hash` after the route has painted.
 *
 * The target does not exist during the effect that follows the navigation
 * commit for a route that is still mounting its children, and images without
 * reserved height would move it afterwards. So this retries across a few frames
 * rather than assuming one is enough.
 */
export function useHashScroll() {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));

    let frame = 0;
    let attempts = 0;
    const MAX_ATTEMPTS = 30; // ~500ms at 60fps

    const tick = () => {
      attempts += 1;
      if (scrollToId(id, false) || attempts >= MAX_ATTEMPTS) return;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // `key` changes even when navigating to the same hash twice, so a repeated
    // click on the same anchor still re-scrolls.
  }, [hash, key]);
}

/**
 * Behaviour 2 (+ 3) — returns a handler for anchor links.
 *
 * If the target is on this page it scrolls smoothly without touching the URL
 * bar. If it's on another page it navigates with the hash and lets
 * `useHashScroll` finish the job.
 */
export function useAnchorNavigate() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return useCallback(
    (to: string, id: string) => {
      if (to === pathname) {
        scrollToId(id, true);
        return;
      }
      navigate(`${to}#${id}`);
    },
    [navigate, pathname],
  );
}

/**
 * Tracks which of `ids` is the section currently in view, for the game-logo row.
 *
 * Uses a band across the upper-middle of the viewport rather than a single line,
 * so the active item changes at a natural point rather than only once a section
 * touches the very top.
 */
export function useActiveSection(ids: string[], active: (id: string) => void) {
  const callback = useRef(active);
  callback.current = active;

  useEffect(() => {
    if (ids.length === 0) return;

    const visible = new Map<string, number>();

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.intersectionRatio);
          } else {
            visible.delete(entry.target.id);
          }
        }

        let best: string | null = null;
        let bestRatio = -1;
        for (const [id, ratio] of visible) {
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        }
        if (best) callback.current(best);
      },
      {
        // Ignore the top header band and the bottom third of the viewport.
        rootMargin: "-20% 0px -40% 0px",
        threshold: [0, 0.15, 0.35, 0.6, 0.9],
      },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [ids.join("|")]);
}

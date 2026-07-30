import { useEffect, useRef } from "react";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Traps Tab inside an overlay while it's open, and returns focus to whatever was
 * focused before it opened — the drawer returns focus to the hamburger, the
 * lightbox to the thumbnail you clicked.
 *
 * Shared by SideDrawer and Lightbox, which have identical requirements.
 */
export function useFocusTrap<T extends HTMLElement>(active: boolean, onEscape?: () => void) {
  const ref = useRef<T>(null);
  const restoreTo = useRef<HTMLElement | null>(null);
  const escape = useRef(onEscape);
  escape.current = onEscape;

  useEffect(() => {
    if (!active) return;

    restoreTo.current = document.activeElement as HTMLElement | null;

    const container = ref.current;
    if (container) {
      // Prefer a real control; fall back to the container itself.
      const first = container.querySelector<HTMLElement>(FOCUSABLE);
      (first ?? container).focus({ preventScroll: true });
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        escape.current?.();
        return;
      }

      if (event.key !== "Tab" || !ref.current) return;

      const targets = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        el => el.offsetParent !== null || el === document.activeElement,
      );
      if (targets.length === 0) return;

      const first = targets[0]!;
      const last = targets[targets.length - 1]!;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      restoreTo.current?.focus({ preventScroll: true });
    };
  }, [active]);

  return ref;
}

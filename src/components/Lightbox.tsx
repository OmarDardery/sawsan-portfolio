import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { picture, type GalleryItem } from "../data/media";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";
import "./Lightbox.css";

type Props = {
  items: GalleryItem[];
  /** Index into `items`, or null when closed. */
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
};

/**
 * Wireframe p07: "when you click any image it just gets bigger and when the user
 * clicks any where else the image closes and also there is 2 arrows in the right
 * and the left".
 *
 * Plus the things a sketch can't say: Escape, arrow keys, a focus trap that
 * returns focus to the thumbnail you opened, scroll lock, touch swipe, and
 * preloading the neighbours so arrowing through doesn't flash.
 */
export function Lightbox({ items, index, onClose, onNavigate }: Props) {
  const open = index !== null;
  const panelRef = useFocusTrap<HTMLDivElement>(open, onClose);
  useLockBodyScroll(open);

  const count = items.length;

  const step = useCallback(
    (delta: number) => {
      if (index === null || count === 0) return;
      onNavigate((index + delta + count) % count);
    },
    [index, count, onNavigate],
  );

  // Arrow keys. Escape is handled by the focus trap.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, step]);

  // Preload the neighbours at full size so arrowing through is instant.
  useEffect(() => {
    if (index === null || count < 2) return;
    for (const delta of [1, -1]) {
      const neighbour = items[(index + delta + count) % count];
      if (!neighbour) continue;
      const img = new Image();
      img.src = picture(neighbour.key).src;
    }
  }, [index, items, count]);

  // Touch swipe.
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    if (touch) touchStart.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // Ignore mostly-vertical drags so a scroll gesture doesn't page the image.
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    step(dx < 0 ? 1 : -1);
  };

  if (!open || index === null) return null;

  const item = items[index];
  if (!item) return null;
  const img = picture(item.key);

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.caption}
      ref={panelRef}
      tabIndex={-1}
      /* Clicking the backdrop closes; clicks on the figure stop propagating. */
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <button
        type="button"
        className="lightbox__close"
        onClick={onClose}
        aria-label="Close"
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path
            d="M5 5l14 14M19 5L5 19"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            className="lightbox__arrow lightbox__arrow--prev"
            onClick={event => {
              event.stopPropagation();
              step(-1);
            }}
            aria-label="Previous image"
          >
            <Chevron />
          </button>
          <button
            type="button"
            className="lightbox__arrow lightbox__arrow--next"
            onClick={event => {
              event.stopPropagation();
              step(1);
            }}
            aria-label="Next image"
          >
            <Chevron />
          </button>
        </>
      )}

      <figure className="lightbox__figure" onClick={event => event.stopPropagation()}>
        <picture>
          <source type="image/avif" srcSet={img.avif} sizes="92vw" />
          <source type="image/webp" srcSet={img.webp} sizes="92vw" />
          <img
            src={img.src}
            alt={item.caption}
            width={img.width}
            height={img.height}
            /* key forces a fresh element per item so the fade replays. */
            key={item.key}
          />
        </picture>
        <figcaption className="lightbox__caption">
          <span>{item.caption}</span>
          {count > 1 && (
            <span className="lightbox__counter">
              {index + 1} / {count}
            </span>
          )}
        </figcaption>
      </figure>
    </div>,
    document.body,
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path
        d="M15 5l-7 7 7 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

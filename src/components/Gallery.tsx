import { useState } from "react";

import type { GalleryItem } from "../data/media";
import { Lightbox } from "./Lightbox";
import { ProgressiveImage } from "./ProgressiveImage";
import "./Gallery.css";

type Props = {
  items: GalleryItem[];
  /** Rendered width hint for srcset selection. */
  sizes?: string;
};

/**
 * The mixed-aspect mosaic from wireframe p06.
 *
 * Built on CSS multi-column rather than a row-span grid, so every piece keeps
 * its true aspect ratio — cropping artwork to fit a grid cell is the wrong
 * trade for an art portfolio. Items marked `wide` use `column-span: all` to
 * break the full width, which is what produces the sketch's panoramic bands.
 */
export function Gallery({ items, sizes = "(max-width: 48rem) 92vw, 30vw" }: Props) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <ul className="gallery">
        {items.map((item, i) => (
          <li
            key={`${item.key}-${i}`}
            className={`gallery__cell${item.wide ? " gallery__cell--wide" : ""}`}
          >
            <button
              type="button"
              className="gallery__tile"
              onClick={() => setOpen(i)}
              aria-label={`Enlarge: ${item.caption}`}
            >
              <ProgressiveImage
                imageKey={item.key}
                alt={item.caption}
                /* A full-width band is rendered much larger than a column. */
                sizes={item.wide ? "(max-width: 48rem) 92vw, 88vw" : sizes}
                className="gallery__img"
              />
              <span className="gallery__caption">{item.caption}</span>
            </button>
          </li>
        ))}
      </ul>

      <Lightbox items={items} index={open} onClose={() => setOpen(null)} onNavigate={setOpen} />
    </>
  );
}

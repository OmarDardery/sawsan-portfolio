import { useMemo, useState } from "react";

import { picture, type GalleryItem } from "../data/media";
import { useElementWidth } from "../hooks/useElementWidth";
import { galleryMetrics, justify, layoutAspect } from "./justify";
import { Lightbox } from "./Lightbox";
import { ProgressiveImage } from "./ProgressiveImage";
import "./Gallery.css";

type Props = {
  items: GalleryItem[];
};

/** Width assumed before the container has been measured, i.e. during SSR. */
const FALLBACK_WIDTH = 1200;

/**
 * Justified rows, the way a photo gallery does it.
 *
 * Every tile in a row is the same height and every row fills the full width, so
 * there are no black gaps between pieces — and because the packing is computed
 * rather than left to `flex-grow`, no row can exceed the target height. That is
 * what stops a piece that lands alone on a line from blowing up to several
 * times the size of its neighbours.
 *
 * This replaces a multi-column masonry that raggeded out at the bottom of each
 * column and gave `wide` pieces the entire width — the two things that produced
 * the black holes and the oversized images.
 *
 * Wide panoramas (some level art runs 5:1) still get a line to themselves, but
 * as a thin band: at that ratio the full width is only a fifth as tall.
 */
export function Gallery({ items }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const [ref, width] = useElementWidth<HTMLUListElement>(FALLBACK_WIDTH);

  const intrinsic = useMemo(() => items.map(item => picture(item.key).aspect), [items]);

  const { aspects, widths } = useMemo(() => {
    const laid = intrinsic.map(aspect => layoutAspect(aspect, width));
    const rows = justify(laid, { width, ...galleryMetrics(width) });

    // Flatten back to one width per item, so the markup stays a single list.
    const widths = new Array<number>(laid.length).fill(0);
    for (const row of rows) {
      for (const index of row.indices) {
        widths[index] = laid[index]! * row.height;
      }
    }
    return { aspects: laid, widths };
  }, [intrinsic, width]);

  return (
    <>
      <ul className="gallery" ref={ref}>
        {items.map((item, i) => (
          <li
            key={`${item.key}-${i}`}
            className="gallery__cell"
            style={
              {
                width: `${widths[i]!.toFixed(2)}px`,
                "--a": aspects[i]!.toFixed(3),
              } as React.CSSProperties
            }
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
                cover
                sizes={`${Math.ceil(widths[i]!)}px`}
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

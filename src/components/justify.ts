/**
 * Justified-row layout, the algorithm photo galleries use.
 *
 * Given the aspect ratio of each piece, it packs them into rows that each fill
 * the container exactly and share a common height. Nothing is cropped beyond
 * the caller's aspect clamp, no black gaps open up between pieces, and — the
 * point of doing this in JS rather than with flex-grow — **no row is ever
 * taller than `target`**, so a piece that happens to land alone on a line can't
 * balloon to three times the size of everything around it.
 *
 * Pure and framework-free so it can be tested directly.
 */

export type JustifiedRow = {
  /** Indices into the input array, in order. */
  indices: number[];
  /** Row height in px. Widths are `aspect * height`. */
  height: number;
};

export type JustifyOptions = {
  /** Content width available to the row, in px. */
  width: number;
  /** Preferred row height in px. Rows land at or below this. */
  target: number;
  /** Horizontal space between tiles, in px. */
  gap: number;
};

/** Matches `gap` in Gallery.css (--sp-3, 0.75rem). */
export const GALLERY_GAP = 12;

/**
 * Pixels shaved off the container before packing.
 *
 * Rows are built to fill the width *exactly*, and flex wraps on the slightest
 * overflow. Without this margin, a sub-pixel rounding error in the last tile of
 * a row is enough to push it onto the next line — and since every following
 * tile then shifts along too, one fractional pixel visibly cascades the whole
 * gallery out of shape. A pixel of slack is invisible and makes the wrap
 * deterministic.
 */
export const GALLERY_SAFETY = 1;

/**
 * Layout metrics for a given container width.
 *
 * Lives here rather than in the component so the tests exercise the same
 * numbers the browser gets.
 */
export function galleryMetrics(width: number) {
  /*
   * A phone is too narrow to justify two pieces against each other: pairing the
   * portrait character sheet with a panorama crushes the row to 100px, leaving
   * the portrait 72px wide. So below this width every piece gets its own
   * full-width row — the target is set above the tallest a single tile can be,
   * which is what makes the packer close each row after one item.
   */
  const single = width < 460;

  const minAspect = single ? 0.9 : 0.72;

  return {
    gap: GALLERY_GAP,

    /* Row height to aim for — a larger share of a narrow screen. */
    target: single ? width / minAspect : width < 780 ? width * 0.4 : Math.min(260, width * 0.22),

    /*
     * The one portrait piece in the set is 1721×4325 (aspect 0.4); left alone
     * it would make its whole row four times the height of every other row.
     */
    minAspect,

    /*
     * Some level art runs 5.4:1. Given a full desktop row that's a legible
     * panoramic band, but on a phone it's a 64px sliver — so narrow screens
     * crop it to something tappable instead. The lightbox always shows the
     * piece uncropped.
     */
    maxAspect: single ? 2.2 : width < 780 ? 2.6 : Infinity,
  };
}

/** The proportions a tile is laid out at, which may be a crop of the artwork. */
export function layoutAspect(aspect: number, width: number): number {
  const { minAspect, maxAspect } = galleryMetrics(width);
  return Math.min(maxAspect, Math.max(minAspect, aspect));
}

export function justify(aspects: number[], options: JustifyOptions): JustifiedRow[] {
  const { target, gap } = options;
  const width = Math.max(1, options.width - GALLERY_SAFETY);

  const rows: JustifiedRow[] = [];
  let current: number[] = [];
  let aspectSum = 0;

  /** Height a row of `n` tiles with total aspect `sum` needs to fill the width. */
  const heightFor = (sum: number, n: number) => (width - gap * (n - 1)) / sum;

  /*
   * Strictly greedy: keep adding until the row is short enough to fit, then
   * close it. Closing a row *before* the piece that brought it under target
   * would leave that row taller than the target, and "no tile is oversized" is
   * the harder guarantee of the two — a row that comes out shorter than the
   * target still reads fine, an image three times everything around it doesn't.
   */
  for (let i = 0; i < aspects.length; i++) {
    current.push(i);
    aspectSum += aspects[i]!;

    const height = heightFor(aspectSum, current.length);
    if (height > target) continue;

    rows.push({ indices: current, height });
    current = [];
    aspectSum = 0;
  }

  /*
   * The leftovers never stretch to fill the line — that is exactly the
   * oversized-image behaviour this replaces. They sit at the target height and
   * the row simply ends early.
   */
  if (current.length > 0) {
    rows.push({
      indices: current,
      height: Math.min(target, heightFor(aspectSum, current.length)),
    });
  }

  return rows;
}

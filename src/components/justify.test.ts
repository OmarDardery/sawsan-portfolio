/**
 * The two defects the justified layout exists to prevent — reported against the
 * masonry it replaced — were "black gaps between the pieces" and "some images
 * far too big". Both are properties of the packing, so they can be asserted
 * against the real artwork rather than eyeballed in a browser.
 *
 * These use `galleryMetrics` / `layoutAspect`, the same functions the component
 * calls, so the numbers under test are the numbers the browser gets.
 */

import { expect, test } from "bun:test";

import { GAMES } from "../data/games";
import { IMAGES } from "../data/manifest.generated";
import { picture } from "../data/media";
import { GALLERY_SAFETY, galleryMetrics, justify, layoutAspect } from "./justify";

/**
 * The runs the gallery actually packs: one per group of every project. Grouping
 * matters to the packer — a group of one or two pieces is a last row with
 * nothing before it, which is where stretching used to show up — and the two
 * games bring different shapes, panoramic level art against near-square phone
 * deck pages.
 */
const galleryRuns = GAMES.flatMap(game =>
  game.gallery.flatMap(section =>
    section.groups.map(group => group.items.map(item => picture(item.key).aspect)),
  ),
);

/** The same pieces as one long run, as the packer saw them before the regrouping. */
const galleryAspects = galleryRuns.flat();

/** Every still, regardless of where it's used. */
const allAspects = Object.values(IMAGES).map(entry => entry.width / entry.height);

/** Phone, small tablet, tablet, laptop, desktop — content width in px. */
const widths = [343, 688, 1024, 1328, 1600];

function layout(aspects: number[], width: number) {
  const metrics = galleryMetrics(width);
  const laid = aspects.map(a => layoutAspect(a, width));
  return { laid, metrics, rows: justify(laid, { width, ...metrics }) };
}

test("every piece is placed exactly once", () => {
  for (const width of widths) {
    for (const aspects of galleryRuns) {
      const { rows } = layout(aspects, width);
      const placed = rows.flatMap(row => row.indices).sort((a, b) => a - b);
      expect(placed).toEqual(aspects.map((_, i) => i));
    }
  }
});

test("no row is taller than the target, at any width", () => {
  for (const width of widths) {
    for (const aspects of [...galleryRuns, galleryAspects, allAspects]) {
      const { rows, metrics } = layout(aspects, width);
      const tallest = Math.max(...rows.map(r => r.height));
      // Half a pixel of float slack.
      expect(tallest).toBeLessThanOrEqual(metrics.target + 0.5);
    }
  }
});

test("every row but the last fills the width exactly — no gaps", () => {
  for (const width of widths) {
    for (const aspects of galleryRuns) {
      const { rows, laid, metrics } = layout(aspects, width);

      for (const row of rows.slice(0, -1)) {
        const used =
          row.indices.reduce((sum, i) => sum + laid[i]! * row.height, 0) +
          metrics.gap * (row.indices.length - 1);
        expect(Math.abs(used - (width - GALLERY_SAFETY))).toBeLessThan(0.5);
      }
    }
  }
});

/**
 * A row gets shorter than the target when a panorama joins it, which is fine —
 * but no individual tile should collapse to something you can't make out. This
 * is the check that caught a portrait paired with a 5:1 level on a phone,
 * leaving it 72px wide.
 */
test("no tile collapses into a sliver", () => {
  const FLOOR = 90; // px, in either dimension

  for (const width of widths) {
    for (const aspects of galleryRuns) {
      const { rows, laid } = layout(aspects, width);

      for (const row of rows) {
        expect(row.height).toBeGreaterThanOrEqual(FLOOR);

        const narrowest = Math.min(...row.indices.map(i => laid[i]! * row.height));
        expect(narrowest).toBeGreaterThanOrEqual(FLOOR);
      }
    }
  }
});

test("degenerate inputs don't throw", () => {
  const metrics = galleryMetrics(1328);
  expect(justify([], { width: 1328, ...metrics })).toEqual([]);
  expect(justify([1.78], { width: 0, ...metrics })).toHaveLength(1);
  // A single piece is the last row, so it sits at target height, not stretched.
  expect(justify([1.78], { width: 1328, ...metrics })[0]!.height).toBe(metrics.target);
});

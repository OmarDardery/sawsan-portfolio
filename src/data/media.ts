/**
 * Typed accessors over the generated manifest.
 *
 * Components never build /media URLs by hand — they go through here, so a
 * renamed or removed source fails loudly (and at the type level where possible)
 * instead of shipping a broken <img>.
 */

import {
  CLIPS,
  IMAGES,
  VIDEOS,
  type ClipKey,
  type ImageKey,
  type VideoKey,
} from "./manifest.generated";

export type { ClipKey, ImageKey, VideoKey };

export type Picture = {
  /** Largest generated width, used as the <img> src fallback. */
  src: string;
  avif: string;
  webp: string;
  width: number;
  height: number;
  aspect: number;
  blur: string;
  /** Composites over what's behind it — must not be given an opaque backdrop. */
  hasAlpha: boolean;
};

const MEDIA_ROOT = "/media";

function srcset(base: string, widths: readonly number[], ext: string): string {
  return widths.map(w => `${MEDIA_ROOT}/${base}@${w}.${ext} ${w}w`).join(", ");
}

/**
 * Resolves a manifest key into everything <picture> needs.
 *
 * Throws rather than returning a placeholder: a missing key means the manifest
 * is stale and `bun run assets` needs re-running, which is worth surfacing
 * immediately in dev rather than hunting a silent gap in a gallery later.
 */
export function picture(key: ImageKey): Picture {
  const entry = IMAGES[key];
  if (!entry) {
    throw new Error(`No manifest entry for "${key}". Run \`bun run assets\`.`);
  }

  const widest = entry.widths[0]!;

  return {
    src: `${MEDIA_ROOT}/${entry.base}@${widest}.webp`,
    avif: srcset(entry.base, entry.widths, "avif"),
    webp: srcset(entry.base, entry.widths, "webp"),
    width: entry.width,
    height: entry.height,
    aspect: entry.width / entry.height,
    blur: entry.blur,
    hasAlpha: entry.hasAlpha,
  };
}

export type Clip = {
  src: string;
  /** Still frame, so the tile shows artwork before (or instead of) playing. */
  poster: string;
  width: number;
  height: number;
};

export function clip(key: ClipKey): Clip {
  const entry = CLIPS[key];
  if (!entry) {
    throw new Error(`No clip entry for "${key}". Run \`bun run assets\`.`);
  }
  return {
    src: `${MEDIA_ROOT}/${entry.base}.mp4`,
    poster: `${MEDIA_ROOT}/${entry.poster}`,
    width: entry.width,
    height: entry.height,
  };
}

export type Video = {
  src: string;
  poster: string;
  duration: number;
  width: number;
  height: number;
};

export function video(key: VideoKey): Video {
  const entry = VIDEOS[key];
  if (!entry) {
    throw new Error(`No video entry for "${key}". Run \`bun run assets\`.`);
  }
  return {
    src: `${MEDIA_ROOT}/${entry.base}.mp4`,
    poster: `${MEDIA_ROOT}/${entry.poster}`,
    duration: entry.duration,
    width: entry.width,
    height: entry.height,
  };
}

/** "3:27" from a duration in seconds. */
export function formatDuration(seconds: number): string {
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * A gallery tile: an image plus the caption shown in the lightbox.
 *
 * There is deliberately no size flag. The gallery lays pieces out in justified
 * rows and takes each tile's proportions from the manifest, so emphasis comes
 * from the artwork's own shape rather than from a hand-picked "this one is big".
 */
export type GalleryItem = {
  key: ImageKey;
  caption: string;
};

export function items(...list: Array<[ImageKey, string]>): GalleryItem[] {
  return list.map(([key, caption]) => ({ key, caption }));
}

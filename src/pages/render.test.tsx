/**
 * Guards the two things most likely to break silently in a content-driven site:
 *
 *  1. Every page still renders. The data files are hand-written, and a bad
 *     manifest key throws inside `picture()` at render time rather than at
 *     compile time.
 *  2. Every media reference in the data resolves, and its derivative files
 *     actually exist on disk — i.e. the data and `bun run assets` haven't
 *     drifted apart.
 */

import { $ } from "bun";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";

import { GameSection } from "../components/GameSection";
import { CATEGORIES, CONTENT_CATEGORIES } from "../data/categories";
import { galleryItems, GAMES } from "../data/games";
import { CLIPS, IMAGES, VIDEOS } from "../data/manifest.generated";
import {
  clip,
  picture,
  video,
  type ClipKey,
  type ImageKey,
  type VideoKey,
} from "../data/media";
import { About } from "./About";
import { Category } from "./Category";
import { Games } from "./Games";
import { Home } from "./Home";
import { NotFound } from "./NotFound";

const pages: Array<[string, React.ReactElement]> = [
  ["/", <Home />],
  ["/games", <Games />],
  /*
   * `/games` renders whichever project the picker has selected, so the page test
   * only ever covers the first one. Each game's section is rendered directly as
   * well, or a bad key in the second project would go unnoticed until someone
   * clicked its logo.
   */
  ...GAMES.map(
    game => [`/games (${game.slug})`, <GameSection game={game} />] as [string, React.ReactElement],
  ),
  ...CONTENT_CATEGORIES.map(
    c => [`/${c.slug}`, <Category slug={c.slug} />] as [string, React.ReactElement],
  ),
  ["/about", <About />],
  ["/404", <NotFound />],
];

for (const [path, element] of pages) {
  test(`renders ${path}`, () => {
    const html = renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>);
    expect(html.length).toBeGreaterThan(200);
  });
}

/** Every image, clip and video key the content data points at. */
function referencedKeys() {
  const images: ImageKey[] = [];
  const clips: ClipKey[] = [];
  const videos: VideoKey[] = [];

  for (const category of CATEGORIES) {
    images.push(category.cardArt);
    for (const section of category.sections ?? []) {
      if (section.kind === "gallery") images.push(...section.items.map(i => i.key));
      if (section.kind === "layers") images.push(...section.layers.map(l => l.key));
      if (section.kind === "clips") clips.push(...section.clips.map(c => c.key));
      if (section.kind === "videos") {
        images.push(...section.videos.map(v => v.poster));
        videos.push(...section.videos.flatMap(v => (v.videoKey ? [v.videoKey] : [])));
      }
    }
  }

  for (const game of GAMES) {
    images.push(game.avatar, game.titleArt);
    if (game.video.poster) images.push(game.video.poster);
    images.push(...game.parallax.map(l => l.key));
    images.push(...galleryItems(game).map(i => i.key));
    if (game.video.videoKey) videos.push(game.video.videoKey);
  }

  return { images, clips, videos };
}

test("every media reference in the content data resolves", () => {
  const { images, clips, videos } = referencedKeys();
  expect(images.length).toBeGreaterThan(0);

  for (const key of images) expect(() => picture(key)).not.toThrow();
  for (const key of clips) expect(() => clip(key)).not.toThrow();
  for (const key of videos) expect(() => video(key)).not.toThrow();
});

/**
 * "Every project's material should go in that project's gallery." Each archive
 * maps to exactly one game, so nothing can be generated and then quietly shown
 * nowhere.
 *
 * Excluded on purpose:
 *  - the two `- Copy` exports, byte-for-byte repeats of a piece already in the set;
 *  - `avatar:*`, crops made for the section-nav circles;
 *  - hero material rather than gallery pieces: the first game's parallax planes
 *    only read as artwork once composited and its two letterings are the title,
 *    and Shanabawi's backdrop is a band cut out of a screen already in its
 *    gallery;
 *  - the two earlier-pass giants, which Sawsan cut from the page. They keep their
 *    derivatives on disk; they are simply no longer shown anywhere.
 */
test("each game's gallery holds every still from its own archive", () => {
  const cut = ["1-base/old male evil character.jpg", "1-base/old female evil character.jpg"];

  const excluded = (key: string) =>
    key.includes("- Copy") ||
    key.startsWith("avatar:") ||
    key.startsWith("top-background-for-the-parallax-effect/") ||
    key.startsWith("shanabawi-hero/") ||
    cut.includes(key);

  /** Which game a manifest key belongs to, by the archive its source lives in. */
  const owner = (key: string) => (key.startsWith("shanabawi-") ? "shanabawi" : "tota-in-rabbitland");

  for (const game of GAMES) {
    const shown = new Set<string>(galleryItems(game).map(item => item.key));
    const missing = Object.keys(IMAGES).filter(
      key => !excluded(key) && owner(key) === game.slug && !shown.has(key),
    );

    expect({ [game.slug]: missing }).toEqual({ [game.slug]: [] });
  }
});

test("no piece appears twice in the same gallery", () => {
  const duplicated: string[] = [];

  for (const list of [
    GAMES.flatMap(galleryItems),
    ...CATEGORIES.flatMap(c =>
      (c.sections ?? []).flatMap(s => (s.kind === "gallery" ? [s.items] : [])),
    ),
  ]) {
    const seen = new Set<string>();
    for (const item of list) {
      if (seen.has(item.key)) duplicated.push(item.key);
      seen.add(item.key);
    }
  }

  expect(duplicated).toEqual([]);
});

/**
 * Cut-out artwork must still be cut out after encoding.
 *
 * The pipeline used to flatten every derivative onto black, which turned the
 * parallax planes into opaque rectangles — stacked, the front one hid the two
 * behind it and the hero showed a single plane sliding around. Nothing errored;
 * it just looked like a CSS bug. So the alpha channel is asserted directly on
 * the shipped bytes.
 *
 * WebP is the format checked because it stores alpha only when there is alpha
 * to store. AVIF here always carries a channel, opaque or not, so it can't
 * distinguish the two cases.
 */
test("images that need transparency still have it after encoding", async () => {
  const flattened: string[] = [];

  for (const entry of Object.values(IMAGES)) {
    if (!entry.hasAlpha) continue;

    const file = `public/media/${entry.base}@${entry.widths[0]}.webp`;
    // Reports e.g. "srgba 4.0" or "srgb 3.0" — the colourspace is the first token,
    // and "srgba" / "graya" carry alpha where "srgb" / "gray" do not.
    const out = await $`magick identify -format "%[channels]" ${file}`.text();
    const space = out.trim().split(/\s+/)[0] ?? "";
    if (!space.endsWith("a")) flattened.push(`${file} (${space})`);
  }

  expect(flattened).toEqual([]);
});

/** The hero only composites if its planes are transparent. */
test("the parallax planes and title art are transparent", () => {
  const opaque = [GAMES[0]!.titleArt, ...GAMES[0]!.parallax.map(l => l.key)]
    // The far plane is the backdrop — it is meant to be solid.
    .filter(key => !key.endsWith("layer 3.png"))
    .filter(key => !picture(key).hasAlpha);

  expect(opaque).toEqual([]);
});

/**
 * Every playable file must actually be playable. The originals were MPEG-4
 * Part 2 (`mp4v`), which browsers silently refuse to decode — the symptom is an
 * empty coloured box, with no console error. `bun run assets` re-encodes to
 * H.264, and this asserts the encode really happened.
 */
test("every shipped video is H.264, not the undecodable MPEG-4 Part 2 original", async () => {
  const notH264: string[] = [];

  for (const entry of [...Object.values(CLIPS), ...Object.values(VIDEOS)]) {
    const path = `public/media/${entry.base}.mp4`;
    const head = new Uint8Array(await Bun.file(path).slice(0, 4096).arrayBuffer());
    const text = new TextDecoder("latin1").decode(head);
    // H.264 tracks declare an `avc1` sample entry; mp4v declares `mp4v`.
    if (!text.includes("avc1")) notH264.push(`${entry.base} (no avc1 sample entry)`);
  }

  expect(notH264).toEqual([]);
});

test("every derivative named by the manifest exists on disk", async () => {
  const missing: string[] = [];

  for (const entry of Object.values(IMAGES)) {
    for (const width of entry.widths) {
      for (const ext of ["avif", "webp"]) {
        const path = `public/media/${entry.base}@${width}.${ext}`;
        if (!(await Bun.file(path).exists())) missing.push(path);
      }
    }
  }

  for (const entry of [...Object.values(CLIPS), ...Object.values(VIDEOS)]) {
    for (const path of [`public/media/${entry.base}.mp4`, `public/media/${entry.poster}`]) {
      if (!(await Bun.file(path).exists())) missing.push(path);
    }
  }

  expect(missing).toEqual([]);
});

/**
 * A <video> with no poster paints nothing until it decodes a frame, and
 * browsers cap concurrent decoders — so on a page of thirteen tiles the ones
 * over the cap render as empty boxes. The poster is what makes that degrade to
 * "a still frame" instead of "broken".
 */
test("every video declares a poster frame", () => {
  const withoutPoster = [...Object.values(CLIPS), ...Object.values(VIDEOS)]
    .filter(v => !v.poster)
    .map(v => v.base);
  expect(withoutPoster).toEqual([]);
});

/** Thirteen of these decode at once; 480p keeps that inside the budget. */
test("looping clips are 480p, not 720p", () => {
  const tooTall = Object.values(CLIPS)
    .filter(c => c.height > 480)
    .map(c => `${c.base} (${c.width}x${c.height})`);
  expect(tooTall).toEqual([]);
});

/** Looping tiles autoplay on sight, so they have to stay small. */
test("no looping clip exceeds 1 MB", () => {
  const tooBig = Object.values(CLIPS)
    .filter(c => c.bytes > 1024 * 1024)
    .map(c => `${c.base} (${Math.round(c.bytes / 1024)} KB)`);
  expect(tooBig).toEqual([]);
});

/** Guards the Vercel Hobby static-upload ceiling of 100 MB. */
test("total media payload stays well under the deploy limit", () => {
  const bytes = [
    ...Object.values(CLIPS),
    ...Object.values(VIDEOS),
  ].reduce((sum, v) => sum + v.bytes, 0);

  expect(bytes).toBeLessThan(60 * 1024 * 1024);
});

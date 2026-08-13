# sawsan-portfolio

Portfolio site for Sawsan Rany — digital art & design. React + React Router, served
as a static SPA, built and bundled with Bun.

## Getting started

```bash
bun install
bun run assets   # generate web derivatives of the artwork (see below)
bun dev          # http://localhost:3000
```

```bash
bun test         # page render + asset manifest checks
bun x tsc --noEmit
bun run build    # -> dist/
```

## Assets

The originals in `public/game-dev-first-project/` come to **528 MB**, which cannot be
deployed: Vercel caps static uploads at 100 MB on Hobby, and `gameplay-video.mp4`
(267 MB) exceeds GitHub's 100 MB per-file limit outright. So the originals are
gitignored and treated as a local source archive — **back them up somewhere else, they
exist only on this machine.**

The second game has its own archive, `public/game-dev-second-project/`, on the same
terms. It is a separate root rather than folders inside the first because it arrived as
a separate delivery; its directories are named for the game (`shanabawi-screens/`,
`shanabawi-ui/`, …), which is also what keeps the two projects' manifest keys apart —
both archives have a UI folder.

`bun run assets` turns them into `public/media/` (~66 MB), which *is* committed and
deployed:

- **Images** → AVIF + WebP at 2–3 widths, plus a 24px blur placeholder inlined as a
  data URI. 123 sources, 240 MB → ~28 MB. Driven by ImageMagick through `Bun.$`, so
  there's no `sharp` dependency. A source smaller than its ladder's top rung keeps its
  own width as the top rung, so it is never downsampled to the rung below and stretched
  back out — nothing is ever upscaled.

**Transparency is preserved only where the source actually uses it.** Flattening onto
black compresses better and is right for anything full-bleed, but it is fatal for art
that composites over something else — a transparent foreground plane becomes an opaque
rectangle that hides every layer behind it, which is precisely how the parallax hero
broke. The script asks `magick identify -format '%[opaque]'` per file rather than
assuming per directory, because the two groups don't line up: the `3-ui/Screenshot (*)`
captures all declare an alpha channel but are fully opaque, while the eight pieces that
genuinely need it are spread across three directories. Each manifest entry records
`hasAlpha`, and `bun test` asserts the shipped WebP still carries the channel.
- **Looping clips** → the 13 character cycles, re-encoded to 720p H.264. 12 MB → 696 KB.
- **Cutscenes + gameplay** → 12 videos re-encoded to H.264. 424 MB → 38 MB, with
  the 3½-minute gameplay capture alone going 267 MB → 24 MB. Shanabawi's capture takes
  the `portrait` profile: every profile sizes by height, so the default would have given
  a 1080×1920 phone recording 405px of width. 1280 there is the same 720px across as a
  landscape video, stood on its end.

**ffmpeg is required, not optional.** Every short cycle and most of the cutscenes were
exported as MPEG-4 Part 2 (`mp4v`), which no browser can decode — a `<video>` pointed at
one renders an empty box with nothing in the console. They have to be re-encoded to
H.264. The encode also converts full-range to limited-range `yuv420p` and tags bt709, so
colours don't shift between decoders. The script finds ffmpeg on `PATH` or in the nix
store.

The script writes `src/data/manifest.generated.ts` — dimensions, widths and blur data
per image; duration, dimensions and byte size per video. Components go through
`src/data/media.ts` rather than building `/media` URLs by hand, so a stale key fails
loudly. `bun test` asserts every reference resolves, every derivative exists on disk,
every shipped video is really H.264, and the payload stays under the deploy ceiling.

**A partial archive is fine.** Because the originals are local-only, a machine can
easily hold just one folder of them — a new batch dropped in on its own, say. Source
directories that aren't present are skipped, and their existing manifest entries are
carried over verbatim as long as the derivatives are still in `public/media`, so a run
against one folder adds that folder instead of deleting the other sixty pieces. The run
prints how many entries it carried. An entry is only ever carried when its files are
really on disk, so the manifest can't come to name something that isn't there.

Flags: `bun run assets --force` regenerates everything (the default is incremental).

## Gallery layout

`Gallery` lays pieces out in justified rows — every tile in a row shares a height,
every row fills the full width. The packing is computed in `src/components/justify.ts`
rather than left to `flex-grow`, because flex has no way to say *"and never taller
than this"*: a piece that happens to land alone on a line stretches to the full width,
which is how the previous layout ended up with images three times the size of their
neighbours. The computed version caps every row at a target height, so the two failure
modes it replaced — black gaps between pieces, and oversized images — are both
structural impossibilities now, and `justify.test.ts` asserts that against the real
artwork at five viewport widths.

Two aspect ratios get clamped for layout only (the lightbox always shows the piece
whole): the 1721×4325 portrait, and — on phones — the 5.4:1 level panoramas, which
would otherwise be 64px-tall slivers. Below 460px every piece takes its own row.

**`/games` shows one project at a time.** The wireframe draws it as a one-pager with the
row of circular logos scrolling to each project, which worked while there was one project;
with two, reaching the second means scrolling past forty pieces belonging to the first. So
the row is a picker: `Games.tsx` holds the chosen slug in state and renders a single
`GameSection` (keyed by slug, so the gallery's measured width and lightbox state don't
carry over). Deliberately not a route — the page keeps one URL, and the picker is above
the fold on arrival.

The project gallery on `/games` is grouped rather than one long run: `Game.gallery` is
a list of sections, each holding groups that are packed independently — Tota's are
*Concept sketches*, *Final concept* and *Game user interface (UI)*, and Shanabawi's are
*Screen flow*, *User interface kit* and *Sprite sheets*, following the order of the
walkthrough deck it arrived as. `galleryItems(game)` flattens it for anything that just
wants the pieces.

`VideoEmbed` takes each video's shape from the manifest (`--video-ratio`) rather than
assuming 16:9, because Shanabawi is a phone game and its capture is 1080×1920. Its
`poster` is optional too: with no artwork key the poster is the still ffmpeg pulled out
of the video, which for a portrait capture beats cover-cropping a landscape painting
into a tall box.

## Parallax

`ParallaxHero` is driven by both scroll and pointer, in the manner of the
[Crowsworn](https://crowsworn.com/) hero: each plane has its own `depth` (scroll
travel) and `drift` (cursor travel) in `src/data/games.ts`, and `useParallax` writes
`--p`, `--mx` and `--my` onto the hero from one shared rAF loop. CSS does the
transforms, so nothing re-renders while scrolling.

The hero composites four assets from `top-background-for-the-parallax-effect/`: the far
forest (opaque backdrop), the mid plane with Tota and the rocket rabbit, the foreground
tree and grass, and the Arabic title lockup. All three painted planes share one crop and
one anchor (`object-fit: cover`, same `object-position`), so the painting stays a single
scene.

**The nearest plane is the anchor, and the swing grows with depth.** The foreground tree
and grass have `depth: 0` and hold the frame still like a proscenium arch; Tota and the
rabbit take one step of travel and the forest behind them takes double. That is the
reverse of physical parallax, and it is deliberate — the scene is framed like a camera
tracking a runner rather than a window onto a passing view, so the subject stays roughly
where the eye first found it while real depth opens up behind. The title sits along the
bottom over the ground and the water, because everywhere higher is occupied by the two
characters.

**Overscan is per plane, computed from that plane's own travel** — `depth / 2 + drift / 2`
vertically, a whole `drift` horizontally, plus 2px of slack — rather than one number for
the stack. Overscan is zoom, and zoom was the complaint the sizing work was fixing, so
only the planes that swing pay for swinging: the still foreground plane gets none and is
seen at its true framing, while the opaque backdrop can be pushed hard because nothing
registers against it. (What the layers do *not* share is a ground line — the backdrop's
bank and water, the mid plane's cliffs and the near grass strip are three separate
elements at three depths — which is what makes the differing overscans safe.)

**The hero is always full-bleed, and shaped by the artwork where there is room.**
`width: 100%` has to be stated rather than left to `auto`: a box with a preferred aspect
ratio transfers a definite constraint from one axis into the other, so `max-height: 88svh`
was quietly acting as a max-width of `88svh × 16/9` and the hero stopped short of the
edges in black bars on any wide screen. With the width stated, `aspect-ratio: 16 / 9` is
the shape the box takes when nothing else binds, `max-height` clamps it on a short window,
and past that point `cover` takes a little more off the top and bottom — the same crop
overscan already budgets for.

`--swing` scales every plane's travel and its overscan together, so the two can't fall
out of step. Phones set it to `0.45`: the hero there is 416px tall and `cover` has already
enlarged a 16:9 painting to fill it, so desktop-sized travel would zoom the backdrop past
recognition.

**`variant="banner"` is the hero for a game with no backdrop of its own.** Shanabawi
shipped as a portrait phone game with no key art, so its plane is a band cut out of the
level 3 basement screen — the only landscape framing the project has. That crop is 898px
wide, so the hero is shallower (`aspect-ratio: 12 / 5`, `max-height: 56svh`) to hold the
upscaling to roughly what a full-width hero costs anyway, and a phone game reads better as
a strip than as something pretending to be a wide vista. One plane, one slow drift: there is no depth in that art to separate,
and faking it would show. Its title art is an app icon rather than a wordmark, so
`titleArtKind: "badge"` renders it small beside the game's name set in type — the only
game where the `h2` is visible rather than `visually-hidden`.

The pointer value is eased toward its target ~7% per frame. That lag is the whole
character of the effect — tracking the cursor 1:1 reads as twitchy. Pointer drift is
only bound for `(hover: hover) and (pointer: fine)`, and the entire effect is skipped
under `prefers-reduced-motion`.

## Adding content

Everything is data-driven; no component changes needed.

| To add | Edit |
|---|---|
| A gallery piece, section, or category | `src/data/categories.ts` |
| A game — parallax hero, video, anchor, project gallery | `src/data/games.ts` |
| Contact links, bio, portrait, résumé | `src/data/site.ts` |

New source images need `bun run assets` re-run so the manifest picks them up.

## Fonts

`src/styles/fonts.css` has the `@font-face` blocks written but **commented out**, and
`--font-display` / `--font-body` / `--font-ar` in `tokens.css` point at system
fallbacks. `public/fonts/ARLRDBD.TTF` is Arial Rounded MT Bold, which is
Monotype-licensed — a desktop licence does not cover web embedding. Resolve that before
launch, then uncomment and repoint the tokens. No component names a family directly.

## Deploying

Vercel, framework preset **Other**. `vercel.json` sets the build command and output
directory, plus:

- **The SPA rewrite** (`/(.*)` → `/index.html`). Vercel resolves the filesystem *before*
  rewrites, so `/media/*` and the hashed bundles are served directly and only real app
  routes fall through to the shell. That is what makes `/games` and `/about` survive a
  hard refresh instead of 404ing.
- **Immutable caching for `/media/*`.** Derivative filenames carry their width, so a
  given URL's bytes never change.
- Baseline security headers on everything else.

Note that `vercel.json` is validated against a strict schema — unknown keys such as a
`comment` field are rejected and fail the deploy, so the reasoning lives here instead.

The deploy payload is ~69 MB, against a 100 MB static-upload limit on Hobby. If a second
project pushes that close to the ceiling, the gameplay capture is the obvious thing to
move off-site — set `youtubeId` instead of `videoKey` in `src/data/games.ts` and
`VideoEmbed` switches to a YouTube facade with no other changes.

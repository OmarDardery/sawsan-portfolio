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

`bun run assets` turns them into `public/media/` (~47 MB), which *is* committed and
deployed:

- **Images** → AVIF + WebP at 2–3 widths, plus a 24px blur placeholder inlined as a
  data URI. 64 sources, 130 MB → ~15 MB. Driven by ImageMagick through `Bun.$`, so
  there's no `sharp` dependency.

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
- **Cutscenes + gameplay** → 11 videos re-encoded to 720p H.264. 373 MB → 32 MB, with
  the 3½-minute gameplay capture alone going 267 MB → 24 MB.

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

## Parallax

`ParallaxHero` is driven by both scroll and pointer, in the manner of the
[Crowsworn](https://crowsworn.com/) hero: each plane has its own `depth` (scroll
travel) and `drift` (cursor travel) in `src/data/games.ts`, and `useParallax` writes
`--p`, `--mx` and `--my` onto the hero from one shared rAF loop. CSS does the
transforms, so nothing re-renders while scrolling.

The hero composites four assets from `top-background-for-the-parallax-effect/`: the far
forest (opaque backdrop), the mid plane with Tota and the rocket rabbit, the foreground
tree and grass, and the Arabic title lockup as the front-most plane. The three painted
planes are **one picture cut into depths**, so they share an identical framing —
same `inset`, same `object-fit: cover`, same `object-position`. Deliberately no
per-plane scaling: separation comes from travel alone, because zooming them by different
amounts about their centres makes the ground line step between layers. The title block
travels furthest and *against* the cursor, and sits in the upper third — the artwork puts
the rabbit across the middle of the frame, where a centred title would land on top of it.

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

The deploy payload is ~50 MB, against a 100 MB static-upload limit on Hobby. If a second
project pushes that close to the ceiling, the gameplay capture is the obvious thing to
move off-site — set `youtubeId` instead of `videoKey` in `src/data/games.ts` and
`VideoEmbed` switches to a YouTube facade with no other changes.

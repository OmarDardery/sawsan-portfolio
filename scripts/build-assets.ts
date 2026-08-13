/**
 * Generates web-ready derivatives of the artwork in `public/game-dev-first-project`
 * and writes `src/data/manifest.generated.ts`.
 *
 * The originals are 528 MB — far past Vercel's 100 MB static upload limit — so they
 * stay local (gitignored) and only `public/media` is committed and deployed.
 *
 * Images go through ImageMagick (no `sharp` dependency). Video goes through ffmpeg,
 * which is not optional: every short animation cycle and most of the cutscenes were
 * exported as MPEG-4 Part 2 (`mp4v`), which no browser can decode — a <video> pointed
 * at one renders an empty box. They must be re-encoded to H.264.
 *
 *   bun run assets            # generate anything missing
 *   bun run assets --force    # regenerate everything
 */

import { $ } from "bun";
import { mkdir, readdir, stat } from "node:fs/promises";
import { basename, dirname, extname, join } from "node:path";

import { CLIPS, IMAGES, VIDEOS } from "../src/data/manifest.generated";

const ROOT = join(import.meta.dir, "..");
const SRC = join(ROOT, "public/game-dev-first-project");
/**
 * Shanabawi arrived as its own archive rather than as folders inside the first
 * project's, so it gets its own root. Its directory names carry the game name,
 * which is what keeps the two projects' manifest keys from colliding — both
 * archives have a `ui` folder.
 */
const SRC_SHANABAWI = join(ROOT, "public/game-dev-second-project");
const OUT = join(ROOT, "public/media");
const MANIFEST = join(ROOT, "src/data/manifest.generated.ts");

const FORCE = process.argv.includes("--force");

/** Widths for gallery/content artwork. */
const CONTENT_WIDTHS = [1600, 800, 400];
/** Parallax layers are full-bleed backgrounds, so they need to go wider. */
const BACKDROP_WIDTHS = [2560, 1440, 720];
/** Circular avatars in the game-logo row. */
const AVATAR_WIDTHS = [320, 160];

const BLUR_WIDTH = 24;

type Ladder = "content" | "backdrop" | "avatar";

const WIDTHS: Record<Ladder, number[]> = {
  content: CONTENT_WIDTHS,
  backdrop: BACKDROP_WIDTHS,
  avatar: AVATAR_WIDTHS,
};

export type ManifestEntry = {
  /** Path segment under /media, without extension or width suffix. */
  base: string;
  width: number;
  height: number;
  widths: number[];
  blur: string;
  /**
   * The derivatives kept their alpha channel. Consumers use this to know the
   * piece is meant to composite over something rather than fill a box.
   */
  hasAlpha: boolean;
};

// ---------------------------------------------------------------------------
// slug helpers
// ---------------------------------------------------------------------------

/**
 * The source filenames are inconsistent — spaces, mixed case, stray hyphens
 * (`level 2assets.jpg`, `Layer 2.png`, `shot 3 -intro.jpg`). Everything that
 * reaches a URL goes through here so no encoded spaces ever ship.
 */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function slugForSource(relative: string): string {
  const dir = dirname(relative);
  const name = basename(relative, extname(relative));
  const prefix = dir === "." ? "" : `${slugify(dir)}/`;
  return `${prefix}${slugify(name)}`;
}

// ---------------------------------------------------------------------------
// image probing / encoding
// ---------------------------------------------------------------------------

async function probe(file: string): Promise<{ width: number; height: number }> {
  const out = await $`magick identify -format "%w %h" ${`${file}[0]`}`.text();
  const [w, h] = out.trim().split(/\s+/).map(Number);
  if (!w || !h) throw new Error(`could not read dimensions of ${file}`);
  return { width: w, height: h };
}

async function exists(file: string): Promise<boolean> {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

/**
 * Does the source have pixels that are actually see-through?
 *
 * This is asked per file rather than assumed per directory because the two
 * groups don't line up: the `3-ui/Screenshot (*).png` captures all declare an
 * alpha channel but are fully opaque, while the pieces that genuinely need it
 * are scattered across three directories.
 */
async function isTransparent(file: string): Promise<boolean> {
  const out = await $`magick identify -format "%[opaque]" ${`${file}[0]`}`.text();
  return out.trim().toLowerCase() === "false";
}

/**
 * Flattening onto black compresses better and is right for anything full-bleed,
 * but it is catastrophic for art that has to sit *on top of* something else: a
 * transparent foreground plane becomes an opaque black rectangle that hides
 * every layer behind it. That is exactly what broke the parallax hero — three
 * planes stacked, only the front one visible — so the alpha is now kept
 * wherever the source actually uses it.
 */
function alphaArgs(transparent: boolean): string[] {
  return transparent ? [] : ["-background", "#000000", "-flatten"];
}

/** Emits `<base>@<width>.avif` and `.webp` for every width that isn't an upscale. */
async function encode(
  source: string,
  base: string,
  ladder: Ladder,
  intrinsicWidth: number,
  transparent: boolean,
): Promise<number[]> {
  const target = join(OUT, base);
  await mkdir(dirname(target), { recursive: true });

  const widths = WIDTHS[ladder].filter(w => w <= intrinsicWidth);
  /*
   * A source smaller than the ladder's top rung keeps its own width as the top
   * rung. Otherwise it is downsampled to whatever rung sits below it and the
   * difference is gone for good — the 898px Shanabawi hero crop would have
   * shipped at 720 and been stretched back out over a 1440px viewport. There is
   * no upscaling here either way; this only stops detail being thrown away.
   */
  const top = WIDTHS[ladder][0]!;
  if (intrinsicWidth < top) widths.unshift(intrinsicWidth);
  // Never emit nothing: a source narrower than the smallest rung still needs one file.
  if (widths.length === 0) widths.push(intrinsicWidth);

  const alpha = alphaArgs(transparent);

  for (const width of widths) {
    for (const [ext, quality] of [
      ["webp", 78],
      ["avif", 55],
    ] as const) {
      const file = `${target}@${width}.${ext}`;
      if (!FORCE && (await exists(file))) continue;
      await $`magick ${`${source}[0]`} ${alpha} -filter Lanczos -resize ${`${width}x`} -strip -quality ${quality} ${file}`.quiet();
    }
  }

  return widths.sort((a, b) => b - a);
}

/** A 24px WebP, inlined as a data URI so the blur-up costs zero requests. */
async function blurDataUri(source: string, transparent: boolean): Promise<string> {
  const tmp = join(OUT, `.blur-${crypto.randomUUID()}.webp`);
  const alpha = alphaArgs(transparent);
  await $`magick ${`${source}[0]`} ${alpha} -resize ${`${BLUR_WIDTH}x`} -strip -quality 40 ${tmp}`.quiet();
  const bytes = await Bun.file(tmp).arrayBuffer();
  await $`rm -f ${tmp}`.quiet();
  return `data:image/webp;base64,${Buffer.from(bytes).toString("base64")}`;
}

// ---------------------------------------------------------------------------
// source selection
// ---------------------------------------------------------------------------

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png"]);

/**
 * Everything under these directories is processed with the given ladder.
 * `root` defaults to the first project's archive.
 */
const IMAGE_DIRS: Array<{ dir: string; ladder: Ladder; root?: string }> = [
  { dir: "1-base", ladder: "content" },
  { dir: "2-final-concept", ladder: "content" },
  { dir: "3-ui", ladder: "content" },
  { dir: "top-background-for-the-parallax-effect", ladder: "backdrop" },
  /*
   * A band cut out of `shanabawi-screens/23 level 3 gameplay.jpg`, which is the
   * only landscape framing this game has — it shipped as a portrait phone game
   * with no key art. The crop is 898px wide, so the backdrop ladder emits a
   * single derivative at that width rather than inventing detail by upscaling.
   */
  { dir: "shanabawi-hero", ladder: "backdrop", root: SRC_SHANABAWI },
  { dir: "shanabawi-screens", ladder: "content", root: SRC_SHANABAWI },
  { dir: "shanabawi-sprites", ladder: "content", root: SRC_SHANABAWI },
  { dir: "shanabawi-ui", ladder: "content", root: SRC_SHANABAWI },
];

/**
 * Sources that need a *second*, differently-sized derivative set on top of the
 * one the directory scan already produces. These carry an explicit manifest key
 * so they don't collide with — and silently replace — the scanned entry.
 */
const EXTRA: Array<{
  key: string;
  source: string;
  base: string;
  ladder: Ladder;
  root?: string;
}> = [
  {
    key: "avatar:tota",
    source: "1-base/tota render pose.png",
    base: "avatar/tota",
    ladder: "avatar",
  },
  {
    // The app icon doubles as Shanabawi's badge in the game-logo row.
    key: "avatar:shanabawi",
    source: "shanabawi-ui/game logo.png",
    base: "avatar/shanabawi",
    ladder: "avatar",
    root: SRC_SHANABAWI,
  },
];

/**
 * The archive is local-only by design (see .gitignore), so a machine can easily
 * hold part of it — a new folder dropped in on its own, say. A directory that
 * isn't here is skipped and its existing manifest entries are carried over
 * verbatim rather than deleted, which is what lets a partial archive add work
 * without wiping the 60-odd pieces it doesn't have. Nothing is silent: main()
 * prints every directory it carried.
 */
async function listImages(dir: string, root = SRC): Promise<string[]> {
  const abs = join(root, dir);
  if (!(await exists(abs))) return [];
  const entries = await readdir(abs, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const rel = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listImages(rel, root)));
    } else if (IMAGE_EXT.has(extname(entry.name).toLowerCase())) {
      files.push(rel);
    }
  }
  return files;
}

// ---------------------------------------------------------------------------
// video: transcoded to H.264
// ---------------------------------------------------------------------------

/**
 * ffmpeg is packaged but often absent from PATH on this machine, so fall back to
 * looking it up in the nix store rather than hard-coding a hash that changes on
 * every rebuild.
 */
let ffmpegPath: string | null = null;

async function ffmpeg(): Promise<string> {
  if (ffmpegPath) return ffmpegPath;

  const onPath = Bun.which("ffmpeg");
  if (onPath) return (ffmpegPath = onPath);

  try {
    for (const entry of await readdir("/nix/store")) {
      if (!entry.includes("ffmpeg") || !entry.endsWith("-bin")) continue;
      const candidate = `/nix/store/${entry}/bin/ffmpeg`;
      if (await exists(candidate)) return (ffmpegPath = candidate);
    }
  } catch {
    // /nix/store isn't there; fall through to the error below.
  }

  throw new Error(
    "ffmpeg not found. It is required: the source clips are MPEG-4 Part 2, which " +
      "browsers cannot decode, so they must be re-encoded to H.264.",
  );
}

type VideoProfile = "loop" | "scene" | "portrait";

/**
 * `loop`  — short cycles that autoplay silently in a grid. Audio is dropped.
 *           480p, not 720p: the tiles render around 270-400px wide, so 720p was
 *           2.25x oversampled, and thirteen simultaneous 720p decodes exceeds
 *           the concurrent-decoder cap in Firefox-based browsers — past the
 *           limit the extra elements simply never start.
 * `scene` — cutscenes and the gameplay capture, played on demand with sound.
 * `portrait` — Shanabawi is a phone game and its capture is 1080x1920. Every
 *           profile sizes by height, so `scene` would have given it 405px of
 *           width; 1280 here is the same 720px across as a landscape `scene`,
 *           just stood on its end. The higher crf keeps that from costing much.
 */
const PROFILES: Record<VideoProfile, { height: number; crf: number; audio: boolean }> = {
  loop: { height: 480, crf: 26, audio: false },
  scene: { height: 720, crf: 27, audio: true },
  portrait: { height: 1280, crf: 29, audio: true },
};

type VideoJob = {
  /** Path under `root`. */
  source: string;
  /** Output path under public/media, without extension. */
  base: string;
  profile: VideoProfile;
  /** Archive this source lives in. Defaults to the first project's. */
  root?: string;
};

/** Directories whose every .mp4 becomes a looping tile. */
const LOOP_DIRS = [
  "4-animations/main character movements",
  "4-animations/side characters movements",
];

/**
 * Cutscenes and the gameplay capture. Named explicitly so the caption in the UI
 * and the file it points at can't drift apart.
 */
const SCENE_JOBS: VideoJob[] = [
  { source: "gameplay-video.mp4", base: "video/gameplay", profile: "scene" },
  { source: "4-animations/shot 1 and 2.mp4", base: "video/shot-1-2", profile: "scene" },
  { source: "4-animations/part of the intro.mp4", base: "video/intro-pt1", profile: "scene" },
  { source: "4-animations/shot3-intropt2.mp4", base: "video/intro-pt2", profile: "scene" },
  { source: "4-animations/shot 3.mp4", base: "video/shot-3", profile: "scene" },
  { source: "4-animations/nour take 1.mp4", base: "video/castle", profile: "scene" },
  { source: "4-animations/shot 6.mp4", base: "video/shot-6", profile: "scene" },
  { source: "4-animations/level0.5intro.mp4", base: "video/level-0-5-intro", profile: "scene" },
  { source: "4-animations/carrot-AL1.mp4", base: "video/carrot-al1", profile: "scene" },
  { source: "4-animations/carrot-AL2.mp4", base: "video/carrot-al2", profile: "scene" },
  { source: "4-animations/outrofinal.mp4", base: "video/outro", profile: "scene" },
  {
    source: "shanabawi.mp4",
    base: "video/shanabawi",
    profile: "portrait",
    root: SRC_SHANABAWI,
  },
];

export type VideoAsset = {
  base: string;
  bytes: number;
  duration: number;
  width: number;
  height: number;
  /**
   * Path under /media to a still frame. Without this a <video> renders nothing
   * until it decodes — so an unplayed tile is an empty box, which is exactly
   * what a capped-out decoder budget looks like.
   */
  poster: string;
};

async function probeVideo(file: string) {
  const bin = (await ffmpeg()).replace(/ffmpeg$/, "ffprobe");
  const out =
    await $`${bin} -v error -select_streams v:0 -show_entries stream=width,height -show_entries format=duration -of csv=p=0 ${file}`.text();
  const parts = out.trim().split(/[\n,]/).map(Number).filter(n => !Number.isNaN(n));
  const [width = 0, height = 0, duration = 0] = parts;
  return { width, height, duration };
}

async function transcode(jobs: VideoJob[]): Promise<Map<string, VideoAsset>> {
  const bin = await ffmpeg();
  const results = new Map<string, VideoAsset>();

  let done = 0;
  for (const job of jobs) {
    const source = join(job.root ?? SRC, job.source);
    const dest = join(OUT, `${job.base}.mp4`);
    await mkdir(dirname(dest), { recursive: true });

    const { height, crf, audio } = PROFILES[job.profile];

    if (FORCE || !(await exists(dest))) {
      const audioArgs = audio ? ["-c:a", "aac", "-b:a", "128k"] : ["-an"];

      /*
       * -2 keeps the width even, which H.264 4:2:0 requires.
       *
       * The sources are full-range (yuvj420p). Passing -pix_fmt yuv420p alone
       * preserves the full-range flag, and decoders that ignore it render the
       * art with crushed blacks and blown highlights. Converting the range
       * explicitly in the filter chain and tagging bt709 gives the standard web
       * profile, which every browser renders identically.
       */
      const vf = `scale=-2:${height}:in_range=full:out_range=limited,format=yuv420p`;

      await $`${bin} -v error -y -i ${source} -vf ${vf} -c:v libx264 -preset slow -crf ${crf} -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 ${audioArgs} -movflags +faststart ${dest}`.quiet();
    }

    const meta = await probeVideo(dest);

    // Grab the frame ~35% in — the first frame is often a fade-in or blank.
    const posterPath = join(OUT, `${job.base}.poster.webp`);
    if (FORCE || !(await exists(posterPath))) {
      const at = Math.max(0, meta.duration * 0.35);
      // Never upscale: `height * 1.8` assumes a landscape frame, and on the
      // portrait capture that would have asked for a 2304px-wide poster.
      const posterWidth = Math.min(Math.round(height * 1.8), meta.width);
      await $`${bin} -v error -y -ss ${at.toFixed(3)} -i ${dest} -frames:v 1 -vf ${`scale=${posterWidth}:-2`} -quality 80 ${posterPath}`.quiet();
    }

    results.set(job.base, {
      base: job.base,
      bytes: (await stat(dest)).size,
      duration: Math.round(meta.duration * 100) / 100,
      width: meta.width,
      height: meta.height,
      poster: `${job.base}.poster.webp`,
    });

    done += 1;
    console.log(`  ${done}/${jobs.length}  ${job.base}`);
  }

  return results;
}

async function videoJobs(): Promise<VideoJob[]> {
  const jobs: VideoJob[] = [];

  for (const dir of LOOP_DIRS) {
    if (!(await exists(join(SRC, dir)))) continue;
    for (const name of await readdir(join(SRC, dir))) {
      if (extname(name).toLowerCase() !== ".mp4") continue;
      jobs.push({
        source: join(dir, name),
        base: `clips/${slugify(basename(name, ".mp4"))}`,
        profile: "loop",
      });
    }
  }

  for (const job of SCENE_JOBS) {
    if (await exists(join(job.root ?? SRC, job.source))) jobs.push(job);
  }

  const duplicates = jobs.map(j => j.base).filter((b, i, all) => all.indexOf(b) !== i);
  if (duplicates.length > 0) {
    throw new Error(`duplicate video output paths: ${duplicates.join(", ")}`);
  }

  return jobs;
}

// ---------------------------------------------------------------------------
// carry-over: entries whose source isn't on this machine
// ---------------------------------------------------------------------------

/**
 * Keeps the manifest a description of `public/media` rather than of whatever
 * slice of the archive happens to be plugged in. An entry is carried only when
 * its derivatives are still on disk — so a piece that was genuinely deleted
 * still disappears, and the manifest can never name a file that isn't there.
 */
function carryOver(manifest: Map<string, ManifestEntry>) {
  const carried: string[] = [];

  for (const [key, entry] of Object.entries(IMAGES)) {
    if (manifest.has(key)) continue;
    const width = entry.widths[0];
    if (width === undefined) continue;
    if (!Bun.file(join(OUT, `${entry.base}@${width}.webp`)).size) continue;

    manifest.set(key, { ...entry, widths: [...entry.widths] });
    carried.push(key);
  }

  if (carried.length > 0) {
    console.log(`Carried ${carried.length} images whose sources aren't on this machine.`);
  }
}

async function carryOverVideos(videos: Map<string, VideoAsset>) {
  let carried = 0;

  for (const entry of [...Object.values(CLIPS), ...Object.values(VIDEOS)]) {
    if (videos.has(entry.base)) continue;
    if (!(await exists(join(OUT, `${entry.base}.mp4`)))) continue;

    videos.set(entry.base, { ...entry });
    carried += 1;
  }

  if (carried > 0) {
    console.log(`Carried ${carried} videos whose sources aren't on this machine.`);
  }
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------

async function main() {
  await mkdir(OUT, { recursive: true });

  const manifest = new Map<string, ManifestEntry>();

  const jobs: Array<{ key: string; source: string; base: string; ladder: Ladder }> = [];

  for (const { dir, ladder, root = SRC } of IMAGE_DIRS) {
    for (const relative of await listImages(dir, root)) {
      // Keyed by source path, so an image used by two categories is generated once.
      jobs.push({ key: relative, source: join(root, relative), base: slugForSource(relative), ladder });
    }
  }
  for (const extra of EXTRA) {
    const source = join(extra.root ?? SRC, extra.source);
    if (!(await exists(source))) continue;
    jobs.push({ key: extra.key, source, base: extra.base, ladder: extra.ladder });
  }

  const duplicates = jobs.map(j => j.key).filter((k, i, all) => all.indexOf(k) !== i);
  if (duplicates.length > 0) {
    throw new Error(`duplicate manifest keys would silently overwrite: ${duplicates.join(", ")}`);
  }

  console.log(`Processing ${jobs.length} images...`);

  let done = 0;
  for (const { key, source, base, ladder } of jobs) {
    const { width, height } = await probe(source);
    const hasAlpha = await isTransparent(source);
    const widths = await encode(source, base, ladder, width, hasAlpha);
    const blur = await blurDataUri(source, hasAlpha);

    manifest.set(key, { base, width, height, widths, blur, hasAlpha });

    done += 1;
    if (done % 10 === 0 || done === jobs.length) {
      console.log(`  ${done}/${jobs.length}`);
    }
  }

  carryOver(manifest);

  const jobsForVideo = await videoJobs();
  console.log(`Transcoding ${jobsForVideo.length} videos to H.264...`);
  const videos = await transcode(jobsForVideo);
  await carryOverVideos(videos);

  const clips = [...videos.values()].filter(v => v.base.startsWith("clips/"));
  const scenes = [...videos.values()].filter(v => v.base.startsWith("video/"));

  await writeManifest(manifest, clips, scenes);

  const size = (await $`du -sh ${OUT}`.text()).trim().split(/\s+/)[0];
  console.log(
    `\nDone. public/media is ${size} across ${manifest.size} images, ` +
      `${clips.length} loops and ${scenes.length} videos.`,
  );
}

async function writeManifest(
  manifest: Map<string, ManifestEntry>,
  clips: VideoAsset[],
  videos: VideoAsset[],
) {
  const entries = [...manifest.entries()].sort(([a], [b]) => a.localeCompare(b));

  const body = entries
    .map(([source, entry]) => {
      const widths = entry.widths.join(", ");
      return [
        `  ${JSON.stringify(source)}: {`,
        `    base: ${JSON.stringify(entry.base)},`,
        `    width: ${entry.width},`,
        `    height: ${entry.height},`,
        `    widths: [${widths}],`,
        `    blur: ${JSON.stringify(entry.blur)},`,
        `    hasAlpha: ${entry.hasAlpha},`,
        `  },`,
      ].join("\n");
    })
    .join("\n");

  const videoBody = (list: VideoAsset[]) =>
    [...list]
      .sort((a, b) => a.base.localeCompare(b.base))
      .map(v =>
        [
          `  ${JSON.stringify(v.base)}: {`,
          `    base: ${JSON.stringify(v.base)},`,
          `    bytes: ${v.bytes},`,
          `    duration: ${v.duration},`,
          `    width: ${v.width},`,
          `    height: ${v.height},`,
          `    poster: ${JSON.stringify(v.poster)},`,
          `  },`,
        ].join("\n"),
      )
      .join("\n");

  const clipBody = videoBody(clips);
  const sceneBody = videoBody(videos);

  const source = `// GENERATED by scripts/build-assets.ts — do not edit by hand.
// Regenerate with \`bun run assets\`.

export type ImageAsset = {
  /** Path under /media, without width suffix or extension. */
  base: string;
  /** Intrinsic dimensions of the original, used to reserve space and avoid CLS. */
  width: number;
  height: number;
  /** Generated widths, descending. */
  widths: number[];
  /** 24px WebP data URI for the blur-up placeholder. */
  blur: string;
  /**
   * The derivatives kept their alpha channel, because the source really uses
   * it. These pieces composite over whatever is behind them — the parallax
   * planes, the title lettering, the cut-out character render — so they must
   * not be given an opaque backdrop.
   */
  hasAlpha: boolean;
};

/** H.264 / yuv420p / faststart, re-encoded from the MPEG-4 Part 2 originals. */
export type VideoAsset = {
  /** Path under /media, without the .mp4 extension. */
  base: string;
  bytes: number;
  /** Seconds. */
  duration: number;
  width: number;
  height: number;
  /**
   * Path under /media to a still frame. Required: an unplayed <video> with no
   * poster paints nothing, so a tile the browser hasn't decoded yet would
   * otherwise render as an empty box.
   */
  poster: string;
};

export const IMAGES = {
${body}
} as const satisfies Record<string, ImageAsset>;

/** Short cycles that autoplay muted in a grid. No audio track. */
export const CLIPS = {
${clipBody}
} as const satisfies Record<string, VideoAsset>;

/** Cutscenes and the gameplay capture, played on demand with sound. */
export const VIDEOS = {
${sceneBody}
} as const satisfies Record<string, VideoAsset>;

export type ImageKey = keyof typeof IMAGES;
export type ClipKey = keyof typeof CLIPS;
export type VideoKey = keyof typeof VIDEOS;
`;

  await mkdir(dirname(MANIFEST), { recursive: true });
  await Bun.write(MANIFEST, source);
  console.log(`Wrote ${MANIFEST}`);
}

await main();

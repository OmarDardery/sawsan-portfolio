import { clip, type ClipKey } from "../data/media";
import { useReducedMotion } from "../hooks/useReducedMotion";
import "./LoopingClip.css";

type Props = {
  clipKey: ClipKey;
  caption: string;
};

/**
 * A muted animation cycle that loops.
 *
 * Deliberately plain: native `autoplay muted loop`, no JavaScript scheduling.
 * An earlier version gated playback on an IntersectionObserver and rationed
 * concurrent decoders, which raced with its own cleanup and left most tiles
 * paused. Browsers already throttle offscreen video, and all thirteen clips
 * together are 406 KB at 480p — less than a single gallery image — so there is
 * nothing to ration.
 *
 * The poster still matters: an unplayed <video> paints nothing at all, so if a
 * browser declines to autoplay, the tile shows a still frame rather than a
 * blank box.
 */
export function LoopingClip({ clipKey, caption }: Props) {
  const reduced = useReducedMotion();
  const { src, poster, width, height } = clip(clipKey);

  return (
    <figure className="clip">
      <video
        className="clip__video"
        src={src}
        poster={poster}
        /*
         * Belt and braces. Autoplay is only permitted for muted video, and a
         * `muted` attribute that doesn't make it onto the DOM property is
         * enough for the browser to refuse silently. Setting it directly, then
         * nudging play(), costs nothing and removes the failure mode.
         */
        ref={node => {
          if (!node || reduced) return;
          node.muted = true;
          void node.play().catch(() => {});
        }}
        /*
         * The intrinsic size drives the box: with `height: auto` in CSS the
         * browser derives the height from these, so the tile is always exactly
         * the video's shape and reserves the right space before it loads.
         */
        width={width}
        height={height}
        muted
        loop
        playsInline
        autoPlay={!reduced}
        preload="metadata"
        controls={reduced}
        aria-label={caption}
      />
      <figcaption className="clip__caption">{caption}</figcaption>
    </figure>
  );
}

import { useRef, useState } from "react";

import { formatDuration, video, type ImageKey, type VideoKey } from "../data/media";
import { ProgressiveImage } from "./ProgressiveImage";
import "./VideoEmbed.css";

type Props = {
  /** A transcoded local file. Preferred — no third party, no cookies. */
  videoKey?: VideoKey;
  /** Fallback for anything hosted off-site. Only used when videoKey is absent. */
  youtubeId?: string | null;
  poster: ImageKey;
  label: string;
  sizes?: string;
};

/**
 * Click-to-play video with an artwork poster.
 *
 * Nothing is fetched until the poster is clicked: the local `<video>` is
 * `preload="none"`, and the YouTube fallback only injects its iframe on click,
 * so no third-party script loads for visitors who never press play.
 */
export function VideoEmbed({
  videoKey,
  youtubeId,
  poster,
  label,
  sizes = "(max-width: 60rem) 92vw, 46vw",
}: Props) {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const local = videoKey ? video(videoKey) : null;
  const available = Boolean(local || youtubeId);

  function start() {
    if (!available) return;
    setPlaying(true);
    // The element mounts in the same commit, so play after paint.
    requestAnimationFrame(() => void videoRef.current?.play().catch(() => {}));
  }

  if (playing && local) {
    return (
      <div className="video">
        <video
          ref={videoRef}
          className="video__frame"
          src={local.src}
          /* Avoids a black flash between the artwork poster and the first frame. */
          poster={local.poster}
          controls
          playsInline
          preload="auto"
          aria-label={label}
        />
      </div>
    );
  }

  if (playing && youtubeId) {
    return (
      <div className="video">
        <iframe
          className="video__frame"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={label}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="video">
      <button
        type="button"
        className={`video__poster${available ? "" : " is-pending"}`}
        onClick={start}
        aria-label={available ? `Play ${label}` : `${label} — not yet available`}
        disabled={!available}
      >
        <ProgressiveImage imageKey={poster} alt="" sizes={sizes} cover className="video__img" />

        <span className="video__overlay">
          {available ? (
            <span className="video__play" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </span>
          ) : (
            <span className="video__badge">Coming soon</span>
          )}

          <span className="video__label">
            {label}
            {local && <span className="video__duration">{formatDuration(local.duration)}</span>}
          </span>
        </span>
      </button>
    </div>
  );
}

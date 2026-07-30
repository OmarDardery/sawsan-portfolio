import { useState } from "react";

import { picture, type ImageKey } from "../data/media";
import "./ProgressiveImage.css";

type Props = {
  imageKey: ImageKey;
  alt: string;
  /** `sizes` attribute — tell the browser the rendered width so it picks well. */
  sizes?: string;
  /** Above-the-fold images should not be lazy, and want a fetch priority. */
  priority?: boolean;
  className?: string;
  /** Crop to the container instead of preserving the intrinsic ratio. */
  cover?: boolean;
};

/**
 * AVIF/WebP <picture> with a blur-up placeholder.
 *
 * The intrinsic width/height come from the generated manifest, so the box is
 * reserved before the bytes land and the page doesn't shift as images arrive.
 * That's also what keeps `useHashScroll` landing on the right place.
 */
export function ProgressiveImage({
  imageKey,
  alt,
  sizes = "100vw",
  priority = false,
  className,
  cover = false,
}: Props) {
  const img = picture(imageKey);
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`p-img${cover ? " p-img--cover" : ""}${loaded ? " is-loaded" : ""}${
        className ? ` ${className}` : ""
      }`}
      style={{
        // Reserves the box. `cover` containers size themselves instead.
        aspectRatio: cover ? undefined : `${img.width} / ${img.height}`,
        /*
         * A cut-out piece — lettering, a character render, a parallax plane —
         * has no rectangle to blur up from. Filling its box with a scaled-up
         * placeholder would put a coloured slab behind artwork that is supposed
         * to be see-through, so those load straight in.
         */
        backgroundImage: img.hasAlpha ? undefined : `url("${img.blur}")`,
      }}
    >
      <picture>
        <source type="image/avif" srcSet={img.avif} sizes={sizes} />
        <source type="image/webp" srcSet={img.webp} sizes={sizes} />
        <img
          src={img.src}
          alt={alt}
          width={img.width}
          height={img.height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          fetchPriority={priority ? "high" : "auto"}
          onLoad={() => setLoaded(true)}
          /* A cached image can finish before React attaches onLoad. */
          ref={node => {
            if (node?.complete) setLoaded(true);
          }}
        />
      </picture>
    </div>
  );
}

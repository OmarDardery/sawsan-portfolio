import type { ReactNode } from "react";

import { picture } from "../data/media";
import type { ParallaxLayer } from "../data/games";
import { useParallax } from "../hooks/useParallax";
import "./ParallaxHero.css";

type Props = {
  layers: ParallaxLayer[];
  children?: ReactNode;
  /** The first hero on a page should load eagerly. */
  priority?: boolean;
  /**
   * `banner` is a shallower frame for a game with no painted backdrop of its
   * own, where the plane is a crop of in-game art rather than key art: it keeps
   * the upscaling down, and a phone game reads better as a band than as a
   * full-bleed scene.
   */
  variant?: "banner";
};

/**
 * Full-bleed layered background that separates as the page scrolls and drifts
 * with the cursor ("theParallax effect Background ... works with the mouse
 * scroll" — p03/p04), built like the Crowsworn hero: each plane sits on its own
 * depth and the scene keeps reacting once the page has stopped moving.
 *
 * Scroll and pointer arrive as `--p`, `--mx` and `--my` custom properties set
 * by useParallax; each layer's travel is those multiplied by its own `--depth`
 * and `--drift`, so the whole effect is one composited transform per layer and
 * zero React renders.
 */
/**
 * How far outside the frame a plane has to sit so it never exposes an edge at
 * the far end of its own travel: `depth / 2` up or down, plus `drift / 2` from
 * the cursor vertically and a whole `drift` horizontally.
 *
 * Per plane, not one number for the stack, because overscan is zoom — every
 * pixel of it is a pixel of the painting pushed off screen, which is the thing
 * Sawsan asked to get back. A still plane gets none and is seen at its true
 * framing; only the planes that swing pay for swinging.
 */
function overscan({ depth, drift }: ParallaxLayer): number {
  const vertical = Math.abs(depth) / 2 + Math.abs(drift) / 2;
  const travel = Math.max(vertical, Math.abs(drift));
  // Two pixels of slack against subpixel rounding, but none at all for a plane
  // that never moves — that one is meant to sit exactly in the frame.
  return travel === 0 ? 0 : Math.ceil(travel) + 2;
}

export function ParallaxHero({ layers, children, priority = false, variant }: Props) {
  const ref = useParallax<HTMLDivElement>();

  return (
    <div className={`parallax${variant ? ` parallax--${variant}` : ""}`} ref={ref}>
      <div className="parallax__layers" aria-hidden="true">
        {layers.map((layer, i) => {
          const img = picture(layer.key);
          return (
            <div
              key={layer.key}
              className="parallax__layer"
              /*
               * Travel, plus the overscan that covers it. No deliberate scaling
               * beyond that: the planes separate by moving, not by zooming at
               * different rates, which would slide their ground lines apart.
               */
              style={
                {
                  "--depth": `${layer.depth}px`,
                  "--drift": `${layer.drift}px`,
                  "--over": `${overscan(layer)}px`,
                } as React.CSSProperties
              }
            >
              <img
                src={img.src}
                srcSet={img.webp}
                sizes="100vw"
                alt=""
                width={img.width}
                height={img.height}
                /*
                 * All of a priority hero's planes load eagerly, not just the
                 * back one. The scene is one painting cut into three, so a
                 * lazily-loaded plane means the hero renders as a bare
                 * backdrop with the characters missing until it arrives —
                 * which is exactly what headless captures kept catching.
                 */
                loading={priority ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={priority ? "high" : "auto"}
              />
            </div>
          );
        })}
        <div className="parallax__vignette" />
        <div className="parallax__fade" />
      </div>

      {children && <div className="parallax__content">{children}</div>}
    </div>
  );
}

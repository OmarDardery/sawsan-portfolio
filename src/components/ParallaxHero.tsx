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
};

/**
 * Full-bleed layered background that separates as the page scrolls
 * ("theParallax effect Background ... works with the mouse scroll" — p03/p04).
 *
 * The scroll position arrives as a single `--p` custom property set by
 * useParallax; each layer's travel is `--p * --depth`, so the whole effect is
 * one composited transform per layer and zero React renders.
 */
export function ParallaxHero({ layers, children, priority = false }: Props) {
  const ref = useParallax<HTMLDivElement>();

  return (
    <div className="parallax" ref={ref}>
      <div className="parallax__layers" aria-hidden="true">
        {layers.map((layer, i) => {
          const img = picture(layer.key);
          return (
            <div
              key={layer.key}
              className="parallax__layer"
              style={{ "--depth": `${layer.depth}px` } as React.CSSProperties}
            >
              <img
                src={img.src}
                srcSet={img.webp}
                sizes="100vw"
                alt=""
                width={img.width}
                height={img.height}
                loading={priority && i === 0 ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={priority && i === 0 ? "high" : "auto"}
              />
            </div>
          );
        })}
        <div className="parallax__fade" />
      </div>

      {children && <div className="parallax__content">{children}</div>}
    </div>
  );
}

import { Link } from "react-router-dom";

import type { Category } from "../data/categories";
import { ProgressiveImage } from "./ProgressiveImage";
import "./CategoryCard.css";

type Props = {
  category: Category;
  /** The first two cards are usually above the fold. */
  priority?: boolean;
};

/**
 * A portrait card from the home grid — art bleeding under a glowing label, as in
 * reference.jpeg.
 */
export function CategoryCard({ category, priority = false }: Props) {
  return (
    <Link to={`/${category.slug}`} className="cat-card">
      <ProgressiveImage
        imageKey={category.cardArt}
        alt=""
        sizes="(max-width: 48rem) 45vw, 18vw"
        priority={priority}
        cover
        className="cat-card__art"
      />

      <span className="cat-card__veil" />

      <span className="cat-card__body">
        <span className="cat-card__label">{category.label}</span>
        <span className="cat-card__blurb">{category.blurb}</span>
      </span>
    </Link>
  );
}

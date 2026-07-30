import { picture, type ImageKey } from "../data/media";
import { scrollToId } from "../hooks/useScroll";
import "./SectionNav.css";

export type SectionNavItem = {
  id: string;
  label: string;
  avatar: ImageKey;
};

type Props = {
  items: SectionNavItem[];
  activeId: string | null;
  /** Placeholder circles for games not yet added, matching wireframe p03. */
  placeholders?: number;
};

/**
 * The row of circular game logos from wireframe p03/p04 — "every logo is
 * clickable, scrolls to its section".
 */
export function SectionNav({ items, activeId, placeholders = 0 }: Props) {
  return (
    <nav className="section-nav" aria-label="Games on this page">
      <ul className="section-nav__list">
        {items.map(item => {
          const img = picture(item.avatar);
          const active = item.id === activeId;

          return (
            <li key={item.id}>
              <button
                type="button"
                className={`section-nav__dot${active ? " is-active" : ""}`}
                onClick={() => scrollToId(item.id)}
                aria-current={active ? "true" : undefined}
              >
                <img src={img.src} srcSet={img.webp} sizes="88px" alt="" width={88} height={88} />
                <span className="section-nav__label">{item.label}</span>
              </button>
            </li>
          );
        })}

        {Array.from({ length: placeholders }, (_, i) => (
          <li key={`slot-${i}`} aria-hidden="true">
            <span className="section-nav__dot section-nav__dot--empty" />
          </li>
        ))}
      </ul>
    </nav>
  );
}

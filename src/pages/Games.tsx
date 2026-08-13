import { useState } from "react";

import { GameSection } from "../components/GameSection";
import { PageHeading } from "../components/PageHeading";
import { SectionNav, type SectionNavItem } from "../components/SectionNav";
import { GAMES } from "../data/games";

/**
 * Wireframes p03–p07:
 *
 *   "GAMES" heading  ->  row of circular game logos  ->  the chosen game.
 *
 * The logo row is a picker rather than a table of contents. The wireframe has it
 * scrolling to each project on one long page, which worked while there was one
 * project; with two, reaching the second means scrolling past forty gallery
 * pieces belonging to the first. So one game renders at a time and the row
 * swaps it — "and so on for all the games" still costs nothing but data.
 */
export function Games() {
  const [slug, setSlug] = useState(GAMES[0]!.slug);
  const game = GAMES.find(entry => entry.slug === slug) ?? GAMES[0]!;

  const navItems: SectionNavItem[] = GAMES.map(entry => ({
    id: entry.slug,
    label: entry.title,
    avatar: entry.avatar,
  }));

  function select(id: string) {
    setSlug(id);
    // Switching from deep inside one gallery should land at the top of the next
    // game, not halfway down it.
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  return (
    <>
      <PageHeading
        title="Games"
        eyebrow="Playable projects"
        blurb="Concept art, level design and animation for games in development."
      />

      <SectionNav
        items={navItems}
        activeId={game.slug}
        onSelect={select}
        /* The wireframe draws five slots; the empties mark room to grow. */
        placeholders={Math.max(0, 4 - GAMES.length)}
      />

      {/*
       * Keyed, so switching games remounts rather than re-uses the DOM: the
       * gallery carries per-project state (measured width, lightbox index) that
       * has no meaning once the pieces underneath it have all changed.
       */}
      <GameSection key={game.slug} game={game} />
    </>
  );
}

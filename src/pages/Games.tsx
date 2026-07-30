import { useMemo, useState } from "react";

import { Gallery } from "../components/Gallery";
import { PageHeading } from "../components/PageHeading";
import { ParallaxHero } from "../components/ParallaxHero";
import { Reveal } from "../components/Reveal";
import { SectionNav, type SectionNavItem } from "../components/SectionNav";
import { VideoEmbed } from "../components/VideoEmbed";
import { GAMES } from "../data/games";
import { picture } from "../data/media";
import { useActiveSection } from "../hooks/useScroll";
import "./Games.css";

/**
 * Wireframes p03–p07. One long page:
 *
 *   "GAMES" heading  ->  row of circular game logos  ->  per game:
 *     parallax hero with the title art,
 *     description panel + gameplay video side by side (p05),
 *     mixed-aspect gallery with a lightbox (p06/p07).
 *
 * "and so on for all the games" — everything below maps over GAMES, so a second
 * project is a data addition.
 */
export function Games() {
  const [activeId, setActiveId] = useState<string | null>(GAMES[0]?.slug ?? null);

  const ids = useMemo(() => GAMES.map(game => game.slug), []);
  useActiveSection(ids, setActiveId);

  const navItems: SectionNavItem[] = GAMES.map(game => ({
    id: game.slug,
    label: game.title,
    avatar: game.avatar,
  }));

  return (
    <>
      <PageHeading
        title="Games"
        eyebrow="Playable projects"
        blurb="Concept art, level design and animation for games in development."
      />

      <SectionNav
        items={navItems}
        activeId={activeId}
        /* The wireframe draws five slots; the empties mark room to grow. */
        placeholders={Math.max(0, 4 - GAMES.length)}
      />

      {GAMES.map((game, index) => {
        const titleArt = picture(game.titleArt);

        return (
          <section key={game.slug} id={game.slug} className="game" aria-labelledby={`${game.slug}-title`}>
            <ParallaxHero layers={game.parallax} priority={index === 0}>
              <div className="game__title-block">
                <h2 id={`${game.slug}-title`} className="visually-hidden">
                  {game.title}
                </h2>
                {/* alt="" — the visually-hidden h2 above already names the game. */}
                <img
                  className="game__title-art"
                  src={titleArt.src}
                  srcSet={titleArt.webp}
                  sizes="(max-width: 48rem) 80vw, 34rem"
                  alt=""
                  width={titleArt.width}
                  height={titleArt.height}
                  loading={index === 0 ? "eager" : "lazy"}
                />
                <p className="game__tagline">{game.tagline}</p>
              </div>
            </ParallaxHero>

            {/* p05: description on the left, gameplay video on the right. */}
            <div className="shell game__split">
              <Reveal className="game__about">
                <h3 className="game__sub">About this game</h3>
                {game.description.map((paragraph, i) => (
                  <p key={i} className="game__para">
                    {paragraph}
                  </p>
                ))}

                <dl className="game__meta">
                  {game.meta.map(entry => (
                    <div key={entry.label} className="game__meta-row">
                      <dt>{entry.label}</dt>
                      <dd>{entry.value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>

              <Reveal className="game__video" delay={90}>
                <h3 className="game__sub">Gameplay</h3>
                <VideoEmbed
                  videoKey={game.video.videoKey}
                  youtubeId={game.video.youtubeId}
                  poster={game.video.poster}
                  label={`${game.title} — ${game.video.label}`}
                />
              </Reveal>
            </div>

            {/* p06: "gallery section of this Game". */}
            <div className="shell game__gallery">
              <h3 className="game__sub game__sub--center">Gallery</h3>
              <Gallery items={game.gallery} />
            </div>
          </section>
        );
      })}
    </>
  );
}

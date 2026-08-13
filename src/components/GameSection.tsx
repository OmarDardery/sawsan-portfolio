import type { Game } from "../data/games";
import { picture } from "../data/media";
import { Gallery } from "./Gallery";
import { ParallaxHero } from "./ParallaxHero";
import { Reveal } from "./Reveal";
import { VideoEmbed } from "./VideoEmbed";
import "./GameSection.css";

/**
 * One whole project, wireframes p04–p07:
 *
 *   parallax hero with the title art,
 *   description panel + gameplay video side by side (p05),
 *   mixed-aspect gallery with a lightbox (p06/p07).
 *
 * Its own component because `/games` shows one game at a time rather than all of
 * them stacked — everything here is driven by the `Game` record, so a third
 * project is still a data addition.
 */
export function GameSection({ game }: { game: Game }) {
  const titleArt = picture(game.titleArt);
  /*
   * A painted wordmark names the game by itself, so the heading stays for
   * screen readers only. An app icon names nothing — that game shows its
   * title in type, and the icon shrinks to a badge beside it.
   */
  const badge = game.titleArtKind === "badge";

  return (
    <section id={game.slug} className="game" aria-labelledby={`${game.slug}-title`}>
      {/* The only hero on the page, so it always loads eagerly. */}
      <ParallaxHero layers={game.parallax} priority variant={game.heroVariant}>
        <div className={`game__title-block${badge ? " game__title-block--badge" : ""}`}>
          {/* alt="" — the h2 names the game, visibly or not. */}
          <img
            className={`game__title-art${badge ? " game__title-art--badge" : ""}`}
            src={titleArt.src}
            srcSet={titleArt.webp}
            sizes={badge ? "8.5rem" : "(max-width: 48rem) 80vw, 34rem"}
            alt=""
            width={titleArt.width}
            height={titleArt.height}
            loading="eager"
          />
          <h2 id={`${game.slug}-title`} className={badge ? "game__title" : "visually-hidden"}>
            {game.title}
          </h2>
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

      {/* p06: "gallery section of this Game", grouped as in game.gallery. */}
      <div className="shell game__gallery">
        <h3 className="game__sub game__sub--center">Gallery</h3>

        {game.gallery.map(section => (
          <section key={section.title} className="game__gset">
            <Reveal>
              <h4 className="game__gset-title">{section.title}</h4>
              {section.note && <p className="game__gset-note">{section.note}</p>}
            </Reveal>

            {section.groups.map((group, i) => (
              <div key={group.title ?? i} className="game__ggroup">
                {group.title && <h5 className="game__ggroup-title">{group.title}</h5>}
                <Gallery items={group.items} />
              </div>
            ))}
          </section>
        ))}
      </div>
    </section>
  );
}

import { CategoryCard } from "../components/CategoryCard";
import { ParallaxHero } from "../components/ParallaxHero";
import { Reveal } from "../components/Reveal";
import { CATEGORIES } from "../data/categories";
import { GAMES } from "../data/games";
import { SITE } from "../data/site";
import "./Home.css";

/**
 * Wireframe p01: the shared bar, a full-width moving background, then the five
 * category cards, then the shared footer.
 *
 * The sketch offers "looping video or static background" — the parallax layers
 * are used instead, which gives the motion without shipping a video.
 */
export function Home() {
  const hero = GAMES[0]?.parallax ?? [];

  return (
    <>
      <ParallaxHero layers={hero} priority>
        <div className="home-hero">
          <p className="home-hero__eyebrow">{SITE.role}</p>
          <h1 className="home-hero__name">{SITE.name}</h1>
          <p className="home-hero__tagline">
            Game art, character &amp; environment design, animation and illustration.
          </p>
        </div>
      </ParallaxHero>

      <section className="home-work shell" id="work" aria-labelledby="work-heading">
        <h2 className="visually-hidden" id="work-heading">
          Portfolio
        </h2>

        <ul className="home-work__grid">
          {CATEGORIES.map((category, i) => (
            <Reveal as="li" key={category.slug} delay={i * 70}>
              <CategoryCard category={category} priority={i < 2} />
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  );
}

import { Gallery } from "../components/Gallery";
import { LoopingClip } from "../components/LoopingClip";
import { PageHeading } from "../components/PageHeading";
import { ProgressiveImage } from "../components/ProgressiveImage";
import { Reveal } from "../components/Reveal";
import { VideoEmbed } from "../components/VideoEmbed";
import { categoryBySlug, type CategorySection } from "../data/categories";
import { NotFound } from "./NotFound";
import "./Category.css";

type Props = {
  slug: string;
};

/**
 * The generic category page, driven entirely by the `sections` array in
 * src/data/categories.ts. Handles the four non-bespoke categories; /games has
 * its own component.
 */
export function Category({ slug }: Props) {
  const category = categoryBySlug(slug);

  // Only reachable if the router and the data disagree, but better than a blank.
  if (!category || !category.sections) return <NotFound />;

  return (
    <>
      <PageHeading title={category.heading} eyebrow="Portfolio" blurb={category.blurb} />

      <div className="category">
        {category.sections.map((section, i) => (
          <Section key={`${section.kind}-${i}`} section={section} />
        ))}
      </div>
    </>
  );
}

function Section({ section }: { section: CategorySection }) {
  return (
    <section className="cat-section shell">
      <Reveal>
        <h2 className="cat-section__title">{section.title}</h2>
        {section.note && <p className="cat-section__note">{section.note}</p>}
      </Reveal>

      {section.kind === "gallery" && <Gallery items={section.items} />}

      {section.kind === "clips" && (
        <ul className="cat-clips">
          {section.clips.map(item => (
            <li key={item.key}>
              <LoopingClip clipKey={item.key} caption={item.caption} />
            </li>
          ))}
        </ul>
      )}

      {section.kind === "videos" && (
        <ul className="cat-videos">
          {section.videos.map((video, i) => (
            <li key={`${video.caption}-${i}`}>
              <VideoEmbed
                videoKey={video.videoKey}
                youtubeId={video.youtubeId}
                poster={video.poster}
                label={video.caption}
                sizes="(max-width: 60rem) 92vw, 30vw"
              />
            </li>
          ))}
        </ul>
      )}

      {section.kind === "layers" && (
        <ol className="cat-layers">
          {section.layers.map((layer, i) => (
            <Reveal as="li" key={layer.key} delay={i * 90} className="cat-layers__item">
              <span className="cat-layers__index">{String(i + 1).padStart(2, "0")}</span>
              <ProgressiveImage
                imageKey={layer.key}
                alt={layer.caption}
                sizes="(max-width: 60rem) 92vw, 30vw"
              />
              <span className="cat-layers__caption">{layer.caption}</span>
            </Reveal>
          ))}
        </ol>
      )}
    </section>
  );
}

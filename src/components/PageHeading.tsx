import "./PageHeading.css";

type Props = {
  /** The big word — "GAMES" in wireframe p03. */
  title: string;
  eyebrow?: string;
  blurb?: string;
};

/**
 * The banded page title from wireframe p03: a full-width rule-bounded block with
 * the section name set large and centred.
 */
export function PageHeading({ title, eyebrow, blurb }: Props) {
  return (
    <div className="page-heading">
      <div className="shell page-heading__inner">
        {eyebrow && <p className="page-heading__eyebrow">{eyebrow}</p>}
        <h1 className="page-heading__title">{title}</h1>
        {blurb && <p className="page-heading__blurb">{blurb}</p>}
      </div>
    </div>
  );
}

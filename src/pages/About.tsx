import { Link } from "react-router-dom";

import { Reveal } from "../components/Reveal";
import { BIO, SITE, SOCIALS } from "../data/site";
import "./About.css";

/**
 * Wireframe p08: circular portrait on the left, "Hi" plus bio on the right, and
 * a "My Resume" button anchored to the bottom of the text panel.
 *
 * Neither the portrait nor the résumé exists in public/ yet (see SITE.photo /
 * SITE.resumeUrl), so both degrade to an explicit placeholder.
 */
export function About() {
  return (
    <div className="about shell">
      <Reveal className="about__portrait-wrap">
        <div className="about__portrait">
          {SITE.photo ? (
            <img src={SITE.photo} alt={SITE.name} width={420} height={420} />
          ) : (
            <div className="about__portrait-placeholder">
              <img src={SITE.logo} alt="" width={140} height={122} />
              <span>Portrait coming soon</span>
            </div>
          )}
        </div>
      </Reveal>

      <Reveal className="about__panel" delay={90}>
        <h1 className="about__hi">Hi</h1>
        <p className="about__name">
          I’m {SITE.name} — {SITE.role.toLowerCase()}.
        </p>

        {BIO.map((paragraph, i) => (
          <p key={i} className="about__para">
            {paragraph}
          </p>
        ))}

        <ul className="about__links">
          {SOCIALS.map(social => (
            <li key={social.label}>
              <a
                href={social.href}
                {...(social.href.startsWith("http")
                  ? { target: "_blank", rel: "noreferrer noopener" }
                  : {})}
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="about__actions">
          {SITE.resumeUrl ? (
            <a className="about__resume" href={SITE.resumeUrl} target="_blank" rel="noreferrer">
              My Resume
            </a>
          ) : (
            <span className="about__resume is-pending" aria-disabled="true">
              My Resume — coming soon
            </span>
          )}

          <Link className="about__work-link" to="/games">
            See the work
          </Link>
        </div>
      </Reveal>
    </div>
  );
}

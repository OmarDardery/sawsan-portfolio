import { Link } from "react-router-dom";

import { SITE, SOCIALS } from "../data/site";
import "./Footer.css";

/**
 * Identical on every page (wireframe p02: "This end section is the same in ALL
 * the pages"), and the scroll target for the header's "Contact" link — hence
 * the `contact` id.
 */
export function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="site-footer__inner">
        <hr className="site-footer__rule" />

        <p className="site-footer__lead">
          Open to game art, animation and illustration work.
        </p>

        <a className="site-footer__email" href={`mailto:${SITE.email}`}>
          {SITE.email}
        </a>

        <ul className="site-footer__socials">
          {SOCIALS.map(social => (
            <li key={social.label}>
              <a
                href={social.href}
                className="site-footer__social"
                {...(social.href.startsWith("http")
                  ? { target: "_blank", rel: "noreferrer noopener" }
                  : {})}
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>

        <Link to="/about" className="site-footer__about">
          About
        </Link>

        <p className="site-footer__legal">
          © {new Date().getFullYear()} {SITE.name}. All artwork is my own.
        </p>
      </div>
    </footer>
  );
}

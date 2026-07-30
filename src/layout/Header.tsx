import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { SITE } from "../data/site";
import { useAnchorNavigate } from "../hooks/useScroll";
import "./Header.css";

type Props = {
  onOpenDrawer: () => void;
  drawerOpen: boolean;
};

/**
 * The top bar. Identical on every page (wireframe p02: "This Bar is the same in
 * all pages").
 *
 * Link semantics come straight off the annotations:
 *   logo     -> home page
 *   PORTFOLIO-> home, scrolled to the category grid (from reference.jpeg)
 *   CONTACT  -> "scroll to the end of the page", i.e. the footer — not a route
 *   ABOUT    -> the about page
 *   burger   -> side drawer with the 5 sections + home + about
 */
export function Header({ onOpenDrawer, drawerOpen }: Props) {
  const anchor = useAnchorNavigate();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="site-header__inner">
        <Link to="/" className="site-header__logo" aria-label={`${SITE.name} — home`}>
          <img src={SITE.logo} alt="" width={44} height={38} />
        </Link>

        <nav className="site-header__nav" aria-label="Main">
          <button type="button" className="site-header__link" onClick={() => anchor("/", "work")}>
            Portfolio
          </button>
          <button
            type="button"
            className="site-header__link"
            onClick={() => anchor(pathname, "contact")}
          >
            Contact
          </button>
          <Link to="/about" className="site-header__link">
            About
          </Link>

          <button
            type="button"
            className="site-header__burger"
            onClick={onOpenDrawer}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls="site-drawer"
          >
            <span />
            <span />
            <span />
          </button>
        </nav>
      </div>
    </header>
  );
}

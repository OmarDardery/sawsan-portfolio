import { NavLink, useLocation } from "react-router-dom";

import { CATEGORIES } from "../data/categories";
import { SITE, SOCIALS } from "../data/site";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";
import { useAnchorNavigate } from "../hooks/useScroll";
import "./SideDrawer.css";

type Props = {
  open: boolean;
  onClose: () => void;
};

/**
 * Wireframe p02: the burger "opens a side bar that have the 5 sections + Home
 * Page + about Page".
 *
 * Stays mounted so it can transition out; `inert` + `aria-hidden` keep it out of
 * the tab order and the accessibility tree while closed.
 */
export function SideDrawer({ open, onClose }: Props) {
  const panelRef = useFocusTrap<HTMLDivElement>(open, onClose);
  const anchor = useAnchorNavigate();
  const { pathname } = useLocation();
  useLockBodyScroll(open);

  return (
    <>
      <div
        className={`drawer-scrim${open ? " is-open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        id="site-drawer"
        className={`drawer${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        ref={panelRef}
        tabIndex={-1}
      >
        <div className="drawer__head">
          <img className="drawer__logo" src={SITE.logo} alt="" width={40} height={35} />
          <button type="button" className="drawer__close" onClick={onClose} aria-label="Close menu">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                d="M5 5l14 14M19 5L5 19"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </button>
        </div>

        <nav className="drawer__nav" aria-label="Sections">
          <NavLink to="/" className="drawer__link" onClick={onClose} end>
            <span className="drawer__index">00</span>
            Home
          </NavLink>

          {CATEGORIES.map((category, i) => (
            <NavLink
              key={category.slug}
              to={`/${category.slug}`}
              className="drawer__link"
              onClick={onClose}
            >
              <span className="drawer__index">{String(i + 1).padStart(2, "0")}</span>
              {category.label}
            </NavLink>
          ))}

          <NavLink to="/about" className="drawer__link" onClick={onClose}>
            <span className="drawer__index">06</span>
            About
          </NavLink>

          {/*
           * The header's Contact link is hidden on narrow screens, so the
           * drawer carries it — otherwise the footer becomes unreachable from
           * the nav on mobile. Closing first lets the scroll lock release
           * before the scroll runs.
           */}
          <button
            type="button"
            className="drawer__link"
            onClick={() => {
              onClose();
              requestAnimationFrame(() => anchor(pathname, "contact"));
            }}
          >
            <span className="drawer__index">07</span>
            Contact
          </button>
        </nav>

        <div className="drawer__foot">
          <a className="drawer__email" href={`mailto:${SITE.email}`} onClick={onClose}>
            {SITE.email}
          </a>
          <ul className="drawer__socials">
            {SOCIALS.filter(s => s.href.startsWith("http")).map(social => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noreferrer noopener" onClick={onClose}>
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

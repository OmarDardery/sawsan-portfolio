import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { useHashScroll, useScrollToTop } from "../hooks/useScroll";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { SideDrawer } from "./SideDrawer";
import "../styles/base.css";
import "./RootLayout.css";

/**
 * Wraps every route: the shared bar, the shared footer, the drawer, and the
 * scroll behaviours (see src/hooks/useScroll.ts).
 */
export function RootLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();

  useScrollToTop();
  useHashScroll();

  // A navigation from anywhere (including browser back) should close the drawer.
  useEffect(() => setDrawerOpen(false), [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Header onOpenDrawer={() => setDrawerOpen(true)} drawerOpen={drawerOpen} />
      <SideDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <main id="main" className="site-main">
        <Outlet />
      </main>

      <Footer />
    </>
  );
}

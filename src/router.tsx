import { createBrowserRouter } from "react-router-dom";

import { CONTENT_CATEGORIES } from "./data/categories";
import { RootLayout } from "./layout/RootLayout";
import { About } from "./pages/About";
import { Category } from "./pages/Category";
import { Games } from "./pages/Games";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";

/**
 * The four content categories become explicit routes generated from the data,
 * rather than a single `:slug` param. That way an unknown path like
 * /charcter-design falls through to the 404 instead of rendering an empty page.
 */
export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "games", element: <Games /> },
      ...CONTENT_CATEGORIES.map(category => ({
        path: category.slug,
        element: <Category slug={category.slug} />,
      })),
      { path: "about", element: <About /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

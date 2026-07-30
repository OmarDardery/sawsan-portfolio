import { Link } from "react-router-dom";

import { CATEGORIES } from "../data/categories";
import "./NotFound.css";

export function NotFound() {
  return (
    <div className="notfound shell">
      <p className="notfound__code">404</p>
      <h1 className="notfound__title">Nothing here</h1>
      <p className="notfound__body">
        That page doesn’t exist. Try one of these instead:
      </p>

      <ul className="notfound__links">
        <li>
          <Link to="/">Home</Link>
        </li>
        {CATEGORIES.map(category => (
          <li key={category.slug}>
            <Link to={`/${category.slug}`}>{category.label}</Link>
          </li>
        ))}
        <li>
          <Link to="/about">About</Link>
        </li>
      </ul>
    </div>
  );
}

import type { ReactNode } from "react";

import { useInView } from "../hooks/useInView";
import "./Reveal.css";

type Props = {
  children: ReactNode;
  /** Stagger, in ms, for items revealed as a group. */
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
};

/**
 * Fade-and-rise on first scroll into view. Purely decorative — the CSS resolves
 * to the revealed state under prefers-reduced-motion, so nothing depends on it.
 */
export function Reveal({ children, delay = 0, className, as: Tag = "div" }: Props) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true });

  return (
    <Tag
      ref={ref as never}
      className={`reveal${inView ? " is-in" : ""}${className ? ` ${className}` : ""}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}

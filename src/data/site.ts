/** Site-wide identity and contact details. Sourced from public/info.txt. */

// Bundled rather than served from public/, so Bun hashes it and the HTML
// bundler can resolve it as the favicon.
import logo from "../assets/mylogo.png";

export const SITE = {
  name: "Sawsan Rany",
  role: "Digital Art & Design",
  logo,
  email: "sawsanserag2004@gmail.com",

  /**
   * Wireframe p08 calls for a portrait and a "My Resume" button, but neither
   * asset exists in public/ yet. Both are null so the About page renders a
   * deliberate placeholder rather than a broken image or a dead link.
   *
   * To fill them in: drop the files into public/media/ (which is what ships) and
   * set these to "/media/portrait.jpg" and "/media/resume.pdf".
   */
  photo: null as string | null,
  resumeUrl: null as string | null,
} as const;

/** Bio copy for the About page. */
export const BIO: string[] = [
  "I’m a digital art and design graduate working across game art, animation and illustration.",
  "Most of my time goes into building worlds — characters, environments and the moments in between. My current project is Tota in Rabbitland, a 2D action–adventure platform racer, where I handled concept art, character and environment design, and animation.",
  "I like problems that sit between drawing and systems: how a level reads at a glance, how a walk cycle sells weight, how a parallax background makes a flat scene feel deep.",
];

export type SocialLink = {
  label: string;
  href: string;
};

/**
 * The wireframe footer reads "email insta linkedin youtube", but info.txt lists
 * Behance rather than LinkedIn — so Behance takes that slot. Add a LinkedIn
 * entry here if one turns up.
 */
export const SOCIALS: SocialLink[] = [
  { label: "Email", href: `mailto:${SITE.email}` },
  { label: "Instagram", href: "https://www.instagram.com/sawsanrany/" },
  { label: "Behance", href: "https://www.behance.net/sawsanranyart" },
  { label: "YouTube", href: "https://www.youtube.com/@artistsawsanrany" },
];

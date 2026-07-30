/**
 * The Games page content.
 *
 * The page is one long scroll with a section per game and a clickable logo row
 * that jumps between them ("every logo is clickable, scrolls to its section" —
 * wireframe p04). Adding a second game means appending an entry here; the page,
 * the logo row and the anchors all derive from this array.
 */

import { items, type GalleryItem, type ImageKey, type VideoKey } from "./media";

export type ParallaxLayer = {
  key: ImageKey;
  /** Travel in px over the hero's scroll range. Back layers move least. */
  depth: number;
};

export type Game = {
  slug: string;
  title: string;
  /** Circular thumbnail for the logo row. */
  avatar: ImageKey;
  /** Painted title treatment, shown over the parallax hero. */
  titleArt: ImageKey;
  tagline: string;
  /** Verbatim from public/game-dev-first-project/game description.txt. */
  description: string[];
  meta: Array<{ label: string; value: string }>;
  /** Back-to-front. The hero renders them stacked. */
  parallax: ParallaxLayer[];
  /**
   * The 267 MB capture is re-encoded to a ~25 MB H.264 file by `bun run assets`
   * and served from /media. `youtubeId` stays available as an override if the
   * video ever needs to move off-site.
   */
  video: {
    videoKey?: VideoKey;
    youtubeId?: string | null;
    poster: ImageKey;
    label: string;
  };
  gallery: GalleryItem[];
};

export const GAMES: Game[] = [
  {
    slug: "tota-in-rabbitland",
    title: "Tota in Rabbitland",
    avatar: "avatar:tota",
    titleArt: "top-background-for-the-parallax-effect/typography.png",
    tagline: "A 2D action–adventure platform racing game",
    description: [
      "Tota in Rabbitland is a 2D action–adventure platform racing game that combines fast-paced competition with narrative-driven progression. Instead of using vehicles, competitors race on foot across obstacle-filled tracks inspired by alien planets. The gameplay merges precision-based platforming, time management, and environmental interaction within a story-rich setting.",
      "The game takes place in a surreal intergalactic realm ruled by two sibling giants who have grown bored of their royal responsibilities. To entertain themselves, they abduct creatures from various planets and force them to participate in a deadly race held on their enormous table in their secret room. Each race arena represents a miniature world designed for the amusement of the giants, featuring unique physics, traps, and obstacles.",
      "The player controls a human girl from Earth who has been captured and forced into this bizarre competition. Through high-speed platforming and strategic navigation, the player must win races to survive and try to uncover the dark secret behind the giants’ twisted entertainment.",
      "Core gameplay revolves around running, jumping, sliding, and dashing through intricate 2D racecourses, avoiding hazards while racing against time and rival creatures. Each level introduces a new environment, while story events unfold through animated cutscenes and interactive sequences.",
    ],
    meta: [
      { label: "Genre", value: "Action–adventure platform racer" },
      { label: "Perspective", value: "2D side-scrolling" },
      { label: "Levels", value: "Four arenas, level 0 – level 3" },
      { label: "Role", value: "Concept art, character & environment design, animation" },
    ],
    parallax: [
      { key: "top-background-for-the-parallax-effect/layer 3.png", depth: 40 },
      { key: "top-background-for-the-parallax-effect/Layer 2.png", depth: 110 },
      { key: "top-background-for-the-parallax-effect/layer 1.png", depth: 200 },
    ],
    video: {
      videoKey: "video/gameplay",
      poster: "3-ui/ingame.jpg",
      label: "Gameplay",
    },
    gallery: items(
      ["2-final-concept/splash.png", "Splash screen", "wide"],
      ["2-final-concept/level 0.jpg", "Level 0 — final concept"],
      ["2-final-concept/level 1 pt1.jpg", "Level 1, part 1 — final concept"],
      ["2-final-concept/level1 pt2.jpg", "Level 1, part 2 — final concept"],
      ["2-final-concept/level 2 pt1.jpg", "Level 2, part 1 — final concept"],
      ["2-final-concept/level 2 pt2.jpg", "Level 2, part 2 — final concept"],
      ["2-final-concept/level 3 pt1.jpg", "Level 3, part 1 — final concept"],
      ["2-final-concept/level3 pt2.jpg", "Level 3, part 2 — final concept"],
      ["2-final-concept/level 3 pt3.jpg", "Level 3, part 3 — final concept"],
      ["3-ui/ingame.jpg", "In-game HUD", "wide"],
      ["3-ui/cards.png", "Ability cards"],
      ["3-ui/card pop.png", "Card reveal"],
      ["3-ui/ui flow chart.png", "UI flow", "wide"],
      ["3-ui/Screenshot (565).png", "Build screenshot — menu"],
      ["3-ui/Screenshot (567).png", "Build screenshot — level 1"],
      ["3-ui/Screenshot (574).png", "Build screenshot — level 2"],
      ["3-ui/Screenshot (577).png", "Build screenshot — level 3"],
      ["3-ui/Screenshot (579).png", "Build screenshot — race end"],
    ),
  },
];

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
  /** Vertical travel in px over the hero's scroll range. Back layers move least. */
  depth: number;
  /**
   * Travel in px as the cursor crosses the scene, half that much vertically.
   * Roughly a quarter of `depth` keeps the two motions reading as one space.
   */
  drift: number;
};

export type Game = {
  slug: string;
  title: string;
  /** Circular thumbnail for the logo row. */
  avatar: ImageKey;
  /**
   * Painted title treatment, shown as the front plane of the parallax hero.
   * It is a cut-out with real transparency, so it composites onto the scene.
   */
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
    /* The Arabic lockup leads the hero; the Latin one lives on /illustration. */
    titleArt: "top-background-for-the-parallax-effect/arabic typography.png",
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
      { key: "top-background-for-the-parallax-effect/layer 3.png", depth: 40, drift: 12 },
      { key: "top-background-for-the-parallax-effect/Layer 2.png", depth: 110, drift: 30 },
      { key: "top-background-for-the-parallax-effect/layer 1.png", depth: 200, drift: 56 },
    ],
    video: {
      videoKey: "video/gameplay",
      poster: "3-ui/ingame.jpg",
      label: "Gameplay",
    },
    /*
     * The complete first-project archive, in production order: key art, then
     * the cast, then the arenas from blockout to final, then props, interface
     * art, build screenshots, lettering and the parallax planes.
     *
     * Everything in public/game-dev-first-project/ that isn't a video or a
     * duplicate export appears here. The four category pages re-use subsets of
     * the same keys, and the manifest generates each file exactly once.
     */
    gallery: items(
      // --- key art -------------------------------------------------------
      ["2-final-concept/splash.png", "Splash screen"],
      ["2-final-concept/shot 3 -intro.jpg", "Intro key art — shot 3"],
      ["2-final-concept/shot 4-castle.jpg", "The castle — shot 4"],
      ["2-final-concept/shot 5 space.jpg", "Intergalactic realm — shot 5"],
      ["2-final-concept/shot6-intro.jpg", "Shot 6 key art"],
      ["1-base/ingame-scene1.jpg", "In-game scene study"],

      // --- cast ----------------------------------------------------------
      ["1-base/tota character sheet.jpg", "Tota — character sheet"],
      ["1-base/tota render pose.png", "Tota — final render pose"],
      ["1-base/tota colors.jpg", "Tota — colour keys"],
      ["1-base/tota exprisions.jpg", "Tota — expression sheet"],
      ["1-base/onion character sheet.jpg", "Onion — character sheet"],
      ["1-base/commentator.jpg", "Race commentator"],
      ["2-final-concept/carrot-AL2.jpg", "Carrot — animation key"],
      ["1-base/Height difference between characters.jpg", "Cast height comparison"],
      ["1-base/new evil characters.jpg", "Giants — final designs"],
      ["1-base/evil male character sheet.jpg", "Giant brother — character sheet"],
      ["1-base/evil female colors.jpg", "Giant sister — colour keys"],
      ["1-base/evil rabbit character sheet.jpg", "Evil rabbit — character sheet"],
      ["1-base/old male evil character.jpg", "Giant brother — earlier pass"],
      ["1-base/old female evil character.jpg", "Giant sister — earlier pass"],

      // --- arenas, final -------------------------------------------------
      ["2-final-concept/level 0.jpg", "Level 0 — final concept"],
      ["2-final-concept/level 1 pt1.jpg", "Level 1, part 1 — final concept"],
      ["2-final-concept/level1 pt2.jpg", "Level 1, part 2 — final concept"],
      ["2-final-concept/level 2 pt1.jpg", "Level 2, part 1 — final concept"],
      ["2-final-concept/level 2 pt2.jpg", "Level 2, part 2 — final concept"],
      ["2-final-concept/level 3 pt1.jpg", "Level 3, part 1 — final concept"],
      ["2-final-concept/level3 pt2.jpg", "Level 3, part 2 — final concept"],
      ["2-final-concept/level 3 pt3.jpg", "Level 3, part 3 — final concept"],
      ["2-final-concept/level 3 pt.jpg", "Level 3 — alternate pass"],

      // --- arenas, blockouts & sketches ----------------------------------
      ["1-base/level1.jpg", "Level 1 — blockout"],
      ["1-base/level 2 pt1.jpg", "Level 2 — blockout, part 1"],
      ["1-base/level 2 pt2.jpg", "Level 2 — blockout, part 2"],
      ["1-base/level2p2.jpg", "Level 2 — revision"],
      ["1-base/old level2 sketct.jpg", "Level 2 — first sketch"],
      ["1-base/level 3.jpg", "Level 3 — blockout"],
      ["1-base/level 3 sketch 1.jpg", "Level 3 — sketch 1"],
      ["1-base/level 3 sketch 2.jpg", "Level 3 — sketch 2"],

      // --- props ---------------------------------------------------------
      ["1-base/level obstacles.jpg", "Obstacle set"],
      ["1-base/level1 assets.jpg", "Level 1 — asset sheet"],
      ["1-base/level 2assets.jpg", "Level 2 — asset sheet"],
      ["1-base/assets.jpg", "Shared props — first pass"],
      ["2-final-concept/assets.jpg", "Shared props — final"],
      ["2-final-concept/assets 2.jpg", "Shared props — final, sheet 2"],

      // --- interface -----------------------------------------------------
      ["3-ui/ingame.jpg", "In-game HUD"],
      ["3-ui/cards.png", "Ability cards"],
      ["3-ui/card pop.png", "Card reveal"],
      ["3-ui/ui flow chart.png", "UI flow chart"],

      // --- build screenshots (captions read off the screens themselves) ---
      ["3-ui/Screenshot (579).png", "Build — title screen, quit prompt"],
      ["3-ui/Screenshot (578).png", "Build — save slots"],
      ["3-ui/Screenshot (574).png", "Build — character select"],
      ["3-ui/Screenshot (566).png", "Build — skill card select"],
      ["3-ui/Screenshot (577).png", "Build — card draw"],
      ["3-ui/Screenshot (576).png", "Build — reward chest"],
      ["3-ui/Screenshot (567).png", "Build — pause menu"],
      ["3-ui/Screenshot (568).png", "Build — audio settings"],
      ["3-ui/Screenshot (565).png", "Build — credits"],

      /*
       * Nothing from top-background-for-the-parallax-effect/ belongs here. Those
       * five are hero material, not gallery pieces: the three planes only read
       * as artwork once they're composited, and the two letterings are the
       * title. They appear in the hero above, in Environment Design's parallax
       * breakdown, and in Illustration's lettering section.
       */
    ),
  },
];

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
  /**
   * Vertical travel in px over the hero's scroll range. `0` pins the plane to the
   * frame; a negative value moves it against the rest of the stack.
   */
  depth: number;
  /**
   * Travel in px as the cursor crosses the scene, half that much vertically.
   * Roughly a third of `depth` keeps the two motions reading as one space.
   */
  drift: number;
};

/** One run of tiles inside a gallery section. Untitled groups render no subheading. */
export type GalleryGroup = {
  title?: string;
  items: GalleryItem[];
};

/** A titled block of the project gallery, per Sawsan's outline of the page. */
export type GallerySection = {
  title: string;
  note?: string;
  groups: GalleryGroup[];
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
  /**
   * `lockup` (the default) is a wide painted wordmark that carries the game's
   * name on its own, so the heading beside it stays visually hidden. `badge` is
   * a square app icon, which names nothing — it renders small with the title set
   * in type next to it.
   */
  titleArtKind?: "lockup" | "badge";
  /**
   * `banner` is the shallower hero for a game with no painted backdrop of its
   * own. See ParallaxHero.
   */
  heroVariant?: "banner";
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
    /**
     * Optional: without it the poster is the frame `bun run assets` pulled out of
     * the video itself. Shanabawi has no landscape still worth cover-cropping
     * into a portrait box, so it takes the extracted frame.
     */
    poster?: ImageKey;
    label: string;
  };
  gallery: GallerySection[];
};

/** Every piece in a game's gallery, ignoring how it is grouped. */
export function galleryItems(game: Game): GalleryItem[] {
  return game.gallery.flatMap(section => section.groups.flatMap(group => group.items));
}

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
    /*
     * The nearest plane is nailed down and everything behind it swings, harder
     * the further back it sits — the foreground tree and grass hold the frame
     * still like a proscenium arch, Tota and the rabbit ride one step of travel,
     * and the forest behind them takes double that. Written as a plain multiple
     * of one swing per step of depth rather than computed, so the numbers can be
     * pushed around by eye.
     *
     * This is the reverse of physical parallax, where the nearest plane travels
     * furthest. It is framed like a camera tracking a runner rather than a window
     * onto a passing scene, which keeps the subject where the eye first found her
     * while still opening real depth behind her.
     *
     * ParallaxHero overscans each plane by exactly what its own travel needs, so
     * a big number here costs zoom on that plane alone — free on the opaque
     * backdrop, which is why the swing grows with depth rather than shrinking.
     */
    parallax: [
      // ×2 — far forest.
      { key: "top-background-for-the-parallax-effect/layer 3.png", depth: 200, drift: 60 },
      // ×1 — Tota and the rocket rabbit.
      { key: "top-background-for-the-parallax-effect/Layer 2.png", depth: 100, drift: 30 },
      // Still — foreground tree, vines and grass.
      { key: "top-background-for-the-parallax-effect/layer 1.png", depth: 0, drift: 0 },
    ],
    video: {
      videoKey: "video/gameplay",
      poster: "3-ui/ingame.jpg",
      label: "Gameplay",
    },
    /*
     * The complete first-project archive, grouped the way Sawsan laid the page
     * out: the concept-sketch stage, then the finished concepts, then the
     * interface. That happens to be how the source folders are organised too —
     * 1-base/ is the sketch work, 2-final-concept/ the finals, 3-ui/ the game's
     * screens — so a piece's folder is a good first guess at where it belongs.
     *
     * Everything in public/game-dev-first-project/ that isn't a video or a
     * duplicate export appears here, less the two earlier-pass giants Sawsan
     * cut. The four category pages re-use subsets of the same keys, and the
     * manifest generates each file exactly once.
     *
     * Nothing from top-background-for-the-parallax-effect/ belongs here. Those
     * five are hero material, not gallery pieces: the three planes only read as
     * artwork once they're composited, and the two letterings are the title.
     * They appear in the hero above, in Environment Design's parallax
     * breakdown, and in Illustration's lettering section.
     */
    gallery: [
      {
        title: "Concept sketches",
        groups: [
          {
            title: "Character design",
            items: items(
              ["1-base/tota character sheet.jpg", "Tota — character sheet"],
              ["1-base/tota render pose.png", "Tota — final render pose"],
              ["1-base/tota colors.jpg", "Tota — colour keys"],
              ["1-base/tota exprisions.jpg", "Tota — expression sheet"],
              ["1-base/onion character sheet.jpg", "Onion — character sheet"],
              ["1-base/commentator.jpg", "Race commentator"],
              ["1-base/Height difference between characters.jpg", "Cast height comparison"],
              ["1-base/new evil characters.jpg", "Giants — final designs"],
              ["1-base/evil male character sheet.jpg", "Giant brother — character sheet"],
              ["1-base/evil female colors.jpg", "Giant sister — colour keys"],
              ["1-base/evil rabbit character sheet.jpg", "Evil rabbit — character sheet"],
            ),
          },
          {
            /* The loose passes that found the look, as opposed to the arena layouts below. */
            title: "Environment design",
            items: items(
              ["1-base/ingame-scene1.jpg", "In-game scene study"],
              ["1-base/old level2 sketct.jpg", "Level 2 — first sketch"],
              ["1-base/level 3 sketch 1.jpg", "Level 3 — sketch 1"],
              ["1-base/level 3 sketch 2.jpg", "Level 3 — sketch 2"],
            ),
          },
          {
            title: "Assets",
            items: items(
              ["1-base/level obstacles.jpg", "Obstacle set"],
              ["1-base/level1 assets.jpg", "Level 1 — asset sheet"],
              ["1-base/level 2assets.jpg", "Level 2 — asset sheet"],
              ["1-base/assets.jpg", "Shared props — first pass"],
            ),
          },
          {
            /*
             * Two passes, in the order they were made: the annotated plans that
             * work out the beats — player start, button, gate, jump, crouch,
             * falling lamps — and then the drawn arenas those plans became.
             */
            title: "Level design",
            items: items(
              ["1-base/level design/level design 1.jpg", "Level 1 — layout plan"],
              ["1-base/level design/level design 2.jpg", "Level 2 — layout plan"],
              ["1-base/level design/level design 3.jpg", "Level 3 — layout plan"],
              ["1-base/level1.jpg", "Level 1 — blockout"],
              ["1-base/level 2 pt1.jpg", "Level 2 — blockout, part 1"],
              ["1-base/level 2 pt2.jpg", "Level 2 — blockout, part 2"],
              ["1-base/level2p2.jpg", "Level 2 — revision"],
              ["1-base/level 3.jpg", "Level 3 — blockout"],
            ),
          },
          {
            /*
             * The real boards, in story order: the intro, then the cutscene that
             * opens level 0, then one per break between levels. Each sheet is a
             * scene/shot grid in Sawsan's own hand, so the captions follow the
             * title written at the top of the page rather than the filename.
             *
             * These replaced the five finished cutscene paintings that stood in
             * here while the boards were still to come; those moved down to
             * Final concept, which is the stage they actually belong to.
             */
            title: "Storyboard",
            items: items(
              ["1-base/storyboard/introduction pt 1.jpg", "Introduction — part 1"],
              ["1-base/storyboard/introduction pt2.jpg", "Introduction — part 2"],
              ["1-base/storyboard/level0.jpg", "First cutscene — level 0"],
              ["1-base/storyboard/after level2.jpg", "After level 2"],
              ["1-base/storyboard/level3.jpg", "Level 3"],
              ["1-base/storyboard/after level3.jpg", "After level 3"],
            ),
          },
        ],
      },

      {
        title: "Final concept",
        groups: [
          {
            title: "Character design",
            items: items(["2-final-concept/carrot-AL2.jpg", "Carrot — animation key"]),
          },
          {
            /*
             * The levels as they were finally painted, then the cutscene
             * locations. The five shots are the finished end of the storyboard
             * above — Animation uses the same five as its cutscene posters —
             * and Sawsan's outline has no storyboard group under Final concept
             * to file them under instead.
             */
            title: "Environment design",
            items: items(
              ["2-final-concept/level 0.jpg", "Level 0"],
              ["2-final-concept/level 1 pt1.jpg", "Level 1 — part 1"],
              ["2-final-concept/level1 pt2.jpg", "Level 1 — part 2"],
              ["2-final-concept/level 2 pt1.jpg", "Level 2 — part 1"],
              ["2-final-concept/level 2 pt2.jpg", "Level 2 — part 2"],
              ["2-final-concept/level 3 pt1.jpg", "Level 3 — part 1"],
              ["2-final-concept/level3 pt2.jpg", "Level 3 — part 2"],
              ["2-final-concept/level 3 pt3.jpg", "Level 3 — part 3"],
              ["2-final-concept/level 3 pt.jpg", "Level 3 — alternate pass"],
              ["2-final-concept/splash.png", "Opening — shots 1 & 2"],
              ["2-final-concept/shot 3 -intro.jpg", "Intro — shot 3"],
              ["2-final-concept/shot 4-castle.jpg", "The castle — shot 4"],
              ["2-final-concept/shot 5 space.jpg", "Intergalactic realm — shot 5"],
              ["2-final-concept/shot6-intro.jpg", "Shot 6"],
            ),
          },
          {
            title: "Assets",
            items: items(
              ["2-final-concept/assets.jpg", "Shared props — final"],
              ["2-final-concept/assets 2.jpg", "Shared props — final, sheet 2"],
            ),
          },
        ],
      },

      {
        title: "Game user interface (UI)",
        /* One run, no subheadings — the outline gives this section no subdivisions. */
        groups: [
          {
            items: items(
              ["3-ui/ingame.jpg", "In-game HUD"],
              ["3-ui/cards.png", "Ability cards"],
              ["3-ui/card pop.png", "Card reveal"],
              ["3-ui/ui flow chart.png", "UI flow chart"],

              // Captions read off the screens themselves.
              ["3-ui/Screenshot (579).png", "Build — title screen, quit prompt"],
              ["3-ui/Screenshot (578).png", "Build — save slots"],
              ["3-ui/Screenshot (574).png", "Build — character select"],
              ["3-ui/Screenshot (566).png", "Build — skill card select"],
              ["3-ui/Screenshot (577).png", "Build — card draw"],
              ["3-ui/Screenshot (576).png", "Build — reward chest"],
              ["3-ui/Screenshot (567).png", "Build — pause menu"],
              ["3-ui/Screenshot (568).png", "Build — audio settings"],
              ["3-ui/Screenshot (565).png", "Build — credits"],
            ),
          },
        ],
      },
    ],
  },

  {
    slug: "shanabawi",
    title: "Shanabawi Adventures",
    avatar: "avatar:shanabawi",
    /*
     * The app icon, not a wordmark — this game shipped with no painted title
     * lockup. Sawsan's Arabic wordmark does exist, drawn onto the near-black
     * typography screen (`shanabawi-screens/02 game typography.jpg`); if she can
     * send it as a cut-out with alpha it drops straight in here and the badge
     * treatment goes away.
     */
    titleArt: "shanabawi-ui/game logo.png",
    titleArtKind: "badge",
    heroVariant: "banner",
    tagline: "A 2D mobile platformer, played in Arabic and in portrait",
    /*
     * Written from Sawsan's own walkthrough deck rather than a description file
     * — this project arrived as 38 annotated screens and no prose. Everything
     * below is stated on a page of it; the credits are read off the in-game
     * credits screen (`16 about the game`).
     */
    description: [
      "مغامرات شنباوي — Shanabawi Adventures — is a 2D platformer for phones, played in portrait. Shanabawi is a small mustachioed creature who climbs down through two layers of a sewer and ends up in a basement, collecting glowing gel along the way and losing hearts to the sewer water. The game holds two modes: the main game and a side game with its own rules and instructions.",
      "Progress is gated by a question rather than a boss. Every level opens with one drawn at random: answer correctly and the button turns green and the level's introduction video plays; answer wrong and it turns pale red and the screen simply waits until you get there. Each level cleared earns a memory, and the memories collect in a Book of Memories, three cards to a page.",
      "Level 3 adds a card set — crow, ostrich, sheep, rooster, crocodile, llama — one card per question answered correctly, and ends on a draw that turns over the animal naming the level to come. The level select is a wall of framed portraits of moustachioed animals, most of them still locked.",
      "Sawsan drew, programmed and directed it, and co-wrote the story with Salma Maged, Nour El-Essawy and Basant Rany. It was made under academic supervision, with voice-over by Arsanious Wasim and music from Pixabay.",
    ],
    meta: [
      { label: "Genre", value: "2D platformer with a question layer" },
      { label: "Platform", value: "Mobile, portrait, in Arabic" },
      { label: "Levels", value: "Three levels and a side game" },
      { label: "Role", value: "Art, programming and direction; co-writer" },
    ],
    /*
     * One plane. There is no layered art for this game — the backdrop is a band
     * cut out of the level 3 basement screen, the only landscape framing the
     * project has — so there is nothing to separate and the travel is a slow
     * single drift rather than a fake depth stack.
     */
    parallax: [{ key: "shanabawi-hero/basement.jpg", depth: 40, drift: 12 }],
    video: {
      videoKey: "video/shanabawi",
      label: "Gameplay",
    },
    /*
     * Sawsan's deck is a walkthrough in play order — start-up, menus, levels,
     * questions, the memory book, results — so the gallery keeps that order
     * rather than re-cataloguing it by discipline. Captions are hers, including
     * the two screens she notes she didn't end up shipping.
     */
    gallery: [
      {
        title: "Screen flow",
        note: "The game as the player meets it, in Sawsan's own order.",
        groups: [
          {
            title: "Start-up & identity",
            items: items(
              ["shanabawi-screens/01 game logo.jpg", "Game logo — two options"],
              ["shanabawi-screens/02 game typography.jpg", "Title typography, animated on launch"],
              ["shanabawi-screens/03 loading screen v1.jpg", "Loading screen — v1"],
              ["shanabawi-screens/04 loading screen v2.jpg", "Loading screen — v2"],
              ["shanabawi-screens/05 splash screen.jpg", "Splash / start screen"],
              ["shanabawi-screens/06 splash screen unused.jpg", "Splash screen — unused"],
            ),
          },
          {
            title: "Menus & navigation",
            items: items(
              ["shanabawi-screens/07 main menu.jpg", "Main menu"],
              ["shanabawi-screens/08 confirm exit.jpg", "Confirm exit"],
              ["shanabawi-screens/09 game modes.jpg", "Game modes — main and side game"],
              ["shanabawi-screens/10 transition screen.jpg", "Transition — the doors"],
              ["shanabawi-screens/11 game map.jpg", "Level select — the wall of frames"],
              ["shanabawi-screens/12 soon message.jpg", "Locked level message"],
            ),
          },
          {
            title: "Levels & play",
            items: items(
              ["shanabawi-screens/20 level 1 gameplay.jpg", "Level 1 — the first sewer layer"],
              ["shanabawi-screens/22 level 2 gameplay.jpg", "Level 2 — the second sewer layer"],
              ["shanabawi-screens/23 level 3 gameplay.jpg", "Level 3 — the basement"],
              ["shanabawi-screens/21 side game gameplay.jpg", "The side game"],
              ["shanabawi-screens/25 level 1 instructions.jpg", "Level 1 — instructions"],
              ["shanabawi-screens/26 level 3 instructions.jpg", "Level 3 — instructions"],
              ["shanabawi-screens/27 side game instructions.jpg", "Side game — instructions"],
              ["shanabawi-screens/24 pause screen.jpg", "Pause"],
            ),
          },
          {
            title: "Questions & cards",
            items: items(
              ["shanabawi-screens/13 random question level 1.jpg", "Random question — level 1"],
              ["shanabawi-screens/14 random question level 2.jpg", "Random question — level 2"],
              ["shanabawi-screens/15 random question level 3.jpg", "Random question — level 3"],
              ["shanabawi-screens/31 question panel level 1.jpg", "Question panel — level 1"],
              ["shanabawi-screens/32 question panel level 2.jpg", "Question panel — level 2"],
              ["shanabawi-screens/33 question panel level 3.jpg", "Question panel — level 3"],
              ["shanabawi-screens/36 question panels level 3 set.jpg", "Level 3 — the full question set"],
              ["shanabawi-screens/35 winning cards.jpg", "Winning cards — level 3"],
              ["shanabawi-screens/37 choose card.jpg", "Choose a card"],
              ["shanabawi-screens/38 chosen card.jpg", "The card drawn — next level"],
            ),
          },
          {
            title: "Memory book",
            items: items(
              ["shanabawi-screens/17 memory book.jpg", "Book of memories — cover"],
              ["shanabawi-screens/18 memory book page 1.jpg", "Page 1 — three cards to a page"],
              ["shanabawi-screens/19 memory book page 2.jpg", "Page 2"],
            ),
          },
          {
            title: "Results & credits",
            items: items(
              ["shanabawi-screens/29 winning screen.jpg", "Win"],
              ["shanabawi-screens/30 winning screen girl unused.jpg", "Win — girl version, unused"],
              ["shanabawi-screens/34 lose screen.jpg", "Lose"],
              ["shanabawi-screens/28 sound settings.jpg", "Sound settings"],
              ["shanabawi-screens/16 about the game.jpg", "About the game — credits"],
            ),
          },
        ],
      },

      {
        title: "User interface kit",
        note: "The style guide the screens above were assembled from.",
        groups: [
          {
            items: items(
              ["shanabawi-ui/game logo.png", "App icon"],
              ["shanabawi-ui/ui page 1.jpg", "Navigation buttons & character switch"],
              ["shanabawi-ui/ui page 2.jpg", "Primary buttons"],
              ["shanabawi-ui/ui page 3.jpg", "Secondary buttons"],
              ["shanabawi-ui/ui page 4.jpg", "Icons & game-name typography"],
              ["shanabawi-ui/ui page 5.jpg", "Numerals & type specimens"],
              ["shanabawi-ui/ui page 6.jpg", "Button press states"],
              ["shanabawi-ui/ui page 7.jpg", "Answer and label buttons"],
            ),
          },
        ],
      },

      {
        title: "Sprite sheets",
        groups: [
          {
            items: items(
              ["shanabawi-sprites/sprite sheet level 1 and 2.jpg", "Levels 1 & 2 — tiles, hazards, collectibles"],
              ["shanabawi-sprites/sprite sheet level 3.jpg", "Level 3 — props and the animal cards"],
            ),
          },
        ],
      },
    ],
  },
];

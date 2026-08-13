/**
 * The five portfolio categories.
 *
 * These drive three things at once: the home page cards, the side-drawer links,
 * and the route table in src/router.tsx (the four non-bespoke slugs become real
 * routes, so a URL that isn't in this list correctly 404s).
 *
 * All content is seeded from the Tota in Rabbitland project, which is the only
 * body of work currently in public/. Adding a new project means adding sections
 * here — no component changes.
 */

import { items, type ClipKey, type GalleryItem, type ImageKey, type VideoKey } from "./media";

export type CategorySection =
  | { kind: "gallery"; title: string; note?: string; items: GalleryItem[] }
  | {
      kind: "clips";
      title: string;
      note?: string;
      clips: Array<{ key: ClipKey; caption: string }>;
    }
  | {
      kind: "videos";
      title: string;
      note?: string;
      videos: Array<{
        videoKey?: VideoKey;
        youtubeId?: string | null;
        poster: ImageKey;
        caption: string;
      }>;
    }
  | {
      kind: "layers";
      title: string;
      note?: string;
      layers: Array<{ key: ImageKey; caption: string }>;
    };

export type Category = {
  slug: string;
  /** Shown on the home card and in the drawer. */
  label: string;
  /** Page heading — the comp uses a single word where it can. */
  heading: string;
  cardArt: ImageKey;
  blurb: string;
  /**
   * `/games` has its own component (parallax heroes, per-game video and
   * section nav), so it is listed here for the card and the drawer but is not
   * rendered by the generic Category page.
   */
  bespoke?: boolean;
  sections?: CategorySection[];
};

export const CATEGORIES: Category[] = [
  {
    slug: "games",
    label: "Games",
    heading: "Games",
    cardArt: "2-final-concept/splash.png",
    blurb: "Game design, level flow and shippable art for playable projects.",
    bespoke: true,
  },

  {
    slug: "animation",
    label: "Animation",
    heading: "Animation",
    cardArt: "2-final-concept/shot 4-castle.jpg",
    blurb: "Character animation cycles and story cutscenes.",
    sections: [
      {
        kind: "clips",
        title: "Character cycles",
        note: "Rigged movement sets for the playable character and companions.",
        clips: [
          { key: "clips/tota-idle-v2", caption: "Tota — idle" },
          { key: "clips/tota-walk", caption: "Tota — walk" },
          { key: "clips/tota-run", caption: "Tota — run" },
          { key: "clips/tota-jump", caption: "Tota — jump" },
          { key: "clips/tota-doublejump", caption: "Tota — double jump" },
          { key: "clips/tota-crouch", caption: "Tota — crouch" },
          { key: "clips/tota-kick", caption: "Tota — kick" },
          { key: "clips/tota-rope-climbing", caption: "Tota — rope climb" },
          { key: "clips/tota-pressing-button", caption: "Tota — press button" },
          { key: "clips/onion-idle", caption: "Onion — idle" },
          { key: "clips/onion-jump", caption: "Onion — jump" },
          { key: "clips/onion-scared", caption: "Onion — scared" },
          { key: "clips/carrot-al3", caption: "Carrot — animation layer 3" },
        ],
      },
      {
        /*
         * Sits directly above the cutscenes because that is what it is: the shot
         * plan those sequences were animated from. Same six sheets as the games
         * page, in the same story order.
         */
        kind: "gallery",
        title: "Storyboards",
        note: "Scene-by-shot boards for the story sequences below.",
        items: items(
          ["1-base/storyboard/introduction pt 1.jpg", "Introduction — part 1"],
          ["1-base/storyboard/introduction pt2.jpg", "Introduction — part 2"],
          ["1-base/storyboard/level0.jpg", "First cutscene — level 0"],
          ["1-base/storyboard/after level2.jpg", "After level 2"],
          ["1-base/storyboard/level3.jpg", "Level 3"],
          ["1-base/storyboard/after level3.jpg", "After level 3"],
        ),
      },
      {
        kind: "videos",
        title: "Cutscenes",
        note: "Story sequences, in rough narrative order. Each poster is the matching concept painting.",
        videos: [
          {
            videoKey: "video/shot-1-2",
            poster: "2-final-concept/splash.png",
            caption: "Opening — shots 1 & 2",
          },
          {
            videoKey: "video/intro-pt1",
            poster: "2-final-concept/shot 3 -intro.jpg",
            caption: "Intro — part 1",
          },
          {
            videoKey: "video/intro-pt2",
            poster: "2-final-concept/shot 3 -intro.jpg",
            caption: "Intro — part 2",
          },
          {
            videoKey: "video/shot-3",
            poster: "2-final-concept/shot 3 -intro.jpg",
            caption: "Shot 3",
          },
          {
            videoKey: "video/level-0-5-intro",
            poster: "2-final-concept/level 0.jpg",
            caption: "Level 0.5 — intro",
          },
          {
            videoKey: "video/castle",
            poster: "2-final-concept/shot 4-castle.jpg",
            caption: "Castle sequence",
          },
          {
            videoKey: "video/shot-6",
            poster: "2-final-concept/shot6-intro.jpg",
            caption: "Shot 6",
          },
          {
            videoKey: "video/carrot-al1",
            poster: "2-final-concept/carrot-AL2.jpg",
            caption: "Carrot — animation pass 1",
          },
          {
            videoKey: "video/carrot-al2",
            poster: "2-final-concept/carrot-AL2.jpg",
            caption: "Carrot — animation pass 2",
          },
          {
            videoKey: "video/outro",
            poster: "2-final-concept/shot 5 space.jpg",
            caption: "Outro",
          },
        ],
      },
    ],
  },

  {
    slug: "character-design",
    label: "Character Design",
    heading: "Character Design",
    cardArt: "1-base/tota render pose.png",
    blurb: "Turnarounds, expression sheets and colour keys.",
    sections: [
      {
        kind: "gallery",
        title: "Tota",
        note: "The playable character — a human girl abducted into the giants’ race.",
        items: items(
          ["1-base/tota character sheet.jpg", "Tota — character sheet" ],
          ["1-base/tota render pose.png", "Tota — final render pose"],
          ["1-base/tota colors.jpg", "Tota — colour keys"],
          ["1-base/tota exprisions.jpg", "Tota — expression sheet" ],
        ),
      },
      {
        kind: "gallery",
        title: "Companions & cast",
        items: items(
          ["1-base/onion character sheet.jpg", "Onion — character sheet"],
          ["1-base/commentator.jpg", "Race commentator"],
          ["1-base/Height difference between characters.jpg", "Cast height comparison"],
        ),
      },
      {
        kind: "gallery",
        title: "Antagonists",
        note: "The sibling giants who run the race, and their enforcers.",
        items: items(
          ["1-base/new evil characters.jpg", "Giants — final designs" ],
          ["1-base/evil male character sheet.jpg", "Giant brother — character sheet"],
          ["1-base/evil female colors.jpg", "Giant sister — colour keys"],
          ["1-base/evil rabbit character sheet.jpg", "Evil rabbit — character sheet"],
        ),
      },
    ],
  },

  {
    slug: "environment-design",
    label: "Environment Design",
    heading: "Environment Design",
    cardArt: "2-final-concept/level 0.jpg",
    blurb: "Level concepts from thumbnail to shippable background.",
    sections: [
      {
        kind: "layers",
        title: "Parallax breakdown",
        note: "The three-plane background used on the Games page. Scroll it there to see the separation.",
        layers: [
          { key: "top-background-for-the-parallax-effect/layer 3.png", caption: "Far plane" },
          { key: "top-background-for-the-parallax-effect/Layer 2.png", caption: "Mid plane" },
          { key: "top-background-for-the-parallax-effect/layer 1.png", caption: "Near plane" },
        ],
      },
      {
        kind: "gallery",
        title: "Final level art",
        items: items(
          ["2-final-concept/level 0.jpg", "Level 0" ],
          ["2-final-concept/level 1 pt1.jpg", "Level 1 — part 1"],
          ["2-final-concept/level1 pt2.jpg", "Level 1 — part 2"],
          ["2-final-concept/level 2 pt1.jpg", "Level 2 — part 1"],
          ["2-final-concept/level 2 pt2.jpg", "Level 2 — part 2"],
          ["2-final-concept/level 3 pt1.jpg", "Level 3 — part 1"],
          ["2-final-concept/level3 pt2.jpg", "Level 3 — part 2"],
          ["2-final-concept/level 3 pt3.jpg", "Level 3 — part 3"],
          ["2-final-concept/level 3 pt.jpg", "Level 3 — alternate pass"],
        ),
      },
      {
        kind: "gallery",
        title: "Sketches & blockouts",
        note: "Earlier passes, kept to show how the arenas were found.",
        items: items(
          ["1-base/level design/level design 1.jpg", "Level 1 — layout plan"],
          ["1-base/level design/level design 2.jpg", "Level 2 — layout plan"],
          ["1-base/level design/level design 3.jpg", "Level 3 — layout plan"],
          ["1-base/level1.jpg", "Level 1 — blockout" ],
          ["1-base/level 2 pt1.jpg", "Level 2 — blockout, part 1"],
          ["1-base/level 2 pt2.jpg", "Level 2 — blockout, part 2"],
          ["1-base/level2p2.jpg", "Level 2 — revision"],
          ["1-base/old level2 sketct.jpg", "Level 2 — first sketch"],
          ["1-base/level 3.jpg", "Level 3 — blockout" ],
          ["1-base/level 3 sketch 1.jpg", "Level 3 — sketch 1"],
          ["1-base/level 3 sketch 2.jpg", "Level 3 — sketch 2"],
        ),
      },
      {
        kind: "gallery",
        title: "Props & obstacles",
        items: items(
          ["1-base/level obstacles.jpg", "Obstacle set" ],
          ["1-base/level1 assets.jpg", "Level 1 — asset sheet"],
          ["1-base/level 2assets.jpg", "Level 2 — asset sheet"],
          ["1-base/assets.jpg", "Shared props — first pass"],
          ["2-final-concept/assets.jpg", "Shared props — final"],
          ["2-final-concept/assets 2.jpg", "Shared props — final, sheet 2"],
        ),
      },
    ],
  },

  {
    slug: "illustration",
    label: "Illustration",
    heading: "Illustration",
    cardArt: "2-final-concept/shot 5 space.jpg",
    blurb: "Key art, promotional pieces and lettering.",
    sections: [
      {
        kind: "gallery",
        title: "Key art",
        items: items(
          ["2-final-concept/splash.png", "Splash illustration" ],
          ["2-final-concept/shot 4-castle.jpg", "The castle"],
          ["2-final-concept/shot 5 space.jpg", "Intergalactic realm"],
          ["2-final-concept/shot 3 -intro.jpg", "Intro key art"],
          ["2-final-concept/shot6-intro.jpg", "Shot 6 key art"],
          ["1-base/ingame-scene1.jpg", "In-game scene study" ],
        ),
      },
      {
        kind: "gallery",
        title: "Lettering",
        note: "Title treatment in Latin and Arabic.",
        items: items(
          ["top-background-for-the-parallax-effect/typography.png", "Title lettering"],
          [
            "top-background-for-the-parallax-effect/arabic typography.png",
            "Title lettering — Arabic",
          ],
        ),
      },
      {
        kind: "gallery",
        title: "Interface art",
        items: items(
          ["3-ui/cards.png", "Ability card set"],
          ["3-ui/card pop.png", "Card reveal treatment"],
          ["3-ui/ingame.jpg", "In-game HUD" ],
        ),
      },
    ],
  },
];

/** The four slugs the generic Category page renders. */
export const CONTENT_CATEGORIES = CATEGORIES.filter(c => !c.bespoke);

export function categoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find(c => c.slug === slug);
}

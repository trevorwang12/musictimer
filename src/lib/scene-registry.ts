import type { SoundID } from "@/lib/store";

export type SceneTheme = "fall" | "halloween" | "christmas";

export interface SceneFAQ {
  question: string;
  answer: string;
}

export interface ScenePageConfig {
  id: string;
  path: string;
  theme: SceneTheme;
  durationMinutes: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  metaDescription: string;
  keywords: string[];
  defaultSound: SoundID;
  highlights: { title: string; description: string }[];
  activities: string[];
  faqs: SceneFAQ[];
  relatedPaths: string[];
  lastModified: string;
  seasonalParams?: { season: string; slug: string };
}

const LAST_MODIFIED = "2026-08-09";

export const SCENE_PAGES: ScenePageConfig[] = [
  {
    id: "fall-hub",
    path: "/fall-timer-with-music",
    theme: "fall",
    durationMinutes: 10,
    eyebrow: "Autumn focus ritual",
    title: "Fall Timer with Music",
    subtitle: "A warm ten-minute countdown for cozy work, reading, and classroom transitions",
    description: "Settle into a warm autumn focus block with café ambience, a softly textured seasonal interface, and a clear countdown. The timer starts at ten minutes but can be changed from the controls, making it useful for reading, journaling, classroom work, and quiet resets.",
    metaDescription: "Free fall timer with music and cozy café ambience for autumn study, reading, classroom activities, and focused work.",
    keywords: ["fall timer with music", "autumn timer", "cozy timer with music", "fall classroom timer", "autumn countdown"],
    defaultSound: "cafe",
    highlights: [
      { title: "Warm café ambience", description: "A soft background layer for reading, journaling, or desk work without lyrical distraction." },
      { title: "Ten-minute starting point", description: "A practical default for an autumn reset, with full controls available for longer sessions." },
      { title: "Evergreen seasonal URL", description: "Return each fall without losing your familiar timer or creating a dated yearly page." },
    ],
    activities: ["Read a chapter with a warm drink", "Write a short gratitude list", "Run a classroom autumn vocabulary sprint", "Reset your desk before the afternoon", "Complete a quiet mobility break"],
    faqs: [
      { question: "What sound does the fall timer use?", answer: "It opens with café ambience selected to create a warm, indoor autumn atmosphere. You can switch to rain, ocean, white noise, or silent mode at any time." },
      { question: "Can I change the ten-minute duration?", answer: "Yes. The page begins at ten minutes because it fits quick seasonal activities, but the timer controls let you pause, reset, and choose another background sound." },
      { question: "Is this suitable for a classroom?", answer: "Yes. It works well for autumn writing prompts, reading blocks, vocabulary review, and clean-up transitions. For projector controls and a larger display, use the classroom timer pages." },
    ],
    relatedPaths: ["/classroom-timer-with-music", "/halloween-timer-with-music", "/timer/10-minutes-music"],
    lastModified: LAST_MODIFIED,
  },
  {
    id: "halloween-hub",
    path: "/halloween-timer-with-music",
    theme: "halloween",
    durationMinutes: 10,
    eyebrow: "Spooky season countdown",
    title: "Halloween Timer with Music",
    subtitle: "A moody countdown for classroom games, party rounds, and creative challenges",
    description: "Bring structure to Halloween activities with a high-contrast spooky interface, rain ambience, and a clear end signal. The default ten-minute block works for classroom games, drawing challenges, scavenger-hunt rounds, and party transitions.",
    metaDescription: "Free Halloween timer with music for classroom games, parties, drawing challenges, and spooky seasonal activities.",
    keywords: ["halloween timer with music", "spooky timer", "halloween classroom timer", "halloween countdown", "scary timer with music"],
    defaultSound: "rain",
    highlights: [
      { title: "Spooky, not distracting", description: "Rain ambience and a dark high-contrast theme set the mood without copyrighted songs or sudden sounds." },
      { title: "Party and classroom ready", description: "Use the countdown for game rounds, craft time, stations, or a timed costume challenge." },
      { title: "Clear finish", description: "The completion state is visually obvious, so a noisy room can see when the round ends." },
    ],
    activities: ["Halloween drawing challenge", "Classroom vocabulary game", "Costume or prop creation sprint", "Party scavenger-hunt round", "Pumpkin clean-up countdown"],
    faqs: [
      { question: "Does this Halloween timer play scary sounds?", answer: "It starts with steady rain ambience rather than jump scares, making it suitable for schools and younger users. You can change or mute the sound." },
      { question: "Which Halloween timer length should I choose?", answer: "Use ten minutes for quick games and stations, or fifteen minutes for crafts, reading, and more involved classroom challenges." },
      { question: "Can I use it on a projector?", answer: "Yes. The page is responsive and high contrast. For a dedicated fullscreen button and oversized display, open one of the classroom timer pages." },
    ],
    relatedPaths: ["/seasonal/halloween/10-minute-timer-with-music", "/seasonal/halloween/15-minute-timer-with-music", "/fall-timer-with-music"],
    lastModified: LAST_MODIFIED,
  },
  {
    id: "halloween-10",
    path: "/seasonal/halloween/10-minute-timer-with-music",
    theme: "halloween",
    durationMinutes: 10,
    eyebrow: "Quick spooky round",
    title: "10 Minute Halloween Timer with Music",
    subtitle: "Ten focused minutes for games, drawing, classroom stations, and party challenges",
    description: "A ten-minute Halloween countdown with rain ambience and a dramatic, readable display. Use it for a fast drawing prompt, station rotation, scavenger clue, or any spooky activity that needs a firm finish.",
    metaDescription: "Free 10 minute Halloween timer with music for classroom games, drawing prompts, stations, parties, and spooky challenges.",
    keywords: ["10 minute halloween timer with music", "10 minute spooky timer", "halloween classroom countdown", "halloween game timer"],
    defaultSound: "rain",
    highlights: [
      { title: "Exactly ten minutes", description: "The timer loads at 10:00 and resets to the same clean activity block." },
      { title: "School-safe atmosphere", description: "Rain and visual atmosphere create suspense without loud or frightening audio." },
      { title: "Fast activity prompts", description: "The page includes ideas sized specifically for a ten-minute round." },
    ],
    activities: ["Draw a friendly monster", "Solve one Halloween word puzzle", "Rotate to the next classroom station", "Find three scavenger-hunt clues", "Design a miniature costume concept"],
    faqs: [
      { question: "What can students complete in ten Halloween minutes?", answer: "A drawing prompt, a short vocabulary game, one classroom station, or a compact scavenger-hunt round all fit comfortably." },
      { question: "Will the timer reset to ten minutes?", answer: "Yes. Press Reset at any point to return to the full ten-minute duration." },
    ],
    relatedPaths: ["/halloween-timer-with-music", "/seasonal/halloween/15-minute-timer-with-music", "/classroom/10-minute-timer-with-music"],
    lastModified: LAST_MODIFIED,
    seasonalParams: { season: "halloween", slug: "10-minute-timer-with-music" },
  },
  {
    id: "halloween-15",
    path: "/seasonal/halloween/15-minute-timer-with-music",
    theme: "halloween",
    durationMinutes: 15,
    eyebrow: "Spooky creative block",
    title: "15 Minute Halloween Timer with Music",
    subtitle: "A longer Halloween countdown for crafts, reading, writing, and team games",
    description: "Fifteen atmospheric minutes give students and party guests enough time for a complete craft stage, spooky reading block, writing prompt, or team challenge. Rain ambience keeps the mood steady while the clear display keeps everyone on pace.",
    metaDescription: "Free 15 minute Halloween timer with music for crafts, reading, writing prompts, classroom activities, and party games.",
    keywords: ["15 minute halloween timer with music", "15 minute spooky timer", "halloween craft timer", "halloween classroom timer"],
    defaultSound: "rain",
    highlights: [
      { title: "Complete activity block", description: "Fifteen minutes supports setup, focused work, and a short wrap-up." },
      { title: "Readable across the room", description: "Large numerals and a strong contrast ratio suit projectors and group activities." },
      { title: "Calm suspense", description: "Steady rain creates Halloween atmosphere without competing with instructions or reading." },
    ],
    activities: ["Write a short spooky story", "Complete one stage of a Halloween craft", "Read a seasonal picture book", "Run a team trivia round", "Decorate a classroom station"],
    faqs: [
      { question: "Is fifteen minutes enough for a Halloween craft?", answer: "It is a good length for one clearly defined craft stage, such as cutting, decorating, or assembling. Break larger projects into multiple timed rounds." },
      { question: "Can I pause for instructions?", answer: "Yes. Pause the countdown while giving directions, then resume without losing the remaining time." },
    ],
    relatedPaths: ["/halloween-timer-with-music", "/seasonal/halloween/10-minute-timer-with-music", "/classroom/15-minute-timer-with-music"],
    lastModified: LAST_MODIFIED,
    seasonalParams: { season: "halloween", slug: "15-minute-timer-with-music" },
  },
  {
    id: "christmas-hub",
    path: "/christmas-timer-with-music",
    theme: "christmas",
    durationMinutes: 10,
    eyebrow: "Holiday focus countdown",
    title: "Christmas Timer with Music",
    subtitle: "A festive countdown for classroom activities, holiday planning, crafts, and cozy focus",
    description: "Add a clear finish to holiday activities with a warm festive interface and café ambience. Start with ten minutes for quick classroom games, gift planning, creative work, or a quiet reset during a busy season.",
    metaDescription: "Free Christmas timer with music for classroom activities, holiday crafts, gift planning, games, and cozy focus sessions.",
    keywords: ["christmas timer with music", "holiday timer", "christmas classroom timer", "festive countdown", "christmas countdown timer"],
    defaultSound: "cafe",
    highlights: [
      { title: "Warm festive atmosphere", description: "Evergreen, cranberry, and candlelight tones create a holiday mood without visual clutter." },
      { title: "Flexible activity length", description: "Choose ten, fifteen, or twenty-minute dedicated pages for common holiday activities." },
      { title: "Calm background sound", description: "Café ambience supports conversation and concentration without copyrighted holiday songs." },
    ],
    activities: ["Holiday classroom station", "Gift-list planning sprint", "Christmas craft stage", "Seasonal reading block", "End-of-day tidy and reset"],
    faqs: [
      { question: "Does this timer play Christmas songs?", answer: "It uses calm café ambience so it is safe to use without music licensing concerns. You can choose rain, ocean, white noise, or silent mode instead." },
      { question: "Which Christmas duration should I use?", answer: "Ten minutes works for games and quick tasks, fifteen for reading and crafts, and twenty for writing, projects, or longer classroom stations." },
      { question: "Will this URL work next Christmas?", answer: "Yes. The page is evergreen and will remain useful each holiday season rather than creating a separate page for every year." },
    ],
    relatedPaths: ["/seasonal/christmas/10-minute-timer-with-music", "/seasonal/christmas/15-minute-timer-with-music", "/seasonal/christmas/20-minute-timer-with-music"],
    lastModified: LAST_MODIFIED,
  },
  {
    id: "christmas-10",
    path: "/seasonal/christmas/10-minute-timer-with-music",
    theme: "christmas",
    durationMinutes: 10,
    eyebrow: "Quick holiday round",
    title: "10 Minute Christmas Timer with Music",
    subtitle: "A festive ten-minute block for games, stations, planning, and quick crafts",
    description: "Ten focused holiday minutes with café ambience and a clean festive countdown. It is sized for a classroom station, party game, gift-planning sprint, quick craft step, or end-of-day reset.",
    metaDescription: "Free 10 minute Christmas timer with music for classroom games, holiday stations, planning, crafts, and festive activities.",
    keywords: ["10 minute christmas timer with music", "10 minute holiday timer", "christmas classroom countdown", "festive game timer"],
    defaultSound: "cafe",
    highlights: [
      { title: "Ten-minute precision", description: "The page opens and resets at exactly 10:00 for predictable activity rounds." },
      { title: "Low-distraction sound", description: "Café ambience adds warmth while leaving room for instructions and conversation." },
      { title: "Ready-made ideas", description: "Activity prompts are intentionally scoped to finish within one ten-minute block." },
    ],
    activities: ["Complete one holiday classroom station", "Plan three thoughtful gifts", "Decorate a card", "Run a party guessing game", "Tidy and reset the activity table"],
    faqs: [
      { question: "Can this run a ten-minute Christmas game?", answer: "Yes. Start the timer when the round begins, pause if you need to explain a rule, and reset to return to the full ten minutes." },
      { question: "Is the sound suitable for school?", answer: "Yes. The default café ambience is steady and non-lyrical, and silent mode is always available." },
    ],
    relatedPaths: ["/christmas-timer-with-music", "/seasonal/christmas/15-minute-timer-with-music", "/classroom/10-minute-timer-with-music"],
    lastModified: LAST_MODIFIED,
    seasonalParams: { season: "christmas", slug: "10-minute-timer-with-music" },
  },
  {
    id: "christmas-15",
    path: "/seasonal/christmas/15-minute-timer-with-music",
    theme: "christmas",
    durationMinutes: 15,
    eyebrow: "Festive creative block",
    title: "15 Minute Christmas Timer with Music",
    subtitle: "Fifteen warm, focused minutes for reading, crafts, writing, and team activities",
    description: "A festive fifteen-minute countdown gives a class or family enough time for a complete reading block, craft stage, writing prompt, or team challenge. Café ambience supports a cozy atmosphere without distracting lyrics.",
    metaDescription: "Free 15 minute Christmas timer with music for holiday crafts, reading, writing, classroom work, and party activities.",
    keywords: ["15 minute christmas timer with music", "15 minute holiday timer", "christmas craft timer", "christmas classroom timer"],
    defaultSound: "cafe",
    highlights: [
      { title: "Full creative interval", description: "Fifteen minutes supports meaningful work while preserving a clear endpoint." },
      { title: "Cozy and readable", description: "The festive shell adds character while keeping the timer display dominant." },
      { title: "Pause for directions", description: "Stop the countdown during demonstrations and resume when everyone is ready." },
    ],
    activities: ["Read a holiday story", "Write a seasonal reflection", "Complete one craft stage", "Run a classroom team challenge", "Create and address a holiday card"],
    faqs: [
      { question: "Is fifteen minutes good for holiday reading?", answer: "Yes. It is enough time to settle into a story or complete a focused independent reading block without taking over the lesson." },
      { question: "Can I switch from café ambience?", answer: "Yes. Open the sound controls to choose rain, ocean waves, white noise, or silent mode." },
    ],
    relatedPaths: ["/christmas-timer-with-music", "/seasonal/christmas/10-minute-timer-with-music", "/seasonal/christmas/20-minute-timer-with-music"],
    lastModified: LAST_MODIFIED,
    seasonalParams: { season: "christmas", slug: "15-minute-timer-with-music" },
  },
  {
    id: "christmas-20",
    path: "/seasonal/christmas/20-minute-timer-with-music",
    theme: "christmas",
    durationMinutes: 20,
    eyebrow: "Holiday project block",
    title: "20 Minute Christmas Timer with Music",
    subtitle: "A complete holiday work period for projects, writing, crafts, and calm classroom focus",
    description: "Twenty minutes creates a substantial holiday project block with time to set up, work, and wrap up. The festive interface and café ambience make it useful for crafts, writing, classroom stations, gift planning, or a calm seasonal focus session.",
    metaDescription: "Free 20 minute Christmas timer with music for holiday projects, crafts, writing, classroom stations, and focused work.",
    keywords: ["20 minute christmas timer with music", "20 minute holiday timer", "christmas project timer", "christmas classroom timer"],
    defaultSound: "cafe",
    highlights: [
      { title: "Complete project window", description: "Twenty minutes accommodates setup, focused work, and a brief final tidy." },
      { title: "Visible pacing", description: "The large countdown helps groups judge whether to speed up or begin wrapping up." },
      { title: "Reusable every season", description: "Bookmark one evergreen page and return to it for each year’s activities." },
    ],
    activities: ["Complete a holiday writing prompt", "Build a small craft project", "Run an extended classroom station", "Plan and budget gifts", "Organize seasonal decorations"],
    faqs: [
      { question: "How should I structure a twenty-minute Christmas project?", answer: "Use the first three minutes for setup, fourteen minutes for focused work, and the final three minutes to finish, share, and clean the area." },
      { question: "Can groups see the timer from a distance?", answer: "The countdown uses large, high-contrast numerals. For a dedicated projector fullscreen mode, use the twenty-minute classroom timer." },
    ],
    relatedPaths: ["/christmas-timer-with-music", "/seasonal/christmas/15-minute-timer-with-music", "/classroom/20-minute-timer-with-music"],
    lastModified: LAST_MODIFIED,
    seasonalParams: { season: "christmas", slug: "20-minute-timer-with-music" },
  },
];

export function getScenePage(path: string): ScenePageConfig | undefined {
  return SCENE_PAGES.find((page) => page.path === path);
}

export function getScenePageByParams(season: string, slug: string): ScenePageConfig | undefined {
  return SCENE_PAGES.find((page) => page.seasonalParams?.season === season && page.seasonalParams.slug === slug);
}

export const SEASONAL_SCENE_PAGES = SCENE_PAGES.filter((page) => page.seasonalParams);

// Content registry — the single source of truth for every indexable /timer/[slug] URL.
// Static params, sitemap, related-timer links and the homepage preset cards all derive
// from this one list. Do NOT add a URL here until the page is ready to be published:
// adding an entry makes it statically generated and sitemapped immediately.
//
// Every published duration page must carry `scene` copy (intro + use cases + FAQ).
// That is what makes each page distinct instead of a template with a different number —
// the plan's 页面发布检查表 requires it before any new URL goes live.

export interface TimerSceneFAQ {
  question: string;
  answer: string;
}

export interface TimerScene {
  /** One-paragraph intro shown under the H1. Should absorb the duration's synonym
   *  variants (e.g. calm/calming/relaxing) so intent converges on this canonical page. */
  intro: string;
  /** Real, specific use cases for this duration. */
  useCases: string[];
  /** Scene-specific FAQ entries; the shared pause/offline questions stay appended. */
  faq?: TimerSceneFAQ[];
  /** Metadata overrides that absorb synonym keywords. Falls back to the template. */
  meta?: {
    description: string;
    keywords: string[];
  };
}

export interface TimerEntry {
  minutes: number;
  /** Real date the page content last meaningfully changed (ISO date, from git history). */
  lastModified: string;
  /** Short label shown on the homepage preset card. */
  description: string;
  /** Featured pages are linked from the homepage. Non-featured ones still exist but stay
   *  discoverable only via the sitemap and related-timer links. */
  featured: boolean;
  scene?: TimerScene;
}

export const TIMER_REGISTRY: TimerEntry[] = [
  { minutes: 1, lastModified: "2025-09-05", description: "Quick focus", featured: true },
  { minutes: 2, lastModified: "2025-09-05", description: "Short break", featured: true },
  {
    minutes: 3,
    lastModified: "2026-08-08",
    description: "Quick break",
    featured: true,
    scene: {
      intro:
        "A 3 minute timer with relaxing background music — perfect for micro-breaks between tasks, quick breathing exercises, or a fast brain break in class. Three minutes is long enough to reset, short enough not to lose momentum.",
      useCases: [
        "Quick breathing or mindfulness break",
        "Micro-task sprint between meetings (send that email, tidy your desk)",
        "Classroom transition or brain break between subjects",
        "Tea or coffee brewing timer",
        "Stretching between desk sessions",
      ],
      faq: [
        {
          question: "What can you do in 3 minutes?",
          answer:
            "A quick breathing exercise, a fast stretch, tidying your desk, sending that one email, or a classroom brain break between subjects. It's the perfect micro-break length.",
        },
        {
          question: "Can I use a 3 minute timer with the Pomodoro technique?",
          answer:
            "Not for a full focus block — that's 25 minutes. But 3 minutes is ideal as a short break between Pomodoro sessions or as a transition timer.",
        },
      ],
      meta: {
        description:
          "Start a free 3 minute timer with relaxing music. A quick, calming countdown for micro-breaks, breathing exercises, and classroom brain breaks.",
        keywords: [
          "3 minute timer with music",
          "3 minute relaxing timer",
          "3 minute calming timer",
          "three minute timer",
          "timer with music",
          "quick break timer",
        ],
      },
    },
  },
  {
    minutes: 5,
    lastModified: "2026-08-08",
    description: "Micro session",
    featured: true,
    scene: {
      intro:
        "A calming 5 minute timer with relaxing background music — ideal for short breaks, classroom transitions, or a quick reset between tasks. Long enough to actually relax, short enough to keep the day moving.",
      useCases: [
        "Short break between work blocks or study sessions",
        "Classroom transitions and activity switches",
        "Quick meditation or breathing reset",
        "Stretching or a brisk walk",
        "Tea or coffee pause before the next task",
      ],
      faq: [
        {
          question: "What is a 5 minute timer with music good for?",
          answer:
            "Short breaks, classroom transitions, quick meditations, and resets between tasks. Five minutes of calming music is enough to relax your mind without derailing your schedule.",
        },
        {
          question: "Is 5 minutes long enough for a relaxing break?",
          answer:
            "Yes — a 5 minute break with calming background music is the classic reset length. It's enough to lower your shoulders, breathe, and return refreshed.",
        },
      ],
      meta: {
        description:
          "Start a free 5 minute timer with relaxing music. A calming countdown for short breaks, classroom transitions, and quick meditation resets.",
        keywords: [
          "5 minute timer with music",
          "5 minute relaxing timer",
          "5 minute calming timer",
          "short break timer with music",
          "timer with music",
          "classroom transition timer",
        ],
      },
    },
  },
  { minutes: 6, lastModified: "2025-09-05", description: "Light focus", featured: true },
  {
    minutes: 7,
    lastModified: "2026-08-08",
    description: "Quick workout",
    featured: true,
    scene: {
      intro:
        "A 7 minute timer with relaxing background music — best known as the classic 7-minute workout length, but just as handy for a quick stretch, a mini meditation, or a fast reset between tasks. Seven minutes is short enough to squeeze in anywhere, long enough to feel the effect.",
      useCases: [
        "The classic 7-minute workout circuit",
        "Quick stretch or mobility reset at your desk",
        "Mini meditation or breathing break",
        "Fast tidy-up between tasks or meetings",
        "Brewing coffee or tea with a calm pause",
      ],
      faq: [
        {
          question: "What is the 7 minute workout?",
          answer:
            "The Scientific 7-Minute Workout is a famous 12-exercise circuit of short bursts — jumping jacks, wall sits, push-ups, and more — performed for about 7 minutes. A 7 minute timer with music is the perfect companion to time each round.",
        },
        {
          question: "Is 7 minutes long enough for a quick break?",
          answer:
            "Yes — 7 minutes with calming background music is plenty to stretch, breathe, or clear your desk and return to work feeling reset, without losing your focus.",
        },
      ],
      meta: {
        description:
          "Start a free 7 minute timer with relaxing music. Perfect for the classic 7-minute workout, quick stretches, and short focus breaks.",
        keywords: [
          "7 minute timer with music",
          "7 minute relaxing timer",
          "7 minute workout timer with music",
          "7 min timer",
          "7 minute calming timer",
          "timer with music",
        ],
      },
    },
  },
  { minutes: 8, lastModified: "2025-09-05", description: "Brief focus", featured: true },
  { minutes: 9, lastModified: "2025-09-05", description: "Calm focus", featured: true },
  {
    minutes: 10,
    lastModified: "2026-08-08",
    description: "Study sprint",
    featured: true,
    scene: {
      intro:
        "A relaxing 10 minute timer with calming background music — the most popular countdown for a short focus session, a meditation break, or a soothing study block. Gentle sounds that help you concentrate without distraction.",
      useCases: [
        "Short study sprints and reading breaks",
        "Meditation or breathing practice",
        "Calming down between high-energy tasks",
        "Light exercise warm-up or cooldown",
        "Writing a quick email or brainstorming",
      ],
      faq: [
        {
          question: "Why is a 10 minute timer with calming music so popular?",
          answer:
            "Ten minutes is short enough to commit to and long enough to get into a rhythm. Combined with relaxing music, it's the most versatile countdown for study, meditation, and gentle focus.",
        },
        {
          question: "Can I use a 10 minute timer for meditation?",
          answer:
            "Absolutely. A 10 minute meditation with calming background music is a perfect daily reset — long enough to settle your thoughts, short enough to fit into any schedule.",
        },
        {
          question: "Does the relaxing music keep playing the whole time?",
          answer:
            "Yes — the calm background sound loops for the full 10 minutes and stops when the countdown ends, with a clear alert so you always know when time is up.",
        },
      ],
      meta: {
        description:
          "Start a free 10 minute timer with relaxing music. A calming countdown with soothing background sounds for study, meditation, and short focus sessions.",
        keywords: [
          "10 minute timer with music",
          "10 minute relaxing timer",
          "10 minute calming timer",
          "calming music timer",
          "relaxing countdown timer",
          "10 min meditation timer with music",
          "timer with music",
        ],
      },
    },
  },
  {
    minutes: 12,
    lastModified: "2026-08-08",
    description: "Focus sprint",
    featured: true,
    scene: {
      intro:
        "A 12 minute timer with calming background music — the everyday sprint length from the 12 Week Year, and a great block for quick study bursts, lunch-break resets, or a short focused push. Twelve minutes is long enough to get real work done, short enough to repeat through your day.",
      useCases: [
        "Daily 12-minute focused review (the 12 Week Year rule)",
        "Lunch-break mental reset before the afternoon",
        "Quick study or reading sprint",
        "Short workout or mobility block",
        "Decluttering or single-task sprint",
      ],
      faq: [
        {
          question: "What is the 12 minute rule?",
          answer:
            "From the book The 12 Week Year: spend 12 minutes a day reviewing your goals and plan for the week. A 12 minute timer with calming music makes that daily review a focused, ritualized block.",
        },
        {
          question: "Is 12 minutes a good focus block?",
          answer:
            "Yes — 12 minutes is a short, repeatable sprint that fits between meetings and tasks. With relaxing music playing, you can make meaningful progress without the commitment of a longer session.",
        },
      ],
      meta: {
        description:
          "Start a free 12 minute timer with relaxing music. A calming countdown for daily reviews, quick study sprints, and short focused pushes.",
        keywords: [
          "12 minute timer with music",
          "12 minute relaxing timer",
          "12 minute calming timer",
          "12 min focus timer",
          "timer with music",
        ],
      },
    },
  },
  {
    minutes: 15,
    lastModified: "2026-08-08",
    description: "Work block",
    featured: true,
    scene: {
      intro:
        "A 15 minute timer with relaxing music for focused task blocks, meditation, or daily practice. Fifteen minutes is the sweet spot for deep work sprints, writing sessions, or a proper mindfulness break.",
      useCases: [
        "Focused task blocks and time-boxing",
        "Meditation or mindfulness sessions",
        "Daily practice — instrument, language, or vocab drills",
        "Writing sprints and drafting",
        "Yoga, stretching, or mobility work",
      ],
      faq: [
        {
          question: "What can you accomplish in a 15 minute timer?",
          answer:
            "A focused task block, a meditation session, a practice drill, or a writing sprint. Fifteen minutes with relaxing music is the ideal unit for meaningful progress in a single sitting.",
        },
        {
          question: "Is a 15 minute timer good for meditation?",
          answer:
            "Yes — 15 minutes is a classic meditation length. Pair it with calming background music and you have a complete mindfulness session that fits before work or at the end of the day.",
        },
      ],
      meta: {
        description:
          "Start a free 15 minute timer with relaxing music. A calming countdown for focused task blocks, meditation, writing sprints, and daily practice.",
        keywords: [
          "15 minute timer with music",
          "15 minute relaxing timer",
          "15 minute calming timer",
          "15 min focus timer",
          "meditation timer with music",
          "timer with music",
        ],
      },
    },
  },
  {
    minutes: 20,
    lastModified: "2026-08-08",
    description: "Calming music",
    featured: true,
    scene: {
      intro:
        "A 20 minute timer with calming background music for deep focus, reading, or practice sessions. Twenty minutes of uninterrupted work with relaxing sounds — enough to make real progress, short enough to keep your energy high.",
      useCases: [
        "Deep focus blocks and deep work",
        "Reading time and study sessions",
        "Music or instrument practice",
        "Exercise sets or a quick workout",
        "Journaling or planning",
      ],
      faq: [
        {
          question: "What is a 20 minute timer with music best for?",
          answer:
            "Deep focus blocks, reading, practice, and study. Twenty minutes with calming background music is long enough for real progress without risking burnout.",
        },
        {
          question: "Is 20 minutes a good study or reading block?",
          answer:
            "Yes — 20 minutes is an excellent reading or study block length. With relaxing music playing, you can stay in flow, and the clear end alert keeps you on schedule.",
        },
      ],
      meta: {
        description:
          "Start a free 20 minute timer with calming music. A relaxing countdown for deep focus, reading, practice, and study sessions.",
        keywords: [
          "20 minute timer with music",
          "20 minute relaxing timer",
          "20 minute calming timer",
          "20 min focus timer",
          "reading timer with music",
          "timer with music",
        ],
      },
    },
  },
  { minutes: 25, lastModified: "2025-09-05", description: "Pomodoro", featured: true },
  { minutes: 30, lastModified: "2025-09-05", description: "Extended focus", featured: true },
  { minutes: 35, lastModified: "2025-09-05", description: "Long session", featured: true },
  // Existing pages, sitemapped since launch — kept indexable, not promoted to the homepage.
  { minutes: 45, lastModified: "2025-09-05", description: "Extended session", featured: false },
  { minutes: 60, lastModified: "2025-09-05", description: "Deep work block", featured: false },
  { minutes: 90, lastModified: "2025-09-05", description: "Long focus", featured: false },
  { minutes: 120, lastModified: "2025-09-05", description: "Extended focus", featured: false },
];

export const TIMER_MINUTES = TIMER_REGISTRY.map((entry) => entry.minutes);

export const FEATURED_TIMERS = TIMER_REGISTRY.filter((entry) => entry.featured);

export function slugFor(minutes: number): string {
  return `${minutes}-minutes-music`;
}

/** Parse a /timer/[slug] and return the minutes only if it is registry-approved. */
export function minutesFromSlug(slug: string): number | null {
  const match = slug.match(/^(\d+)-minutes-music$/);
  if (!match) return null;
  const minutes = Number.parseInt(match[1], 10);
  return TIMER_REGISTRY.some((entry) => entry.minutes === minutes) ? minutes : null;
}

export function lastModifiedFor(minutes: number): string {
  return (
    TIMER_REGISTRY.find((entry) => entry.minutes === minutes)?.lastModified ?? "2025-09-05"
  );
}

/** The `count` registered durations closest to `current`, plus the two ends of the
 *  range, in ascending order. Always surfacing the extremes keeps the link graph
 *  connected: edge durations (1 and 120) have no neighbors beyond them, so without
 *  this they would only ever be reachable from one side. */
export function getRelatedTimers(current: number, count = 4): number[] {
  const nearest = TIMER_REGISTRY.filter((entry) => entry.minutes !== current)
    .sort((a, b) => Math.abs(a.minutes - current) - Math.abs(b.minutes - current))
    .slice(0, count)
    .map((entry) => entry.minutes);

  const [minMinutes, maxMinutes] = [TIMER_MINUTES[0], TIMER_MINUTES[TIMER_MINUTES.length - 1]];
  for (const bound of [minMinutes, maxMinutes]) {
    if (bound !== current && !nearest.includes(bound)) nearest.push(bound);
  }

  return nearest.sort((a, b) => a - b);
}

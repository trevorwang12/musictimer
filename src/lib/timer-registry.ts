export interface TimerSceneFAQ {
  question: string;
  answer: string;
}

export interface TimerScene {
  intro: string;
  useCases: string[];
  faq: TimerSceneFAQ[];
  meta: {
    description: string;
    keywords: string[];
  };
}

export interface TimerEntry {
  minutes: number;
  lastModified: string;
  description: string;
  featured: boolean;
  scene: TimerScene;
}

interface TimerSeed {
  minutes: number;
  description: string;
  featured?: boolean;
  intro: string;
  metaDescription: string;
  useCases: string[];
  question: string;
  answer: string;
  extraKeywords?: string[];
}

const CONTENT_DATE = "2026-08-09";

function createEntry(seed: TimerSeed): TimerEntry {
  return {
    minutes: seed.minutes,
    lastModified: CONTENT_DATE,
    description: seed.description,
    featured: seed.featured ?? seed.minutes <= 20,
    scene: {
      intro: seed.intro,
      useCases: seed.useCases,
      faq: [{ question: seed.question, answer: seed.answer }],
      meta: {
        description: seed.metaDescription,
        keywords: [
          `${seed.minutes} minute timer with music`,
          `${seed.minutes} minute relaxing timer`,
          `${seed.minutes} minute calming timer`,
          `${seed.minutes} min timer with music`,
          "timer with music",
          ...(seed.extraKeywords ?? []),
        ],
      },
    },
  };
}

const TIMER_SEEDS: TimerSeed[] = [
  {
    minutes: 1,
    description: "Quick reset",
    intro: "A one minute timer with gentle background sound for the smallest useful reset. Use sixty focused seconds to breathe, finish a tiny task, hold a stretch, or create a clean transition without breaking your momentum.",
    metaDescription: "Start a free 1 minute timer with relaxing music for breathing, quick tasks, stretches, and one-minute resets.",
    useCases: ["One-minute breathing reset", "Fast desk or room tidy", "Holding a stretch safely", "Classroom attention signal", "Quick speaking or rehearsal drill"],
    question: "What can I do with a one minute timer?",
    answer: "One minute is ideal for a breathing reset, a quick stretch, a tiny tidy-up, or a short classroom transition. The music gives the minute a clear beginning and end.",
    extraKeywords: ["one minute timer with music", "60 second timer with music"],
  },
  {
    minutes: 2,
    description: "Short break",
    intro: "A two minute timer with calming sound for quick routines that deserve a real boundary. It matches the recommended tooth-brushing time and works equally well for breathing, mobility, or a fast review before moving on.",
    metaDescription: "Start a free 2 minute timer with music for brushing teeth, breathing exercises, quick reviews, and short breaks.",
    useCases: ["Two-minute tooth brushing", "Breathing or grounding exercise", "Flashcard review", "Quick classroom transition", "Mobility between work blocks"],
    question: "Why use a two minute timer with music?",
    answer: "Two minutes is long enough for a complete micro-routine without feeling like a commitment. It is especially useful for brushing, breathing, and fast review sessions.",
    extraKeywords: ["two minute timer with music", "2 minute brushing timer"],
  },
  {
    minutes: 3,
    description: "Brain break",
    intro: "A three minute timer with relaxing background music for micro-breaks, quick breathing exercises, and classroom brain breaks. Three minutes is long enough to reset and short enough to keep the day moving.",
    metaDescription: "Start a free 3 minute timer with relaxing music for micro-breaks, breathing exercises, and classroom brain breaks.",
    useCases: ["Classroom brain break", "Short breathing practice", "Tea brewing timer", "Desk reset between meetings", "Three-minute speaking practice"],
    question: "What can you do in three minutes?",
    answer: "You can complete a short breathing exercise, stretch, tidy your desk, brew tea, or run a classroom brain break. It is a practical transition length.",
    extraKeywords: ["three minute timer with music", "3 minute brain break timer"],
  },
  {
    minutes: 4,
    description: "Box breathing",
    intro: "A four minute timer with calm background sound built for one complete box-breathing cycle session, a short mobility routine, or a focused clean-up sprint. The compact block makes it easy to begin immediately.",
    metaDescription: "Start a free 4 minute timer with relaxing music for box breathing, mobility, classroom transitions, and quick tasks.",
    useCases: ["Four-minute box breathing", "Quick mobility flow", "Classroom clean-up challenge", "Flashcard sprint", "Coffee or tea steeping"],
    question: "Is four minutes enough for box breathing?",
    answer: "Yes. Four minutes lets you repeat several slow four-count box-breathing rounds and finish with a calmer, more deliberate pace.",
    extraKeywords: ["four minute timer with music", "4 minute breathing timer"],
  },
  {
    minutes: 5,
    description: "Micro session",
    intro: "A calming five minute timer with relaxing background music for short breaks, classroom transitions, and quick resets. It is long enough to step away properly and short enough to protect your schedule.",
    metaDescription: "Start a free 5 minute timer with relaxing music for short breaks, classroom transitions, and quick meditation resets.",
    useCases: ["Short break between work blocks", "Classroom activity transition", "Quick meditation", "Stretch or brisk walk", "Five-minute journal entry"],
    question: "Is five minutes long enough for a useful break?",
    answer: "Yes. Five minutes gives you time to move, breathe, and change context without losing the focus you built during the previous work block.",
    extraKeywords: ["five minute timer with music", "5 minute classroom timer"],
  },
  {
    minutes: 6,
    description: "Light focus",
    intro: "A six minute timer with soothing background sound for a compact reading sprint, vocabulary review, or mobility break. Six minutes creates enough space to settle into a task while remaining easy to repeat.",
    metaDescription: "Start a free 6 minute timer with calming music for reading, vocabulary practice, stretches, and light focus sessions.",
    useCases: ["Vocabulary or language drill", "Short reading sprint", "Desk mobility sequence", "Inbox triage", "Classroom partner discussion"],
    question: "What is a six minute focus sprint good for?",
    answer: "Six minutes works well for one clearly defined activity such as reviewing vocabulary, reading a few pages, or clearing the most urgent messages.",
  },
  {
    minutes: 7,
    description: "Quick workout",
    intro: "A seven minute timer with music for the classic seven-minute workout, a quick stretch, or a focused reset between tasks. Seven minutes fits almost anywhere while still feeling like a complete session.",
    metaDescription: "Start a free 7 minute timer with music for the classic seven-minute workout, quick stretches, and short focus breaks.",
    useCases: ["Classic seven-minute workout", "Desk stretch and mobility", "Mini meditation", "Fast tidy-up", "Short idea-generation sprint"],
    question: "Can I use this for the seven-minute workout?",
    answer: "Yes. Start the timer with an energizing sound, follow your exercise circuit, and use the visible countdown to pace the complete seven-minute session.",
    extraKeywords: ["seven minute timer with music", "7 minute workout timer"],
  },
  {
    minutes: 8,
    description: "Brief focus",
    intro: "An eight minute timer with calm music for a compact mindfulness practice, an effective warm-up, or a focused review. It offers more breathing room than a micro-break without turning into a long session.",
    metaDescription: "Start a free 8 minute timer with relaxing music for mindfulness, warm-ups, study reviews, and short focused tasks.",
    useCases: ["Guided or silent mindfulness", "Workout warm-up", "Study-note review", "Free-writing sprint", "Classroom small-group task"],
    question: "Is eight minutes a good meditation length?",
    answer: "Eight minutes is an approachable daily meditation length. It gives your breathing time to settle while remaining easy to fit into a morning or work break.",
  },
  {
    minutes: 9,
    description: "Calm focus",
    intro: "A nine minute timer with relaxing audio for a measured focus sprint, a complete stretch sequence, or a calm transition. The unusual length is useful when ten minutes feels slightly too long for the space available.",
    metaDescription: "Start a free 9 minute timer with calming music for focus sprints, stretching, classroom work, and mindful breaks.",
    useCases: ["Nine-minute focus sprint", "Full-body stretch", "Mindful break", "Classroom response task", "Quick planning session"],
    question: "Why choose a nine minute timer instead of ten?",
    answer: "Nine minutes leaves a one-minute buffer inside a ten-minute calendar slot, giving you time to save work, reset the room, or prepare for what comes next.",
  },
  {
    minutes: 10,
    description: "Study sprint",
    intro: "A relaxing ten minute timer with calming background music for a study sprint, meditation break, or soothing focus block. Ten minutes is short enough to start now and long enough to build real momentum.",
    metaDescription: "Start a free 10 minute timer with relaxing music for study, meditation, classroom work, and short focus sessions.",
    useCases: ["Short study sprint", "Meditation or breathing practice", "Light warm-up or cooldown", "Writing and brainstorming", "Independent classroom work"],
    question: "Why is a ten minute timer so useful?",
    answer: "Ten minutes is easy to commit to and long enough to enter a productive rhythm. It works for study, exercise, meditation, and structured classroom work.",
    extraKeywords: ["ten minute timer with music", "10 minute meditation timer"],
  },
  {
    minutes: 11,
    description: "Creative warm-up",
    intro: "An eleven minute timer with gentle music for creative warm-ups and focused first drafts. The extra minute beyond a standard ten-minute block gives you room to begin, settle, and finish a complete thought.",
    metaDescription: "Start a free 11 minute timer with music for creative warm-ups, first drafts, study, and focused task sprints.",
    useCases: ["Creative writing warm-up", "Sketching or ideation", "Quick lesson review", "Mobility routine", "Single-task inbox session"],
    question: "What makes an eleven minute sprint effective?",
    answer: "Eleven minutes is deliberately specific, which helps turn an open-ended creative task into a small experiment with a firm stopping point.",
  },
  {
    minutes: 12,
    description: "Daily review",
    intro: "A twelve minute timer with calming background music for a daily goal review, quick study burst, or short focused push. It is long enough for meaningful progress and compact enough to repeat throughout the day.",
    metaDescription: "Start a free 12 minute timer with relaxing music for daily reviews, study sprints, workouts, and focused tasks.",
    useCases: ["Daily goal and plan review", "Reading or study sprint", "Short bodyweight workout", "Decluttering one small area", "Lunch-break mental reset"],
    question: "Is twelve minutes a good focus block?",
    answer: "Yes. Twelve minutes creates a clear, repeatable unit for reviewing goals or making progress between meetings without requiring a full Pomodoro session.",
  },
  {
    minutes: 13,
    description: "Momentum block",
    intro: "A thirteen minute timer with ambient sound for breaking through procrastination. It is a distinctive, low-pressure commitment that gives you enough time to move a task forward without promising an entire work session.",
    metaDescription: "Start a free 13 minute timer with relaxing music for momentum, study, planning, and quick focused work.",
    useCases: ["Procrastination-breaking start", "Focused reading", "Kitchen or room reset", "Short yoga flow", "Rapid research pass"],
    question: "Why use a thirteen minute timer?",
    answer: "A specific thirteen-minute promise feels smaller than a conventional work block, making it easier to begin a task you have been postponing.",
  },
  {
    minutes: 14,
    description: "Two-part sprint",
    intro: "A fourteen minute timer with music for a balanced two-part sprint: seven minutes to create and seven minutes to review. It also fits short workouts, language practice, and classroom partner tasks.",
    metaDescription: "Start a free 14 minute timer with music for two-part work sprints, language practice, workouts, and classroom tasks.",
    useCases: ["Seven minutes create, seven minutes review", "Language speaking practice", "Short strength circuit", "Classroom partner task", "Planning and prioritization"],
    question: "How can I structure a fourteen minute session?",
    answer: "Split it into two seven-minute halves: use the first to produce without editing and the second to review, correct, or organize what you made.",
  },
  {
    minutes: 15,
    description: "Work block",
    intro: "A fifteen minute timer with relaxing music for focused task blocks, meditation, writing, and daily practice. Fifteen minutes is substantial enough for visible progress without creating mental resistance.",
    metaDescription: "Start a free 15 minute timer with relaxing music for focused work, meditation, writing, and daily practice.",
    useCases: ["Focused task block", "Meditation session", "Instrument or language practice", "Writing sprint", "Yoga and mobility"],
    question: "What can I accomplish in fifteen minutes?",
    answer: "You can draft a short section, complete a meditation, practice a skill, or finish a clearly scoped work task. The fixed endpoint helps you stay decisive.",
  },
  {
    minutes: 16,
    description: "Study interval",
    intro: "A sixteen minute timer with calm audio for one concentrated study interval, a steady cardio set, or a focused household task. It leaves useful buffer inside a twenty-minute calendar window.",
    metaDescription: "Start a free 16 minute timer with calming music for study intervals, cardio, household tasks, and quiet work.",
    useCases: ["Study interval with note-taking", "Steady cardio set", "Focused household task", "Reading assignment", "Quiet classroom practice"],
    question: "Why use a sixteen minute timer?",
    answer: "Sixteen minutes leaves four minutes inside a twenty-minute slot for setup and wrap-up, making it useful for tightly scheduled study or classroom activities.",
  },
  {
    minutes: 17,
    description: "Attention reset",
    intro: "A seventeen minute timer with gentle background sound for rebuilding attention after an interruption. The uncommon length makes the session feel intentional and works well for reading, revision, or a compact workout.",
    metaDescription: "Start a free 17 minute timer with relaxing music for attention resets, reading, revision, and compact workouts.",
    useCases: ["Return-to-focus block", "Reading and annotation", "Draft revision", "Compact workout", "Classroom silent work"],
    question: "Can seventeen minutes help rebuild focus?",
    answer: "Yes. It is long enough to re-enter a task after an interruption while remaining short enough to start without waiting for a perfect schedule opening.",
  },
  {
    minutes: 18,
    description: "Pomodoro alternative",
    intro: "An eighteen minute timer with relaxing music for people who want a shorter alternative to a twenty-five minute Pomodoro. It supports focused study, exercise, or creative work while protecting energy.",
    metaDescription: "Start a free 18 minute timer with music for shorter Pomodoro-style focus, study, exercise, and creative work.",
    useCases: ["Short Pomodoro-style focus", "Exam question practice", "Bodyweight workout", "Creative drafting", "Guided relaxation"],
    question: "Is eighteen minutes a good Pomodoro alternative?",
    answer: "Yes. If twenty-five minutes feels too long, an eighteen-minute focus block still gives you time to settle into deep work with less fatigue.",
  },
  {
    minutes: 20,
    description: "Deep focus",
    intro: "A twenty minute timer with calming background music for deep focus, reading, practice, and study. Twenty uninterrupted minutes is enough for meaningful progress while keeping energy high.",
    metaDescription: "Start a free 20 minute timer with calming music for deep focus, reading, practice, workouts, and study.",
    useCases: ["Deep focus block", "Reading or study session", "Instrument practice", "Quick workout", "Journaling and planning"],
    question: "Is twenty minutes a good study block?",
    answer: "Yes. Twenty minutes supports sustained concentration without demanding a long commitment, making it effective for reading, practice, and revision.",
  },
  {
    minutes: 25,
    description: "Pomodoro",
    featured: true,
    intro: "A twenty-five minute timer with ambient music for the classic Pomodoro work interval. Commit to one task, let the background sound mask distractions, and stop cleanly when the session ends.",
    metaDescription: "Start a free 25 minute timer with music for a classic Pomodoro focus session, study, writing, and deep work.",
    useCases: ["Classic Pomodoro work interval", "Essay or report drafting", "Exam revision", "Coding focus block", "Administrative work batch"],
    question: "Is twenty-five minutes the standard Pomodoro length?",
    answer: "Yes. The classic technique uses twenty-five minutes of focused work followed by a five-minute break. Use the dedicated Pomodoro page for automatic work and break cycles.",
    extraKeywords: ["25 minute pomodoro timer with music"],
  },
  {
    minutes: 30,
    description: "Extended focus",
    featured: true,
    intro: "A thirty minute timer with relaxing music for extended focus, workouts, reading, or a complete classroom activity. Half an hour gives you time to enter flow and finish a meaningful unit of work.",
    metaDescription: "Start a free 30 minute timer with relaxing music for extended focus, workouts, reading, and classroom activities.",
    useCases: ["Extended focus session", "Complete home workout", "Reading block", "Classroom activity", "Meal preparation stage"],
    question: "What is a thirty minute timer best for?",
    answer: "Thirty minutes suits tasks that need setup and sustained attention, such as a workout, a chapter of reading, or a complete classroom work period.",
  },
  {
    minutes: 35,
    description: "Long session",
    featured: false,
    intro: "A thirty-five minute timer with calm sound for a substantial work block that still leaves recovery time inside an hour. It is useful for lessons, practice sessions, and detailed project work.",
    metaDescription: "Start a free 35 minute timer with calming music for lessons, practice, project work, and longer focus sessions.",
    useCases: ["Detailed project work", "Practice or rehearsal", "Lesson activity", "Strength workout", "Reading and note-taking"],
    question: "How should I use a thirty-five minute focus block?",
    answer: "Choose one substantial outcome, work for the full thirty-five minutes, then use the remaining part of the hour to review and take a proper break.",
  },
  {
    minutes: 40,
    description: "Class period",
    featured: true,
    intro: "A forty minute timer with background music for a standard class period, focused study block, or structured training session. The long visible countdown helps pace several stages without constant clock checking.",
    metaDescription: "Start a free 40 minute timer with music for class periods, study blocks, training sessions, and focused project work.",
    useCases: ["Standard classroom period", "Focused study block", "Structured training session", "Project milestone", "Long-form reading"],
    question: "Can I use a forty minute timer for a class period?",
    answer: "Yes. The countdown makes the remaining time visible throughout the lesson and helps teachers reserve the final minutes for review and clean-up.",
    extraKeywords: ["40 minute classroom timer with music"],
  },
  {
    minutes: 45,
    description: "Deep work block",
    featured: true,
    intro: "A forty-five minute timer with ambient music for deep work, a full lesson segment, or sustained practice. It is long enough to reach flow while leaving a fifteen-minute break inside the hour.",
    metaDescription: "Start a free 45 minute timer with relaxing music for deep work, study, classroom lessons, and sustained practice.",
    useCases: ["Deep work interval", "Lesson or workshop segment", "Focused study", "Music practice", "Endurance workout"],
    question: "Is forty-five minutes a good deep work interval?",
    answer: "Yes. Forty-five minutes supports sustained concentration and naturally pairs with a fifteen-minute recovery and planning period.",
  },
  {
    minutes: 60,
    description: "One-hour focus",
    featured: true,
    intro: "A one hour timer with calming background sound for deep work, study, practice, and long-form creative sessions. The display switches to an hour format so the full block is always easy to read.",
    metaDescription: "Start a free 1 hour timer with music for deep work, study, practice, creative projects, and long focus sessions.",
    useCases: ["One-hour deep work session", "Exam study block", "Creative project", "Instrument practice", "Workout or yoga class"],
    question: "Is one hour too long for focused work?",
    answer: "An hour works well for experienced focus sessions. Remove distractions first, keep water nearby, and take a real movement break when the timer ends.",
    extraKeywords: ["1 hour timer with music", "60 minute timer with music"],
  },
  {
    minutes: 90,
    description: "Ultradian cycle",
    featured: false,
    intro: "A ninety minute timer with unobtrusive background sound for an ultradian work cycle, a long class, or a complete creative session. Use it when a task needs uninterrupted depth rather than quick sprints.",
    metaDescription: "Start a free 90 minute timer with relaxing music for ultradian focus cycles, long study sessions, workshops, and creative work.",
    useCases: ["Ultradian deep work cycle", "Long study session", "Workshop or seminar", "Feature-length practice", "Creative production block"],
    question: "What is a ninety minute ultradian work cycle?",
    answer: "Many people organize demanding work into roughly ninety-minute cycles followed by a substantial break. The fixed boundary helps protect both depth and recovery.",
  },
  {
    minutes: 120,
    description: "Extended project",
    featured: false,
    intro: "A two hour timer with steady ambient sound for workshops, exams, studio sessions, and complex project work. Use the visible countdown to pace milestones and schedule a short movement break halfway through.",
    metaDescription: "Start a free 2 hour timer with music for workshops, exams, studio sessions, and extended project work.",
    useCases: ["Workshop or training block", "Practice exam", "Studio or maker session", "Complex project milestone", "Long reading assignment"],
    question: "How should I pace a two hour timer?",
    answer: "Set a midpoint goal before starting, take a brief standing or water break around sixty minutes, and reserve the final ten minutes for review and clean-up.",
    extraKeywords: ["2 hour timer with music", "120 minute timer with music"],
  },
];

export const TIMER_REGISTRY: TimerEntry[] = TIMER_SEEDS.map(createEntry);
export const TIMER_MINUTES = TIMER_REGISTRY.map((entry) => entry.minutes);
export const FEATURED_TIMERS = TIMER_REGISTRY.filter((entry) => entry.featured);

export function slugFor(minutes: number): string {
  return `${minutes}-minutes-music`;
}

export function getTimerEntry(minutes: number): TimerEntry | undefined {
  return TIMER_REGISTRY.find((entry) => entry.minutes === minutes);
}

export function minutesFromSlug(slug: string): number | null {
  const match = slug.match(/^(\d+)-minutes-music$/);
  if (!match) return null;
  const minutes = Number.parseInt(match[1], 10);
  return getTimerEntry(minutes) ? minutes : null;
}

export function lastModifiedFor(minutes: number): string {
  return getTimerEntry(minutes)?.lastModified ?? CONTENT_DATE;
}

export function getRelatedTimers(current: number, count = 6): number[] {
  return TIMER_REGISTRY.filter((entry) => entry.minutes !== current)
    .sort((a, b) => {
      const distance = Math.abs(a.minutes - current) - Math.abs(b.minutes - current);
      return distance || a.minutes - b.minutes;
    })
    .slice(0, count)
    .map((entry) => entry.minutes)
    .sort((a, b) => a - b);
}

export interface ClassroomPageConfig {
  minutes: number;
  slug: string;
  path: string;
  title: string;
  subtitle: string;
  description: string;
  metaDescription: string;
  keywords: string[];
  activityLabel: string;
  pacing: { label: string; minutes: string; description: string }[];
  useCases: string[];
  faqs: { question: string; answer: string }[];
  lastModified: string;
}

const LAST_MODIFIED = "2026-08-09";

export const CLASSROOM_PAGES: ClassroomPageConfig[] = [
  {
    minutes: 5,
    slug: "5-minute-timer-with-music",
    path: "/classroom/5-minute-timer-with-music",
    title: "5 Minute Classroom Timer with Music",
    subtitle: "A fast, projector-friendly countdown for transitions, clean-up, and quick tasks",
    description: "Five minutes is the classroom utility block: enough time to move between activities, finish a short response, clean a station, or take a real brain break. The oversized display, progress bar, fullscreen mode, and calm sound keep the whole room on pace.",
    metaDescription: "Free 5 minute classroom timer with music, fullscreen display, calming sounds, and clear end reminder for teachers.",
    keywords: ["5 minute timer with music for classroom", "5 minute classroom timer", "teacher transition timer", "classroom countdown with music"],
    activityLabel: "Quick task",
    pacing: [
      { label: "Explain", minutes: "0:30", description: "State one clear outcome before the countdown begins." },
      { label: "Work", minutes: "4:00", description: "Students complete the task while watching the progress bar." },
      { label: "Finish", minutes: "0:30", description: "Save, tidy, or prepare to transition." },
    ],
    useCases: ["Move between stations", "Clean desks and shared materials", "Complete an exit ticket", "Take a movement brain break", "Discuss one prompt with a partner"],
    faqs: [
      { question: "What classroom activities fit into five minutes?", answer: "Transitions, exit tickets, quick partner talk, clean-up, vocabulary review, and movement breaks all fit well inside a five-minute block." },
      { question: "Can students read the timer from the back of the room?", answer: "Yes. The classroom timer uses oversized numerals and a full-width progress bar, and the Fullscreen button removes surrounding page content." },
    ],
    lastModified: LAST_MODIFIED,
  },
  {
    minutes: 10,
    slug: "10-minute-timer-with-music",
    path: "/classroom/10-minute-timer-with-music",
    title: "10 Minute Classroom Timer with Music",
    subtitle: "A focused classroom block for independent work, stations, writing, and discussion",
    description: "Ten minutes gives students enough time to settle into independent work without losing urgency. Use the fullscreen display for a station rotation, short writing response, vocabulary practice, reading, or a focused partner task.",
    metaDescription: "Free 10 minute classroom timer with music for independent work, stations, writing, reading, and teacher-led activities.",
    keywords: ["10 minute timer with music for classroom", "10 minute classroom timer", "independent work timer", "teacher timer with music"],
    activityLabel: "Independent work",
    pacing: [
      { label: "Launch", minutes: "1:00", description: "Confirm materials, outcome, and voice level." },
      { label: "Focus", minutes: "8:00", description: "Students work independently or in pairs." },
      { label: "Close", minutes: "1:00", description: "Finish the current thought and prepare to share." },
    ],
    useCases: ["Independent writing response", "Vocabulary or flashcard practice", "Classroom station rotation", "Silent reading sprint", "Small-group problem solving"],
    faqs: [
      { question: "Is ten minutes enough for independent work?", answer: "It is ideal for one clearly scoped outcome, such as a paragraph, a set of practice questions, or one classroom station." },
      { question: "Can I pause the timer to answer a question?", answer: "Yes. Pause for clarification or instruction, then resume with the exact remaining time." },
    ],
    lastModified: LAST_MODIFIED,
  },
  {
    minutes: 15,
    slug: "15-minute-timer-with-music",
    path: "/classroom/15-minute-timer-with-music",
    title: "15 Minute Classroom Timer with Music",
    subtitle: "A complete reading, writing, practice, or classroom activity interval",
    description: "Fifteen minutes supports a meaningful classroom activity while preserving a clear finish. It is a strong length for sustained reading, written practice, a craft stage, collaborative problem solving, or a compact lesson task.",
    metaDescription: "Free 15 minute classroom timer with music for reading, writing, practice, crafts, and collaborative classroom work.",
    keywords: ["15 minute timer with music for classroom", "15 minute classroom timer", "reading timer for class", "teacher timer with music"],
    activityLabel: "Reading time",
    pacing: [
      { label: "Set up", minutes: "2:00", description: "Open materials and model the first step." },
      { label: "Sustain", minutes: "11:00", description: "Protect a quiet, uninterrupted work interval." },
      { label: "Reflect", minutes: "2:00", description: "Capture learning and return materials." },
    ],
    useCases: ["Sustained silent reading", "Paragraph or journal writing", "Hands-on craft stage", "Collaborative problem set", "Language or instrument practice"],
    faqs: [
      { question: "How can I pace a fifteen-minute classroom task?", answer: "Reserve about two minutes for setup, eleven minutes for focused work, and two minutes for reflection and clean-up." },
      { question: "Which sound is best for reading time?", answer: "Rain or white noise usually works well because both are steady and contain no lyrics. Silent mode is available when the room is already quiet." },
    ],
    lastModified: LAST_MODIFIED,
  },
  {
    minutes: 20,
    slug: "20-minute-timer-with-music",
    path: "/classroom/20-minute-timer-with-music",
    title: "20 Minute Classroom Timer with Music",
    subtitle: "A structured work period for tests, writing, projects, and deeper practice",
    description: "Twenty minutes gives a class time to enter real concentration. The fullscreen countdown helps pace a quiz section, extended writing response, project milestone, lab stage, or guided independent practice without repeated time reminders.",
    metaDescription: "Free 20 minute classroom timer with music for tests, writing, projects, lab work, and focused independent practice.",
    keywords: ["20 minute timer with music for classroom", "20 minute classroom timer", "test timer for teachers", "classroom work timer"],
    activityLabel: "Test or writing",
    pacing: [
      { label: "Prepare", minutes: "2:00", description: "Read directions and organize materials." },
      { label: "Work", minutes: "15:00", description: "Maintain the main concentration interval." },
      { label: "Review", minutes: "3:00", description: "Check work, submit, and reset the space." },
    ],
    useCases: ["Quiz or test section", "Extended writing response", "Project milestone", "Lab or maker activity stage", "Focused independent practice"],
    faqs: [
      { question: "Can I use this as a test timer?", answer: "Yes. The large display and visible progress help students pace a twenty-minute test section. Choose silent mode if background sound is not appropriate." },
      { question: "Does fullscreen keep the timer controls available?", answer: "Yes. Start, pause, reset, sound, and fullscreen controls remain available inside the dedicated classroom display." },
    ],
    lastModified: LAST_MODIFIED,
  },
];

export function getClassroomPage(slug: string): ClassroomPageConfig | undefined {
  return CLASSROOM_PAGES.find((page) => page.slug === slug);
}

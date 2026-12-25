import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  ListChecks,
  Maximize2,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
  Volume2,
} from 'lucide-react';
import { CharadesGame } from '@/components/charades-game';
import { SiteFooter } from '@/components/site-footer';
import { SITE_URL } from '@/lib/constants';
import { CHARADES_CATEGORIES } from '@/lib/charades-words';
import {
  combineStructuredData,
  generateFAQStructuredData,
  generateSoftwareAppStructuredData,
} from '@/lib/structured-data';

const PAGE_URL = `${SITE_URL}/charades-word-generator`;
const OG_IMAGE = `${SITE_URL}/api/og?m=60&mode=charades`;

const CHARADES_FAQS = [
  {
    question: 'Is this charades word generator and timer completely free?',
    answer:
      'Yes. All 180+ curated word cards across 6 decks, custom word lists, fullscreen projector mode, forehead tilt gestures, team scoreboard, and party buzzer countdown are 100% free with zero downloads or sign-up.',
  },
  {
    question: 'How does the forehead / Heads-Up phone tilt mode work?',
    answer:
      'Click "Enable Tilt" before starting your round, hold your phone horizontally against your forehead, and tilt forward (down) for GOT IT! or backward (up) for PASS. Giant left/right tap zones are always active too so every phone and desktop works seamlessly.',
  },
  {
    question: 'Can I use this for kids or ESL English classrooms?',
    answer:
      'Yes. The "Kids & ESL Easy" deck uses simple high-frequency verbs and nouns, and the Custom Words box lets teachers paste weekly vocabulary lists right in the browser.',
  },
  {
    question: 'Does the timer include countdown ticks and a party buzzer sound?',
    answer:
      'Yes. Every round opens with a 3-2-1 ready beep, distinct chimes for Correct and Pass, urgent ticks during the final 10 seconds, and a classic game-show buzzer when time expires — all generated cleanly with Web Audio.',
  },
  {
    question: 'Are custom word lists saved if I refresh the page?',
    answer:
      'Yes. Custom word lists are stored automatically in your browser localStorage so you can reuse inside jokes, holiday words, or lesson review decks without retyping.',
  },
];

export const metadata: Metadata = {
  title: 'Charades Word Generator & Timer – Free Party & Classroom Game',
  description:
    'Free online charades word generator with buzzer countdown timer, 180+ actable word cards across 6 decks, forehead tilt play (Heads Up style), fullscreen projector view, custom lists, and Team A vs B scoreboard.',
  keywords: [
    'charades word generator timer',
    'charades generator free',
    'heads up game online web',
    'charades timer with buzzer',
    'classroom charades esl words',
    'party word guessing game browser',
    'family charades generator',
    'charades custom word list',
    'fullscreen charades cards',
  ].join(', '),
  authors: [{ name: 'Timer with Music' }],
  creator: 'Timer with Music',
  publisher: 'Timer with Music',
  category: 'Games & Party',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Charades Word Generator & Timer – Free Party Game',
    description:
      '180+ charades cards, fullscreen big-text display, forehead tilt gestures, buzzer countdown & team scoreboard — free in your browser.',
    url: PAGE_URL,
    siteName: 'Timer with Music',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Charades Word Generator & Timer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Charades Word Generator & Timer',
    description:
      'Free party & classroom charades cards with 6 themed decks, forehead tilt play & buzzer countdown timer.',
    images: [OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function CharadesWordGeneratorPage() {
  const faqData = generateFAQStructuredData(CHARADES_FAQS);
  const appData = generateSoftwareAppStructuredData({
    name: 'Charades Word Generator & Timer',
    description:
      'Free browser-based charades and Heads-Up word generator with 6 themed categories, custom word decks, fullscreen projector cards, optional forehead tilt controls, team scoreboard, and Web Audio buzzer timer.',
    url: PAGE_URL,
  });
  const howToData = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Play Charades with Our Web Word Generator',
    description: 'Start a family party or classroom charades round in seconds without paper slips.',
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Select a category deck',
        text: 'Pick one of 6 themed decks, Mix All, or paste your own custom word list.',
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Set round timer & optional tilt mode',
        text: 'Pick 30s to 120s (or unlimited ∞), toggle Team A vs B if keeping score, and optionally turn on Forehead Tilt.',
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Act, guess, and flip cards',
        text: 'Watch the 3-2-1 countdown, act out each giant card, and tap Pass / Got It (or use arrow keys / wrist tilt).',
      },
      {
        '@type': 'HowToStep',
        position: 4,
        name: 'Review score & pass to the next team',
        text: 'Fix any close calls on the recap card, replay skipped words, or hand straight off to Team B.',
      },
    ],
  };
  const structuredData = combineStructuredData(appData, faqData, howToData);

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/60 via-white to-stone-50 text-stone-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />

      <header className="border-b border-amber-200/60 bg-white/85 backdrop-blur">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-stone-600 transition hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Timers
          </Link>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-stone-600">
            <Link href="/classroom-timer-with-music" className="hover:text-amber-700">
              Classroom Timer
            </Link>
            <Link href="/timer/30-seconds-music" className="hover:text-amber-700">
              30-Sec Timer
            </Link>
            <Link href="/tabata-timer-with-music" className="hover:text-amber-700">
              Tabata Timer
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl px-4 py-8 sm:py-10">
        {/* Hero */}
        <div className="mx-auto mb-7 max-w-3xl text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-100/70 px-3 py-1 text-xs font-bold text-amber-900">
            <Sparkles className="h-3.5 w-3.5" />
            No Paper Slips · No App Download · 180+ Free Word Cards
          </div>
          <h1 className="text-3xl font-black tracking-tight text-stone-900 sm:text-4xl md:text-5xl">
            Charades Word Generator &amp; Timer
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
            Fullscreen giant word cards, 180+ curated family &amp; ESL-safe prompts, forehead tilt gestures, crisp buzzer countdown, and Team A vs B scoreboard — ready for game nights and classrooms.
          </p>
        </div>

        {/* Interactive game */}
        <CharadesGame />

        {/* Highlights */}
        <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <ListChecks className="mb-3 h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-stone-900">6 Free Decks + Custom Lists</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              180+ hand-picked prompts across Animals, Actions, Food, Sports, Movies, and Kids/ESL — or paste your own list.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <Smartphone className="mb-3 h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-stone-900">Forehead Tilt + Big Taps</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Flip your wrist Heads-Up style in landscape mode, or use huge Pass / Got It tap zones and arrow keys.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <Volume2 className="mb-3 h-5 w-5 text-amber-600" />
            <h2 className="text-base font-bold text-stone-900">Game-Show Buzzer Audio</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              3-2-1 start beeps, rising correct chime, final 10s ticks, and a classic buzzer when time runs out.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <Trophy className="mb-3 h-5 w-5 text-rose-600" />
            <h2 className="text-base font-bold text-stone-900">Teams &amp; Recap Editing</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Built-in Team A vs B scoreboard, dispute-friendly recap toggles, and instant replay of skipped words.
            </p>
          </div>
        </section>

        {/* Word categories showcase */}
        <section className="mt-14 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                6 Free Category Decks (180+ Actable Prompts)
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Every prompt is picked to be fun to act out with zero awkward or obscure trivia.
              </p>
            </div>
            <Link
              href="/classroom-timer-with-music"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-900"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Need a classroom projector timer? →
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {CHARADES_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="rounded-2xl border border-stone-200 bg-stone-50/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: cat.accent }}
                    />
                    <h3 className="text-sm font-bold text-stone-900">{cat.name}</h3>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-stone-500 ring-1 ring-stone-200">
                    {cat.words.length} words
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{cat.description}</p>
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {cat.words.slice(0, 4).map((w) => (
                    <span
                      key={w.text}
                      className="rounded-full bg-white px-2 py-0.5 text-[10px] text-stone-600 ring-1 ring-stone-200/80"
                    >
                      {w.text}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Classroom & party ideas */}
        <section className="mt-14 rounded-3xl border border-amber-200/70 bg-gradient-to-br from-amber-50/80 to-white p-6 shadow-sm sm:p-8">
          <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
            <Users className="h-3.5 w-3.5" />
            Quick House Rules
          </div>
          <h2 className="text-xl font-bold text-stone-900">
            3 Ways to Play with This Generator
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-100">
              <h3 className="text-sm font-bold text-stone-900">Classic Silent Charades</h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                Actor looks at the screen, puts down the device, and acts silently for 60s. Teammates shout guesses before the buzzer.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-100">
              <h3 className="text-sm font-bold text-stone-900">Forehead Heads-Up</h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                Turn on Tilt mode, hold phone horizontally on your forehead facing the room, and tilt down to score as friends describe or act it out!
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-100">
              <h3 className="text-sm font-bold text-stone-900">ESL Classroom Relay</h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                Pick the Kids &amp; ESL Easy deck (or paste this week&apos;s vocab in Custom Words), cast Fullscreen, and alternate Team A vs Team B.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-14">
          <h2 className="mb-6 text-center text-2xl font-bold tracking-tight text-stone-900">
            Frequently Asked Questions
          </h2>
          <div className="mx-auto max-w-3xl space-y-3">
            {CHARADES_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-stone-900 marker:hidden sm:text-base">
                  <span className="flex items-center justify-between gap-4">
                    <span>{faq.question}</span>
                    <span className="shrink-0 text-amber-600 transition group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter copyright="Free charades word generator & buzzer countdown timer." />
    </div>
  );
}

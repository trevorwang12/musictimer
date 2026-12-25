import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  Headphones,
  ListTodo,
  Maximize2,
  Moon,
  Sparkles,
} from 'lucide-react';
import { LofiPomodoroStudio } from '@/components/lofi-pomodoro-studio';
import { SiteFooter } from '@/components/site-footer';
import { SITE_URL } from '@/lib/constants';
import { LOFI_SCENES } from '@/lib/lofi-studio';
import {
  combineStructuredData,
  generateFAQStructuredData,
  generateSoftwareAppStructuredData,
} from '@/lib/structured-data';

const PAGE_URL = `${SITE_URL}/lofi-pomodoro`;
const OG_IMAGE = `${SITE_URL}/api/og?m=25&mode=lofi`;

const LOFI_FAQS = [
  {
    question: 'Is this aesthetic lo-fi Pomodoro studio really free with no sign-up?',
    answer:
      'Yes. All 6 animated dark backgrounds, split-screen clock layouts, typography styles, custom sound mixer, procedural lo-fi chord pad, to-do list, and fullscreen Zen mode are 100% free with zero account required.',
  },
  {
    question: 'Where does the Lo-Fi music come from — will it buffer or play ads?',
    answer:
      'Never. The warm lo-fi chord progression is synthesized live right inside your browser using the Web Audio API, and all rain, café, fireplace, library, tea kettle, and brown noise layers loop seamlessly from local open-source files.',
  },
  {
    question: 'Can I switch between a Pomodoro countdown and a live desk clock?',
    answer:
      'Yes. Open the Style tab on the right panel to pick Split (countdown + real-time clock side by side), Timer (countdown only), or Clock (minimal aesthetic desk clock) with Sans, Serif, or Mono typography.',
  },
  {
    question: 'Does it work well on a second monitor for "Study With Me" sessions?',
    answer:
      'Yes. Click Zen to collapse side panels or hit the Fullscreen icon to turn your entire browser window into a distraction-free dark study studio with live animated rain, floating dust motes, twinkling stars, or rising steam.',
  },
  {
    question: 'Are my tasks, scene choice, and sound mix saved automatically?',
    answer:
      'Yes. Everything is stored locally in your browser via localStorage so your preferred dark scene, font, sliders, and to-do items are ready every time you come back.',
  },
];

export const metadata: Metadata = {
  title: 'Aesthetic Lo-Fi Pomodoro Timer – Dark Study Studio, Rain & To-Do',
  description:
    'Free aesthetic lo-fi Pomodoro web app with 6 animated dark backgrounds, split-screen timer & desk clock, custom rain/café/brown noise mixer, warm procedural lo-fi chords, and frosted-glass to-do list. No login required.',
  keywords: [
    'pomodoro aesthetic lo fi web app',
    'aesthetic pomodoro timer',
    'lofi pomodoro timer dark mode',
    'study with me timer website',
    'split screen pomodoro clock',
    'animated background focus timer',
    'lofi rain cafe study mixer',
    'free flocus alternative',
    'minimalist dark study timer',
    'fullscreen desk clock pomodoro',
  ].join(', '),
  authors: [{ name: 'Timer with Music' }],
  creator: 'Timer with Music',
  publisher: 'Timer with Music',
  category: 'Productivity',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Aesthetic Lo-Fi Pomodoro Studio – Free Dark Focus Web App',
    description:
      'Animated dark scenes, split-screen countdown & clock, custom rain/café mixer, warm lo-fi chords & frosted to-do list. Zero login.',
    url: PAGE_URL,
    siteName: 'Timer with Music',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Aesthetic Lo-Fi Pomodoro Studio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aesthetic Lo-Fi Pomodoro Studio',
    description:
      'Free minimalist dark Pomodoro studio with 6 animated scenes, split-screen clock, rain/café mixer & to-do list.',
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

export default function LofiPomodoroPage() {
  const faqData = generateFAQStructuredData(LOFI_FAQS);
  const appData = generateSoftwareAppStructuredData({
    name: 'Aesthetic Lo-Fi Pomodoro Studio',
    description:
      'Free minimalist dark aesthetic lo-fi Pomodoro web app featuring 6 animated ambient scenes, split-screen countdown and desk clock, synthesized warm lo-fi chords, 6-track ambient noise mixer, fullscreen Zen mode, and browser-saved to-do checklist.',
    url: PAGE_URL,
  });
  const howToData = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Build Your Aesthetic Lo-Fi Study Room',
    description:
      'Customize your dark minimalist Pomodoro workspace with animated backgrounds, ambient sound, and tasks.',
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Choose an animated dark scene',
        text: 'Select Rainy Window, Night Library, Dusk Rooftop, Tea Room, Hearth Cabin, or Obsidian Dark from the bottom strip.',
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Pick your split-screen clock & font',
        text: 'Toggle between Split, Timer, or Clock layouts and choose Sans, Serif, or Mono typography inside the Style tab.',
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Dial in Lo-Fi chords & ambient noise',
        text: 'Blend warm synthesized lo-fi chords with rain, café murmur, fireplace, library air, kettle steam, and brown noise.',
      },
      {
        '@type': 'HowToStep',
        position: 4,
        name: 'Pin a task & enter Zen mode',
        text: 'Add a study task in the To-Do tab, pin it above the clock, and hit Zen or Fullscreen for distraction-free focus.',
      },
    ],
  };
  const structuredData = combineStructuredData(appData, faqData, howToData);

  return (
    <div className="min-h-screen bg-[#0c0d10] text-zinc-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />

      <header className="border-b border-white/10 bg-[#0c0d10]/85 backdrop-blur">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Timers
          </Link>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-zinc-400">
            <Link href="/ambient-noise-mixer" className="hover:text-white">
              Ambient Mixer
            </Link>
            <Link href="/adhd-pomodoro-timer" className="hover:text-white">
              ADHD Timer
            </Link>
            <Link href="/intermittent-fasting-timer" className="hover:text-white">
              Fasting Timer
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {/* Compact dark studio heading */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-zinc-300">
              <Moon className="h-3 w-3 text-amber-300" />
              Dark Aesthetic Studio · 6 Animated Scenes · Zero Login
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
              Aesthetic Lo-Fi Pomodoro Studio
            </h1>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
            A calm dark browser workspace pairing a split-screen clock, animated backdrops, warm lo-fi chords, rain &amp; café audio, and a frosted to-do list.
          </p>
        </div>

        {/* Full interactive dark studio */}
        <LofiPomodoroStudio />

        {/* Feature highlights */}
        <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <Sparkles className="mb-3 h-5 w-5 text-sky-300" />
            <h2 className="text-sm font-semibold text-white">6 Free Animated Scenes</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Pure CSS/GPU ambient rain, floating library dust, dusk stars, rising tea steam, hearth embers, and OLED black — zero heavy videos.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <Clock className="mb-3 h-5 w-5 text-amber-300" />
            <h2 className="text-sm font-semibold text-white">Split-Screen Desk Clock</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Keep both your Pomodoro countdown and live local clock visible side by side — switch between Sans, Serif, and Mono styles.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <Headphones className="mb-3 h-5 w-5 text-emerald-300" />
            <h2 className="text-sm font-semibold text-white">Lo-Fi Chords + 6 Tracks</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Blend warm Web Audio lo-fi electric piano chords with rain, café murmur, fireplace, library air, kettle steam, and brown noise.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <ListTodo className="mb-3 h-5 w-5 text-rose-300" />
            <h2 className="text-sm font-semibold text-white">Minimal To-Do &amp; Zen Mode</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Pin your active task right above the clock, hit Zen or Fullscreen, and keep everything saved locally in your browser.
            </p>
          </div>
        </section>

        {/* Scene guide table */}
        <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-white">Animated Backdrop &amp; Audio Pairings</h2>
              <p className="mt-1 text-xs text-zinc-400">
                Every scene automatically loads a balanced soundscape preset — tweak any slider to make it yours.
              </p>
            </div>
            <Link
              href="/ambient-noise-mixer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Open 8-Track Ambient Mixer →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LOFI_SCENES.map((scene) => (
              <div
                key={scene.id}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/30 p-3.5"
              >
                <span
                  className="mt-0.5 h-8 w-8 shrink-0 rounded-xl ring-1 ring-white/20"
                  style={{ background: scene.swatch }}
                />
                <div>
                  <div className="text-sm font-semibold text-white">{scene.name}</div>
                  <div className="mt-0.5 text-xs text-zinc-400">{scene.subtitle}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-14">
          <h2 className="mb-6 text-center text-2xl font-bold text-white">
            Frequently Asked Questions
          </h2>
          <div className="mx-auto max-w-3xl space-y-3">
            {LOFI_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-white marker:hidden sm:text-base">
                  <span className="flex items-center justify-between gap-4">
                    <span>{faq.question}</span>
                    <span className="shrink-0 text-amber-300 transition group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <div className="mt-12 bg-background text-foreground">
        <SiteFooter copyright="Free aesthetic lo-fi Pomodoro studio with animated scenes and ambient mixer." />
      </div>
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  Clock,
  Headphones,
  ListChecks,
  ShieldCheck,
  Sparkles,
  Users,
  Wind,
} from 'lucide-react';
import { AdhdPomodoroTimer } from '@/components/adhd-pomodoro-timer';
import { SiteFooter } from '@/components/site-footer';
import { SITE_URL } from '@/lib/constants';
import { ADHD_RHYTHM_PRESETS } from '@/lib/adhd-timer';
import {
  combineStructuredData,
  generateFAQStructuredData,
  generateSoftwareAppStructuredData,
} from '@/lib/structured-data';

const PAGE_URL = `${SITE_URL}/adhd-pomodoro-timer`;
const OG_IMAGE = `${SITE_URL}/api/og?m=15&mode=adhd`;

const ADHD_FAQS = [
  {
    question: 'Why does a regular 25/5 Pomodoro timer often fail for ADHD brains?',
    answer:
      'A 25-minute block can feel overwhelming when executive dysfunction makes starting hard, and harsh alarms can trigger sensory frustration or pull you out of flow. Short 5-, 10-, or 15-minute sprints paired with a visual time-shrinking ring, micro-step checklist, and gentle transition chimes lower the barrier to starting.',
  },
  {
    question: 'How does the virtual body doubling timer work without a login?',
    answer:
      'Pick a calm study room vibe (Quiet Desk Mate, Corner Café Table, Deep Focus Cocoon, or Silent Study Room), write one tiny anchor goal, and press start. You get steady visual presence, subtle check-in nudges, and a shareable room link you can send to a friend to run the exact same sprint rhythm together — no account or webcam required.',
  },
  {
    question: 'Can I customize short focus blocks and break lengths?',
    answer:
      'Yes. Switch instantly between 5/2 Micro-Start, 10/3 Gentle Sprint, 15/5 ADHD Rhythm, 25/5 Pomodoro, and 45/10 Hyperfocus Guardrail — or open Custom to set any focus length from 1 to 90 minutes and breaks from 1 to 45 minutes. You can also click "+2 min (in flow)" so hyperfocus is never cut off abruptly.',
  },
  {
    question: 'What is the Parking Lot next to the task breakdown checklist?',
    answer:
      'Intrusive thoughts like "I need to reply to that text" often derail focus. The Parking Lot is a distraction-free brain dump saved locally in your browser so you can write the thought down in two seconds, trust it will not be lost, and stay on your current micro-step.',
  },
  {
    question: 'Can I blend rain, café chatter, and brown noise inside the timer?',
    answer:
      'Yes. The integrated soundscape bar lets you layer Rain on Window, Café Murmur, Warm Brown Noise, Library Hall, and Soft White Noise with independent sliders. You can set audio to automatically duck to 25%, pause completely, or keep playing during breaks.',
  },
  {
    question: 'Are the transition chimes gentle enough for sensory sensitivity?',
    answer:
      'Yes. Choose between Singing Bowl, Soft Marimba, Wind Chime, or Visual Only (glow pulse with zero sound). You can also enable a quiet whisper chime halfway through each focus block to counter time blindness without being startled.',
  },
];

export const metadata: Metadata = {
  title: 'ADHD Pomodoro & Body Doubling Timer – Micro-Sprints, Tasks & Brown Noise',
  description:
    'Free no-login ADHD Pomodoro & body doubling timer with customizable 5–45 min short focus blocks, micro-step task breakdown checklist, brain-dump parking lot, gentle transition chimes, and integrated rain, café & brown noise.',
  keywords: [
    'adhd pomodoro body doubling timer',
    'adhd pomodoro timer',
    'body doubling timer free',
    'adhd focus timer with brown noise',
    'short focus block timer adhd',
    'adhd task breakdown timer',
    'gentle chime pomodoro timer',
    'rain cafe noise study timer',
    'time blindness visual timer',
    'no login body doubling room',
  ].join(', '),
  authors: [{ name: 'Timer with Music' }],
  creator: 'Timer with Music',
  publisher: 'Timer with Music',
  category: 'Productivity',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'ADHD Pomodoro & Body Doubling Timer – Free & No Login',
    description:
      'Short focus sprints, micro-step task breakdown, brain-dump parking lot, gentle singing-bowl chimes, and built-in rain, café & brown noise.',
    url: PAGE_URL,
    siteName: 'Timer with Music',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'ADHD Pomodoro & Body Doubling Timer with Rain, Café & Brown Noise',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ADHD Pomodoro & Body Doubling Timer',
    description:
      'Customizable short sprints, micro-step checklist, gentle chimes & built-in rain/café/brown noise. Free, no login.',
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

export default function AdhdPomodoroTimerPage() {
  const faqData = generateFAQStructuredData(ADHD_FAQS);
  const appData = generateSoftwareAppStructuredData({
    name: 'ADHD Pomodoro & Body Doubling Timer',
    description:
      'Free online ADHD-friendly Pomodoro and virtual body doubling timer featuring customizable short focus blocks, micro-step task breakdown checklists, brain-dump parking lot, gentle synthesized transition chimes, and integrated rain, café, library, and brown noise.',
    url: PAGE_URL,
  });
  const howToData = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Use the ADHD Pomodoro & Body Doubling Timer',
    description:
      'Start a low-friction focus sprint in under 30 seconds using micro-steps, gentle chimes, and ambient noise.',
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Choose a short focus rhythm',
        text: 'Select 5/2 Micro-Start, 10/3 Gentle Sprint, or 15/5 ADHD Rhythm so starting feels easy instead of overwhelming.',
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Break your task into one tiny step',
        text: 'Type one small step into the Micro-Steps checklist (or pick a quick starter template) and pin it under the visual timer ring.',
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Pick a body-doubling room & soundscape',
        text: 'Choose a calm room vibe and blend rain, café murmur, library air, or warm brown noise with a gentle transition chime.',
      },
      {
        '@type': 'HowToStep',
        position: 4,
        name: 'Press Start and park distractions',
        text: 'Drop stray thoughts into the Parking Lot tab, follow the halfway whisper nudge, and log a quick reflection when the soft chime rings.',
      },
    ],
  };
  const structuredData = combineStructuredData(appData, faqData, howToData);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f4f7f5] via-stone-50 to-white text-stone-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />

      <header className="border-b border-stone-200/80 bg-white/85 backdrop-blur">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-stone-600 transition hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Timers
          </Link>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-stone-600">
            <Link href="/ambient-noise-mixer" className="hover:text-teal-800">
              Ambient Noise Mixer
            </Link>
            <Link href="/pomodoro" className="hover:text-teal-800">
              Classic 25/5 Pomodoro
            </Link>
            <Link href="/classroom-timer-with-music" className="hover:text-teal-800">
              Classroom Timer
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl px-4 py-8 sm:py-10">
        {/* Hero */}
        <div className="mx-auto mb-8 max-w-3xl text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50/90 px-3 py-1 text-xs font-semibold text-teal-800">
            <Brain className="h-3.5 w-3.5" />
            Built for ADHD Focus · Zero Login · Gentle Transitions
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl md:text-5xl">
            ADHD Pomodoro &amp; Body Doubling Timer
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
            Beat starting paralysis with customizable short focus blocks, a micro-step task breakdown checklist, a brain-dump parking lot, soft transition chimes, and built-in rain, café &amp; brown noise.
          </p>
        </div>

        {/* Interactive tool */}
        <AdhdPomodoroTimer />

        {/* Why this beats classic Pomodoro for ADHD */}
        <section className="mt-16">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Why Traditional Timers Feel Hostile to ADHD Brains
            </h2>
            <p className="mt-2 text-sm text-stone-600 sm:text-base">
              Standard productivity apps assume linear attention and tolerate jarring alarms. This room is designed around how neurodivergent focus actually works.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900">Solves Time Blindness</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                A shrinking visual ring plus a live tab countdown keeps remaining time tangible without forcing you to read numbers repeatedly.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <ListChecks className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900">Breaks Task Paralysis</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                Built-in micro-step templates shrink big scary tasks into tiny first actions, and the Parking Lot catches intrusive thoughts before you switch tabs.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <Wind className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900">Soft Sensory Transitions</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                Warm singing bowls, soft marimba, wind chimes, or pure visual glow replace shrill alarms — with an optional halfway whisper cue.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900">Zero-Pressure Body Doubling</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                Calm desk-mate rooms, gentle posture nudges, and a one-click Share Room URL give you accountable rhythm with zero webcams or sign-ups.
              </p>
            </div>
          </div>
        </section>

        {/* Rhythm comparison guide */}
        <section className="mt-14 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                Choosing Your ADHD Sprint Rhythm
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Start shorter than you think you need — finishing a 5-minute sprint creates far more momentum than abandoning a 25-minute one.
              </p>
            </div>
            <Link
              href="/ambient-noise-mixer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-900"
            >
              <Headphones className="h-4 w-4" />
              Need full 8-track sleep fade-out? →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs font-semibold uppercase tracking-wide text-stone-500">
                  <th className="py-3 pr-4">Preset</th>
                  <th className="py-3 pr-4">Work / Break</th>
                  <th className="py-3 pr-4">Best For</th>
                  <th className="py-3">Why It Works</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {ADHD_RHYTHM_PRESETS.map((preset) => (
                  <tr key={preset.id} className="align-top">
                    <td className="py-3.5 pr-4 font-semibold text-stone-900">
                      {preset.name}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-teal-800">
                      {preset.focusMinutes}m / {preset.shortBreakMinutes}m
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                        {preset.badge}
                      </span>
                    </td>
                    <td className="py-3.5 text-stone-600">{preset.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* How to pair sound + body doubling */}
        <section className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-stone-200 bg-gradient-to-br from-teal-50/70 to-white p-6 shadow-sm">
            <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-teal-800">
              <Sparkles className="h-3.5 w-3.5" />
              Soundscape Tips
            </div>
            <h2 className="text-xl font-bold text-stone-900">
              Rain, Café or Brown Noise — Which Should You Pick?
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-stone-600">
              <li className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>
                  <strong className="text-stone-800">Warm Brown Noise:</strong> Smooth low-frequency blanket that softens racing thoughts and sudden room noises.
                </span>
              </li>
              <li className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>
                  <strong className="text-stone-800">Café Murmur + Rain:</strong> Mimics working alongside other people in a cozy coffee shop — classic audio body doubling.
                </span>
              </li>
              <li className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>
                  <strong className="text-stone-800">Library Hall + Rain:</strong> Structured quiet room air for reading, writing, and dense studying.
                </span>
              </li>
              <li className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>
                  <strong className="text-stone-800">Break Audio Ducking:</strong> Let volume dip to 25% on breaks so your ears automatically feel the transition.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-gradient-to-br from-stone-50 to-white p-6 shadow-sm">
            <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-600">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
              Privacy-First &amp; Free
            </div>
            <h2 className="text-xl font-bold text-stone-900">
              No Accounts, No Paywalls, No Awkward Cameras
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Many body-doubling apps require monthly subscriptions, calendar bookings, or live video calls just to start a 15-minute task. Here, your checklist, Parking Lot notes, custom sprint rhythm, and today&apos;s momentum log stay right inside your browser&apos;s local storage — instant, private, and free.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/ambient-noise-mixer"
                className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 transition hover:border-teal-400 hover:text-teal-800"
              >
                Explore 8-Track Ambient Mixer
              </Link>
              <Link
                href="/timer/10-minutes-music"
                className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 transition hover:border-teal-400 hover:text-teal-800"
              >
                Simple 10-Min Timer
              </Link>
              <Link
                href="/timer/15-minutes-music"
                className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 transition hover:border-teal-400 hover:text-teal-800"
              >
                Simple 15-Min Timer
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-14">
          <h2 className="mb-6 text-center text-2xl font-bold tracking-tight text-stone-900">
            Frequently Asked Questions
          </h2>
          <div className="mx-auto max-w-3xl space-y-3">
            {ADHD_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-stone-900 marker:hidden sm:text-base">
                  <span className="flex items-center justify-between gap-4">
                    <span>{faq.question}</span>
                    <span className="shrink-0 text-teal-700 transition group-open:rotate-45">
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

      <SiteFooter copyright="Free ADHD Pomodoro & body doubling timer with ambient noise." />
    </div>
  );
}

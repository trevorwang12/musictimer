import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  History,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { IntermittentFastingTimer } from '@/components/intermittent-fasting-timer';
import { SiteFooter } from '@/components/site-footer';
import { SITE_URL } from '@/lib/constants';
import { FASTING_PROTOCOLS, FASTING_STAGES } from '@/lib/fasting-timer';
import {
  combineStructuredData,
  generateFAQStructuredData,
  generateSoftwareAppStructuredData,
} from '@/lib/structured-data';

const PAGE_URL = `${SITE_URL}/intermittent-fasting-timer`;
const OG_IMAGE = `${SITE_URL}/api/og?m=16&mode=fasting`;

const FASTING_FAQS = [
  {
    question: 'Is this intermittent fasting web timer completely free with no login?',
    answer:
      'Yes. There is no app download, no email sign-up, no trial paywall, and no subscription. Start your 16:8, 14:10, 18:6, 20:4, or custom fast right inside your browser on desktop or mobile.',
  },
  {
    question: 'Does my fasting countdown keep running if I close the browser tab?',
    answer:
      'Yes. The timer stores your exact start timestamp in browser local storage rather than relying on an active tab. Come back hours later or the next morning and your elapsed time, remaining hours, and current fasting stage update accurately.',
  },
  {
    question: 'What if I forgot to start the timer after my last meal?',
    answer:
      'Click "Started 8:00 PM Last Night" for a quick overnight start, or use "Edit Start Time" while fasting to shift your start time by -30m, -1h, or any exact date and time.',
  },
  {
    question: 'Are the fat-burning and ketosis stages exact medical measurements?',
    answer:
      'No — the hourly stages (0–4h digestion, 4–12h early fasting, 12–16h fat-burning shift, 16–18h deeper fat oxidation, 18–24h mild ketosis) are widely used educational estimates. Exact timing varies with your last meal composition, activity level, sleep, and metabolism.',
  },
  {
    question: 'Where is my fasting history saved?',
    answer:
      'All completed fasts, streaks, water counts, mood tags, and notes stay strictly in your own browser localStorage. Nothing is transmitted to a server, and you can export your history to CSV or delete it anytime.',
  },
  {
    question: 'Can I also track my eating window?',
    answer:
      'Yes. After logging a completed fast, the tracker smoothly switches into Eating Window mode (8 hours by default for 16:8) so you can see when your next overnight fast begins.',
  },
];

export const metadata: Metadata = {
  title: 'Intermittent Fasting Timer (16:8) – Free Web Tracker, Stages & Local Log',
  description:
    'Free no-login intermittent fasting timer in your browser. Track 16:8, 14:10, 18:6, 20:4 or custom fasts with live fat-burning stages, retroactive start editing, water count, and private local history — zero app bloat or subscriptions.',
  keywords: [
    'intermittent fasting timer web',
    '16:8 fasting timer online',
    'free fasting tracker no app',
    'no login intermittent fasting timer',
    'fasting stages fat burning timer',
    'online fasting countdown',
    'private fasting log browser',
    '18:6 20:4 fasting tracker free',
    'eating window timer web',
    'zero subscription fasting app',
  ].join(', '),
  authors: [{ name: 'Timer with Music' }],
  creator: 'Timer with Music',
  publisher: 'Timer with Music',
  category: 'Health & Fitness',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Intermittent Fasting Timer (16:8) – Free Web Tracker & Stages',
    description:
      'Track 16:8 and custom fasts in your browser with zero login, zero subscriptions, live fat-burning stages, and private local history.',
    url: PAGE_URL,
    siteName: 'Timer with Music',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Intermittent Fasting Timer (16:8) – Free Web Tracker',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Intermittent Fasting Timer (16:8) – Free & No Login',
    description:
      'Browser-based fasting countdown with metabolic stages, retroactive start times, hydration check & private local history.',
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

export default function IntermittentFastingTimerPage() {
  const faqData = generateFAQStructuredData(FASTING_FAQS);
  const appData = generateSoftwareAppStructuredData({
    name: 'Intermittent Fasting Timer (16:8 Web Tracker)',
    description:
      'Free no-login browser-based intermittent fasting timer for 12:12, 14:10, 16:8, 18:6, 20:4, and custom schedules with live metabolic stage indicators, retroactive start adjustment, hydration counter, and private localStorage history with CSV export.',
    url: PAGE_URL,
  });
  const howToData = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Track a 16:8 Fast in Your Browser',
    description:
      'Start, adjust, and log an intermittent fast privately with zero downloads or sign-ups.',
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Select your fasting rhythm',
        text: 'Pick 12:12, 14:10, 16:8 (default), 18:6, 20:4, or enter a custom 1–72 hour fasting target.',
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Start now or backdate your last meal',
        text: 'Click Start Fast, or use "Started 8:00 PM Last Night" / Edit Start Time if you already finished dinner.',
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Follow live stages & stay hydrated',
        text: 'Watch your ring move through Digestion, Glycogen, Fat Burning Shift, Deeper Fat Oxidation, and Ketosis while logging water glasses.',
      },
      {
        '@type': 'HowToStep',
        position: 4,
        name: 'End & save privately',
        text: 'Log how you felt into your browser-only history, export CSV anytime, and switch seamlessly to your Eating Window timer.',
      },
    ],
  };
  const structuredData = combineStructuredData(appData, faqData, howToData);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f9f8f4] via-stone-50 to-white text-stone-900">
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
            <Link href="/adhd-pomodoro-timer" className="hover:text-emerald-800">
              ADHD Focus Timer
            </Link>
            <Link href="/ambient-noise-mixer" className="hover:text-emerald-800">
              Ambient Noise Mixer
            </Link>
            <Link href="/hiit" className="hover:text-emerald-800">
              HIIT Timer
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl px-4 py-8 sm:py-10">
        {/* Hero */}
        <div className="mx-auto mb-8 max-w-3xl text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-900">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero App Download · Zero Login · 100% Private Local Storage
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl md:text-5xl">
            Intermittent Fasting Timer
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
            A calm, lightweight 16:8 web tracker with live fat-burning stage milestones, retroactive start-time editing, hydration counting, and a private browser-only fasting log — no bloated apps or subscriptions.
          </p>
        </div>

        {/* Interactive tracker */}
        <IntermittentFastingTimer />

        {/* Why use a web fasting timer */}
        <section className="mt-16">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Simple Fasting Without Subscription Bloat
            </h2>
            <p className="mt-2 text-sm text-stone-600 sm:text-base">
              Most mobile fasting apps lock basic history, stages, or custom hours behind yearly paywalls. Everything you actually need runs right here in your browser tab.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Smartphone className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900">No App Needed</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                Opens instantaneously on laptop or phone — save it to your home screen as a lightweight web app with zero bloat.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Flame className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900">Live Stage Milestones</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                Marker dots at 4h, 12h, 16h, 18h, and 24h show your current metabolic phase and the exact clock time the next stage starts.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900">Backdate Any Meal</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                Forgot to hit start after dinner? Tap &ldquo;Started 8:00 PM Last Night&rdquo; or pick any exact start time and keep going seamlessly.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 text-stone-700">
                <History className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900">Private Local Log</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                Your streaks, moods, water intake, and notes stay strictly on your device — with one-click CSV export whenever you want a backup.
              </p>
            </div>
          </div>
        </section>

        {/* Popular schedules comparison */}
        <section className="mt-14 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-2 text-2xl font-bold tracking-tight text-stone-900">
            Popular Intermittent Fasting Schedules
          </h2>
          <p className="mb-6 text-sm text-stone-600">
            Start with the gentlest schedule that fits your sleep and workday. Consistency matters far more than pushing extreme hours.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs font-semibold uppercase tracking-wide text-stone-500">
                  <th className="py-3 pr-4">Schedule</th>
                  <th className="py-3 pr-4">Fasting / Eating</th>
                  <th className="py-3 pr-4">Level</th>
                  <th className="py-3">Typical Fit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {FASTING_PROTOCOLS.map((protocol) => (
                  <tr key={protocol.id}>
                    <td className="py-3.5 pr-4 font-semibold text-stone-900">{protocol.name}</td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-emerald-800">
                      {protocol.fastHours}h / {protocol.eatHours}h ({protocol.label})
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                        {protocol.badge}
                      </span>
                    </td>
                    <td className="py-3.5 text-stone-600">{protocol.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Stages overview & safe fasting notes */}
        <section className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-stone-200 bg-gradient-to-br from-[#f8f6ef] to-white p-6 shadow-sm">
            <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-800">
              <Flame className="h-3.5 w-3.5" />
              Stage Guide
            </div>
            <h2 className="text-xl font-bold text-stone-900">
              What Happens Hour by Hour While Fasting?
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-stone-600">
              {FASTING_STAGES.slice(0, 5).map((stage) => (
                <li key={stage.id} className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    <strong className="text-stone-800">
                      {stage.startHour}–{stage.endHour}h ({stage.shortName}):
                    </strong>{' '}
                    {stage.summary}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-gradient-to-br from-emerald-50/50 to-white p-6 shadow-sm">
            <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-800">
              <Droplets className="h-3.5 w-3.5" />
              Gentle Safety Note
            </div>
            <h2 className="text-xl font-bold text-stone-900">
              Listen to Your Body First
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Stage labels on this page are general educational estimates, not medical diagnostics. Hydrate well with water and electrolytes, break your fast with balanced whole foods, and stop immediately if you feel dizzy, faint, or unwell.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Intermittent fasting is not suitable for everyone — check with a qualified healthcare provider before fasting if you are pregnant or breastfeeding, have diabetes or low blood pressure, take prescription medications with food, are under 18, or have a history of disordered eating.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-14">
          <h2 className="mb-6 text-center text-2xl font-bold tracking-tight text-stone-900">
            Frequently Asked Questions
          </h2>
          <div className="mx-auto max-w-3xl space-y-3">
            {FASTING_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-stone-900 marker:hidden sm:text-base">
                  <span className="flex items-center justify-between gap-4">
                    <span>{faq.question}</span>
                    <span className="shrink-0 text-emerald-700 transition group-open:rotate-45">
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

      <SiteFooter copyright="Free 16:8 intermittent fasting web timer with private local history." />
    </div>
  );
}

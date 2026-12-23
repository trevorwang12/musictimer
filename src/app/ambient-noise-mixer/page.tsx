import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, LockOpen, Moon, SlidersHorizontal, Sparkles, Timer } from "lucide-react";
import { AmbientNoiseMixer, ApplyPresetButton } from "@/components/ambient-noise-mixer";
import { SiteFooter } from "@/components/site-footer";
import { SITE_URL } from "@/lib/constants";
import { MIXER_PRESETS, MIXER_TRACKS } from "@/lib/ambient-mixer";
import {
  combineStructuredData,
  generateFAQStructuredData,
  generateSoftwareAppStructuredData,
} from "@/lib/structured-data";

const PAGE_URL = `${SITE_URL}/ambient-noise-mixer`;
const OG_IMAGE = `${SITE_URL}/api/og?m=45&mode=mixer`;

const MIXER_FAQS = [
  {
    question: "Is this library, rain, and café ambient noise mixer completely free?",
    answer:
      "Yes. All 8 audio tracks, multi-track volume sliders, curated presets, local saved mixes, shareable URLs, and the auto fade-out timer are 100% free with no login, trial, or paywall.",
  },
  {
    question: "Can I layer rain, page turning, fireplace, and café sounds at the same time?",
    answer:
      "Yes. Unlike single-track players or paid mixers that lock extra channels, you can blend any combination of Rain on Window, Library Hall, Page Turning, Hearth Fireplace, Café & Tea House, Tea Kettle Simmer, Distant Thunder, and Warm Brown Noise with independent sliders.",
  },
  {
    question: "How does the auto fade-out sleep timer work?",
    answer:
      "Choose a session length from 15 to 120 minutes (or enter a custom duration up to 480 minutes) and pick a fade-out window between 15 seconds and 5 minutes. When the countdown nears zero, master volume glides smoothly to silence and playback pauses automatically — no jarring alarms.",
  },
  {
    question: "Do the ambient tracks loop seamlessly for long study or sleep sessions?",
    answer:
      "Yes. Each open-source recording is crossfaded at the loop boundary and played through the Web Audio API for gapless looping, so you can study, read, or fall asleep for hours without clicks or pauses.",
  },
  {
    question: "Can I save and share my custom library rain café mix without creating an account?",
    answer:
      "Yes. Saved mixes are stored directly in your browser's local storage, and the Share URL button encodes your exact slider levels and timer settings into a link you can bookmark or send to a friend.",
  },
  {
    question: "Where do the ambient sound recordings come from?",
    answer:
      "All tracks are sourced from free, open-licensed sound libraries including Moodist (MIT / CC0 / Pixabay Content License), AmbientSounds / Freesound CC0 recordings, and our own Timer with Music audio collection.",
  },
];

export const metadata: Metadata = {
  title: "Ambient Noise Mixer: Library, Rain & Café – Free Multi-Track Soundscapes",
  description:
    "Free no-login ambient noise mixer for library, rain, café & tea house soundscapes. Blend rain on window, page turning, fireplace, tea kettle & brown noise with independent sliders and an auto fade-out sleep timer.",
  keywords: [
    "ambient noise mixer library rain cafe",
    "library rain cafe ambience",
    "ambient noise mixer",
    "free multi track white noise mixer",
    "rainy library soundscape",
    "tea house ambient sounds",
    "fireplace page turning asmr",
    "study ambient sound generator",
    "sleep timer fade out ambient noise",
    "no login ambient noise app",
  ].join(", "),
  authors: [{ name: "Timer with Music" }],
  creator: "Timer with Music",
  publisher: "Timer with Music",
  category: "Productivity",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "Ambient Noise Mixer: Library, Rain & Café – Free & No Login",
    description:
      "Layer rain on window, library hall, page turning, fireplace, café chatter, and tea kettle steam with independent sliders and a gentle auto fade-out timer.",
    url: PAGE_URL,
    siteName: "Timer with Music",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Ambient Noise Mixer – Library, Rain & Café Soundscapes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ambient Noise Mixer: Library, Rain & Café",
    description:
      "Free multi-track ambient soundscape mixer with independent sliders and auto fade-out sleep timer. No login required.",
    images: [OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function AmbientNoiseMixerPage() {
  const faqData = generateFAQStructuredData(MIXER_FAQS);
  const appData = generateSoftwareAppStructuredData({
    name: "Ambient Noise Mixer: Library, Rain & Café",
    description:
      "Free online multi-track ambient noise mixer combining library ambience, rain on window, page turning ASMR, crackling fireplace, café & tea house chatter, kettle steam, distant thunder, and brown noise with an auto fade-out timer.",
    url: PAGE_URL,
  });
  const howToData = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Create a Custom Library, Rain & Café Ambient Soundscape",
    description:
      "Blend multi-track ambient audio and configure an automatic fade-out timer for deep focus, reading, or sleep.",
    totalTime: "PT1M",
    estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: "0" },
    step: [
      {
        "@type": "HowToStep",
        name: "Pick a Scene Preset or Start Custom",
        text: "Start with Rainy Library, Rainy Tea House, Late-Night Archive, Stormy Reading Nook, or Sleep Fade-Out.",
      },
      {
        "@type": "HowToStep",
        name: "Balance Individual Track Sliders",
        text: "Adjust rain on window, library hall, page turning, fireplace, café & tea house chatter, kettle steam, distant thunder, and brown noise independently.",
      },
      {
        "@type": "HowToStep",
        name: "Set Your Auto Fade-Out Timer",
        text: "Choose a focus or sleep duration and a fade-out window (15s to 5m) so the audio gently tapers to silence.",
      },
      {
        "@type": "HowToStep",
        name: "Save or Share Your Mix",
        text: "Save custom recipes locally in your browser or copy a shareable URL containing your exact track levels — no login required.",
      },
    ],
  };

  const structuredData = combineStructuredData(appData, faqData, howToData);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0e0b09] text-amber-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />

      {/* Ambient atmospheric backdrop (pure CSS, zero CLS / instant paint) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(circle at 18% 12%, rgba(196, 125, 58, 0.14), transparent 42%), radial-gradient(circle at 82% 18%, rgba(88, 128, 166, 0.14), transparent 40%), radial-gradient(circle at 50% 92%, rgba(118, 92, 62, 0.12), transparent 48%), linear-gradient(180deg, #0e0b09 0%, #120e0c 55%, #0c0908 100%)",
        }}
      />

      <header className="border-b border-amber-100/10 bg-[#0e0b09]/70 backdrop-blur-md">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-amber-100/65 transition hover:text-amber-50"
          >
            <ArrowLeft className="h-4 w-4" />
            All timers
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/15 bg-amber-300/[0.06] px-3 py-1 text-[11px] font-medium text-amber-200/90">
            <LockOpen className="h-3 w-3" />
            Free · No login · 8 gapless tracks
          </span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-10 md:py-14">
        {/* Hero */}
        <section className="mx-auto max-w-6xl">
          <div className="mb-10 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-amber-300/80">
              Library · Rain · Tea House · Fireplace
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-amber-50 sm:text-5xl md:text-6xl">
              Ambient Noise Mixer
            </h1>
            <p className="mt-4 text-base leading-7 text-amber-100/68 sm:text-lg">
              Build your own rainy library and cozy café soundscape with independent volume sliders
              for rain on window, quiet shelves, page turning ASMR, crackling fireplace, tea house
              chatter, kettle steam, thunder, and brown noise — complete with a smooth auto fade-out
              timer and zero paywalls.
            </p>
          </div>

          {/* Interactive Multi-Track Mixer */}
          <AmbientNoiseMixer />
        </section>

        {/* Why Multi-Track Free Mixing */}
        <section className="mx-auto mt-20 max-w-6xl">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                icon: LockOpen,
                title: "No Paywalled Channels",
                text: "Most ambient noise apps let you play one sound free and lock multi-track layering behind subscriptions. Here all 8 sliders, saved mixes, and share links stay completely free with no sign-up.",
              },
              {
                icon: SlidersHorizontal,
                title: "Micro-Niche ASMR Layering",
                text: "Dial in just enough glass-pane rain to mask office chatter, soften it with warm brown noise, and sprinkle subtle page turns or a hearth crackle for tactile calm.",
              },
              {
                icon: Timer,
                title: "Smooth Auto Fade-Out",
                text: "Built for deep study sprints and drifting off to sleep. Set 15–120 minutes (or any custom duration) and pick a 15s–5m fade-out curve that gently lowers audio to silence.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="rounded-3xl border border-amber-100/10 bg-[#17120f]/75 p-7"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-200/20 bg-amber-300/10 text-amber-200">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-5 font-serif text-2xl font-medium text-amber-50">{title}</h2>
                <p className="mt-3 text-sm leading-7 text-amber-100/62">{text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Curated Soundscape Recipes */}
        <section className="mx-auto mt-20 max-w-6xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-300/75">
              One-Click Recipes
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-amber-50 sm:text-4xl">
              Popular Library, Rain &amp; Café Combos
            </h2>
            <p className="mt-3 text-sm leading-7 text-amber-100/62">
              Inspired by long-running study and ASMR soundscapes, each recipe balances layered
              textures so you can press play and focus immediately.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {MIXER_PRESETS.map((preset) => {
              const activeEntries = MIXER_TRACKS.filter((t) => (preset.levels[t.id] ?? 0) > 0);
              return (
                <article
                  key={preset.id}
                  className="flex flex-col justify-between rounded-3xl border border-amber-100/10 bg-[#17120f]/75 p-6 transition hover:border-amber-200/25"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-amber-200/20 bg-amber-300/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                        {preset.mood}
                      </span>
                      <span className="font-mono text-xs text-amber-100/45">
                        {preset.timerMinutes ? `${preset.timerMinutes}m + fade` : "Continuous"}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-xl font-medium text-amber-50">
                      {preset.name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-amber-100/60">
                      {preset.description}
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {activeEntries.map((track) => (
                        <li
                          key={track.id}
                          className="rounded-full border border-amber-100/10 bg-black/25 px-2.5 py-0.5 text-[11px] text-amber-100/72"
                        >
                          {track.name} {preset.levels[track.id]}%
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <ApplyPresetButton presetId={preset.id} />
                  </div>
                </article>
              );
            })}

            <article className="flex flex-col justify-between rounded-3xl border border-dashed border-amber-200/20 bg-amber-300/[0.04] p-6">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-300/10 text-amber-200">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-xl font-medium text-amber-50">
                  Craft Your Own Blend
                </h3>
                <p className="mt-2 text-sm leading-6 text-amber-100/62">
                  Prefer loud distant thunder over quiet library walls, or a heavy kettle hiss with
                  barely-there café chatter? Save unlimited mixes locally or share them via a single
                  link — no account required.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-3 text-xs text-amber-100/55">
                <BookOpen className="h-4 w-4 text-amber-300/80" />
                <span>Ideal for reading, writing, coding &amp; ADHD masking</span>
              </div>
            </article>
          </div>
        </section>

        {/* Anti-Distraction & Sleep Tips */}
        <section className="mx-auto mt-20 grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-200/20 bg-sky-300/10 text-sky-200">
              <Moon className="h-5 w-5" />
            </div>
            <h2 className="mt-5 font-serif text-3xl font-medium text-amber-50">
              Frequently Asked Questions
            </h2>
            <p className="mt-4 text-sm leading-7 text-amber-100/62">
              Everything you need to know about our free multi-track library, rain, and café
              ambient sound mixer, audio loop quality, and open-licensed recordings.
            </p>
            <div className="mt-6 rounded-2xl border border-amber-100/10 bg-black/25 p-4 text-xs leading-6 text-amber-100/55">
              <p className="font-semibold text-amber-100/80">Open-Source Audio Credits</p>
              <p className="mt-1">
                Hearth fireplace recording by inchadney via Freesound / AmbientSounds (CC0).
                Library hall, rain on window, paper turning, kettle steam, distant thunder, and
                brown noise adapted from Moodist (MIT / CC0 / Pixabay Content License). Café
                ambience from the Timer with Music audio library.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {MIXER_FAQS.map((faq) => (
              <article
                key={faq.question}
                className="rounded-3xl border border-amber-100/10 bg-[#17120f]/70 p-6"
              >
                <h3 className="text-lg font-semibold text-amber-50">{faq.question}</h3>
                <p className="mt-2.5 text-sm leading-7 text-amber-100/62">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Internal Links */}
        <nav
          aria-label="Related focus timers"
          className="mx-auto mt-16 flex max-w-6xl flex-wrap gap-3 border-t border-amber-100/10 pt-10"
        >
          <Link
            href="/pomodoro"
            className="rounded-full border border-amber-100/15 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-amber-100/80 transition hover:border-amber-200/40 hover:text-white"
          >
            Pomodoro timer (25/5)
          </Link>
          <Link
            href="/fall-timer-with-music"
            className="rounded-full border border-amber-100/15 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-amber-100/80 transition hover:border-amber-200/40 hover:text-white"
          >
            Cozy fall timer
          </Link>
          <Link
            href="/timer/25-minutes-music"
            className="rounded-full border border-amber-100/15 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-amber-100/80 transition hover:border-amber-200/40 hover:text-white"
          >
            25 minute study timer
          </Link>
          <Link
            href="/timer/60-minutes-music"
            className="rounded-full border border-amber-100/15 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-amber-100/80 transition hover:border-amber-200/40 hover:text-white"
          >
            60 minute deep work
          </Link>
          <Link
            href="/timer/custom"
            className="rounded-full border border-amber-100/15 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-amber-100/80 transition hover:border-amber-200/40 hover:text-white"
          >
            Custom countdown timer
          </Link>
        </nav>
      </main>

      <div className="[&_footer]:border-amber-100/10 [&_footer]:bg-transparent [&_footer]:text-amber-100/55 [&_footer_a]:text-amber-100/60 [&_footer_a:hover]:text-amber-50 [&_footer_h4]:text-amber-50">
        <SiteFooter copyright="Free multi-track ambient noise mixer for library, rain & café focus." />
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Flame, Gauge, Repeat2, TimerReset } from "lucide-react";
import { TabataTimer } from "@/components/tabata-timer";
import { SiteFooter } from "@/components/site-footer";
import { SITE_URL } from "@/lib/constants";
import { combineStructuredData, generateFAQStructuredData, generateSoftwareAppStructuredData } from "@/lib/structured-data";

const PAGE_URL = `${SITE_URL}/tabata-timer-with-music`;
const FAQS = [
  { question: "What is the classic Tabata interval?", answer: "Classic Tabata uses 20 seconds of very hard work followed by 10 seconds of rest, repeated for eight rounds. One complete protocol takes four minutes." },
  { question: "Does this timer switch between work and rest automatically?", answer: "Yes. It advances through every work and rest interval, tracks the current round, and gives distinct audio cues at each transition." },
  { question: "Which preset should a beginner use?", answer: "Start with the Beginner 20/20 preset. Equal work and rest periods make it easier to learn the movement while maintaining safe form." },
  { question: "Can I use background sound during Tabata?", answer: "Yes. Choose café ambience, rain, ocean, white noise, or silent mode. Transition cues remain separate from the looping background sound." },
];

export const metadata: Metadata = {
  title: "Tabata Timer with Music – 20/10 Interval Workout Timer",
  description: "Free Tabata timer with music, automatic 20/10 work-rest intervals, round tracking, transition cues, and beginner or power presets.",
  keywords: "tabata timer with music, 20 10 interval timer, workout timer with music, tabata workout timer, HIIT interval timer",
  alternates: { canonical: PAGE_URL },
  openGraph: { title: "Tabata Timer with Music", description: "Automatic work-rest intervals, round tracking, cues, and ambient background sound.", url: PAGE_URL, siteName: "Timer with Music", type: "website", images: [{ url: `${SITE_URL}/api/og?m=4&mode=tabata`, width: 1200, height: 630, alt: "Tabata Timer with Music" }] },
  twitter: { card: "summary_large_image", title: "Tabata Timer with Music", description: "Automatic 20/10 interval workout timer with round tracking and cues." },
};

export default function TabataTimerPage() {
  const structuredData = combineStructuredData(generateFAQStructuredData(FAQS), generateSoftwareAppStructuredData({ name: "Tabata Timer with Music", description: "Automatic Tabata work-rest interval timer with round tracking and audio cues.", url: PAGE_URL }));
  return (
    <div className="min-h-screen bg-[#0d0a09] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <header className="border-b border-white/10"><div className="container mx-auto px-4 py-5"><Link href="/" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"><ArrowLeft className="h-4 w-4" /> All timers</Link></div></header>
      <main className="container mx-auto px-4 py-12 md:py-16">
        <section className="mx-auto max-w-6xl">
          <div className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#d8ff45]">Work hard · recover on cue</p>
              <h1 className="mt-5 max-w-4xl text-6xl font-black uppercase leading-[0.85] tracking-[-0.07em] sm:text-7xl md:text-8xl">Tabata Timer with Music</h1>
            </div>
            <p className="max-w-xl text-lg leading-8 text-white/55">A real interval engine, not a standard countdown with a workout label. Choose a protocol, press Start, and the timer automatically moves through work, rest, rounds, transition cues, and completion.</p>
          </div>
          <div className="mt-12"><TabataTimer /></div>
        </section>

        <section className="mx-auto mt-20 max-w-6xl grid gap-px overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 md:grid-cols-3">
          {[
            { icon: Repeat2, title: "Automatic rounds", text: "The engine advances through work and rest without extra taps, while keeping the current round visible." },
            { icon: Gauge, title: "Three protocols", text: "Choose classic 20/10, beginner 20/20, or power 30/15 before the session begins." },
            { icon: TimerReset, title: "Distinct cues", text: "Different tones mark work, rest, and final completion so you can train without staring at the screen." },
          ].map(({ icon: Icon, title, text }) => <article key={title} className="bg-[#15100e] p-8"><Icon className="h-8 w-8 text-[#ff4d2e]" /><h2 className="mt-7 text-2xl font-black uppercase tracking-tight">{title}</h2><p className="mt-3 leading-7 text-white/55">{text}</p></article>)}
        </section>

        <section className="mx-auto mt-20 grid max-w-6xl gap-12 lg:grid-cols-[0.75fr_1.25fr]">
          <div><Flame className="h-9 w-9 text-[#ff4d2e]" /><h2 className="mt-5 text-4xl font-black uppercase tracking-tight">Train with intent</h2><p className="mt-4 leading-7 text-white/55">Pick movements you can perform safely under fatigue. Stop immediately if form breaks down, and use the beginner protocol when learning a new exercise.</p></div>
          <div className="space-y-4">{FAQS.map((faq) => <article key={faq.question} className="rounded-3xl border border-white/10 bg-white/[0.045] p-7"><h3 className="text-xl font-bold">{faq.question}</h3><p className="mt-3 leading-7 text-white/55">{faq.answer}</p></article>)}</div>
        </section>

        <nav aria-label="Related workout timers" className="mx-auto mt-16 flex max-w-5xl flex-wrap gap-3 border-t border-white/10 pt-10">
          <Link href="/hiit" className="rounded-full border border-white/15 px-5 py-2.5 font-semibold text-white/75 hover:text-white">HIIT timer</Link>
          <Link href="/timer/30-seconds-music" className="rounded-full border border-white/15 px-5 py-2.5 font-semibold text-white/75 hover:text-white">30 second timer</Link>
          <Link href="/timer/7-minutes-music" className="rounded-full border border-white/15 px-5 py-2.5 font-semibold text-white/75 hover:text-white">7 minute workout</Link>
        </nav>
      </main>
      <div className="[&_footer]:border-white/10 [&_footer]:bg-transparent [&_footer]:text-white/55 [&_footer_a]:text-white/55 [&_footer_h4]:text-white"><SiteFooter copyright="Free automatic interval timer with background sound." /></div>
    </div>
  );
}

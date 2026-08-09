import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Dumbbell, Gauge, Mic2, RefreshCcw, Sparkles } from "lucide-react";
import Timer from "@/components/timer";
import { SiteFooter } from "@/components/site-footer";
import { SITE_URL } from "@/lib/constants";
import { combineStructuredData, generateFAQStructuredData, generateSoftwareAppStructuredData } from "@/lib/structured-data";

const PAGE_URL = `${SITE_URL}/timer/30-seconds-music`;
const FAQS = [
  { question: "What can I use a 30 second timer for?", answer: "Thirty seconds is ideal for exercise intervals, speaking drills, quick classroom responses, breathing, hand washing, and timed creative prompts." },
  { question: "Does Reset return to exactly 30 seconds?", answer: "Yes. Reset always returns this page to 00:30, even after the countdown has completed." },
  { question: "Can I use music or silent mode?", answer: "Yes. Choose rain, ocean, café ambience, white noise, or silent mode from the sound controls." },
];

export const metadata: Metadata = {
  title: "30 Second Timer with Music – Free Online Countdown",
  description: "Start a free 30 second timer with music for workouts, speaking drills, classroom prompts, breathing, and quick challenges.",
  keywords: "30 second timer with music, 30 seconds countdown, workout interval timer, classroom response timer, quick timer with sound",
  alternates: { canonical: PAGE_URL },
  openGraph: { title: "30 Second Timer with Music", description: "A fast, precise 30-second countdown with ambient background sound.", url: PAGE_URL, siteName: "Timer with Music", type: "website", images: [{ url: `${SITE_URL}/api/og?m=1&mode=seconds`, width: 1200, height: 630, alt: "30 Second Timer with Music" }] },
  twitter: { card: "summary_large_image", title: "30 Second Timer with Music", description: "A fast 30-second countdown for intervals and quick challenges." },
};

export default function ThirtySecondTimerPage() {
  const structuredData = combineStructuredData(
    generateFAQStructuredData(FAQS),
    generateSoftwareAppStructuredData({ name: "30 Second Timer with Music", description: "A precise thirty-second online countdown with ambient background sound.", url: PAGE_URL }),
  );

  return (
    <div className="min-h-screen bg-[#f1f5f2] text-[#17231f]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <header className="border-b border-[#17231f]/10">
        <div className="container mx-auto px-4 py-5"><Link href="/" className="inline-flex items-center gap-2 text-sm opacity-65 hover:opacity-100"><ArrowLeft className="h-4 w-4" /> All timers</Link></div>
      </header>
      <main className="container mx-auto px-4 py-12 md:py-16">
        <section className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#db542b]/20 bg-[#ffe3d5] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#a63216]"><Gauge className="h-4 w-4" /> Micro interval</div>
            <h1 className="mt-7 font-serif text-6xl font-semibold leading-[0.9] tracking-[-0.05em] md:text-8xl">30 Second Timer with Music</h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-[#17231f]/65">Thirty seconds, shown precisely. Use the native second-level countdown for exercise intervals, speaking practice, quick classroom responses, breathing, or any challenge where a full minute is too long.</p>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Exact 00:30 reset", "Ambient sound", "Clear end alert"].map((label) => <span key={label} className="rounded-full border border-[#17231f]/10 bg-white/70 px-4 py-2 text-sm font-semibold">{label}</span>)}
            </div>
          </div>
          <div className="rounded-[2rem] border border-[#17231f]/10 bg-white/85 p-5 shadow-[0_35px_90px_-50px_rgba(23,35,31,0.55)] md:p-8">
            <Timer initialSeconds={30} initialSound="white" autoFocus />
          </div>
        </section>

        <section className="mx-auto mt-20 max-w-6xl">
          <div className="grid gap-px overflow-hidden rounded-[2rem] border border-[#17231f]/10 bg-[#17231f]/10 md:grid-cols-3">
            {[
              { icon: Dumbbell, title: "Workout interval", text: "Time one focused exercise, isometric hold, or recovery period without configuring a full interval session." },
              { icon: Mic2, title: "Speaking drill", text: "Summarize an idea, practice an introduction, or answer a prompt inside a strict thirty-second boundary." },
              { icon: RefreshCcw, title: "Fast repeat", text: "Reset returns directly to 00:30, making repeated drills and classroom rounds simple." },
            ].map(({ icon: Icon, title, text }) => (
              <article key={title} className="bg-white/85 p-8"><Icon className="h-7 w-7 text-[#db542b]" /><h2 className="mt-6 font-serif text-2xl font-semibold">{title}</h2><p className="mt-3 leading-7 text-[#17231f]/65">{text}</p></article>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-20 max-w-4xl">
          <div className="text-center"><Sparkles className="mx-auto h-7 w-7 text-[#db542b]" /><h2 className="mt-4 font-serif text-4xl font-semibold">30-second timer FAQ</h2></div>
          <div className="mt-8 space-y-4">{FAQS.map((faq) => <article key={faq.question} className="rounded-3xl border border-[#17231f]/10 bg-white/80 p-7"><h3 className="font-serif text-xl font-semibold">{faq.question}</h3><p className="mt-3 leading-7 text-[#17231f]/65">{faq.answer}</p></article>)}</div>
        </section>

        <nav className="mx-auto mt-16 flex max-w-4xl flex-wrap justify-center gap-3 border-t border-[#17231f]/10 pt-10" aria-label="Related timers">
          <Link className="rounded-full border border-[#17231f]/15 bg-white/70 px-5 py-2.5 font-semibold" href="/tabata-timer-with-music">Tabata timer</Link>
          <Link className="rounded-full border border-[#17231f]/15 bg-white/70 px-5 py-2.5 font-semibold" href="/timer/1-minutes-music">1 minute timer</Link>
          <Link className="rounded-full border border-[#17231f]/15 bg-white/70 px-5 py-2.5 font-semibold" href="/timer/custom">Custom timer</Link>
        </nav>
      </main>
      <SiteFooter copyright="Free precise countdown timer with ambient sound." />
    </div>
  );
}

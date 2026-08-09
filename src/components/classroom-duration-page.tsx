import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, Presentation, Users } from "lucide-react";
import ClassroomTimer from "@/components/classroom-timer";
import { SiteFooter } from "@/components/site-footer";
import type { ClassroomPageConfig } from "@/lib/classroom-registry";
import { CLASSROOM_PAGES } from "@/lib/classroom-registry";
import { SITE_URL } from "@/lib/constants";
import { combineStructuredData, generateFAQStructuredData, generateSoftwareAppStructuredData } from "@/lib/structured-data";

export function ClassroomDurationPage({ config }: { config: ClassroomPageConfig }) {
  const pageUrl = `${SITE_URL}${config.path}`;
  const structuredData = combineStructuredData(
    generateFAQStructuredData(config.faqs),
    generateSoftwareAppStructuredData({ name: config.title, description: config.metaDescription, url: pageUrl, minutes: config.minutes }),
  );

  return (
    <div className="min-h-screen bg-[#f4f0e7] text-[#1d2c28]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <header className="border-b border-[#1d2c28]/15 bg-[#f4f0e7]/90 backdrop-blur">
        <div className="container mx-auto flex items-center justify-between px-4 py-5">
          <Link href="/classroom-timer-with-music" className="inline-flex items-center gap-2 text-sm font-medium opacity-70 hover:opacity-100">
            <ArrowLeft className="h-4 w-4" /> Classroom timers
          </Link>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#275d4b]"><Presentation className="h-4 w-4" /> Projector ready</span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 md:py-16">
        <section className="mx-auto max-w-5xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#a04a2a]">{config.minutes}:00 · {config.activityLabel}</p>
          <h1 className="mx-auto mt-5 max-w-4xl font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.04em] md:text-7xl">{config.title}</h1>
          <p className="mt-6 text-xl font-medium text-[#275d4b]">{config.subtitle}</p>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-[#1d2c28]/70">{config.description}</p>
        </section>

        <section className="mx-auto mt-12 max-w-4xl rounded-[2rem] border border-[#1d2c28]/15 bg-white/70 p-3 shadow-[0_30px_80px_-45px_rgba(29,44,40,0.55)] md:p-6">
          <ClassroomTimer initialMinutes={config.minutes} />
        </section>

        <section className="mx-auto mt-20 max-w-6xl">
          <div className="mb-8 flex items-end justify-between gap-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a04a2a]">A simple classroom rhythm</p>
              <h2 className="mt-3 font-serif text-4xl font-semibold">Pace the block without clock-watching</h2>
            </div>
            <BookOpen className="hidden h-10 w-10 text-[#275d4b] md:block" />
          </div>
          <div className="grid gap-px overflow-hidden rounded-[2rem] border border-[#1d2c28]/15 bg-[#1d2c28]/15 md:grid-cols-3">
            {config.pacing.map((stage, index) => (
              <article key={stage.label} className="bg-[#fffdf7] p-7 md:p-9">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-[#a04a2a]">0{index + 1}</span>
                  <span className="rounded-full bg-[#dce7df] px-3 py-1 font-mono text-sm font-bold text-[#275d4b]">{stage.minutes}</span>
                </div>
                <h3 className="mt-7 font-serif text-2xl font-semibold">{stage.label}</h3>
                <p className="mt-3 leading-7 text-[#1d2c28]/65">{stage.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-20 grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Users className="h-8 w-8 text-[#275d4b]" />
            <h2 className="mt-5 font-serif text-4xl font-semibold">What fits in {config.minutes} minutes?</h2>
            <p className="mt-4 leading-7 text-[#1d2c28]/65">Choose one visible outcome before you press Start. Students work more confidently when the finish line and expected result are both clear.</p>
          </div>
          <ul className="grid gap-3 rounded-[2rem] border border-[#1d2c28]/15 bg-white/70 p-7 sm:grid-cols-2 md:p-9">
            {config.useCases.map((item) => (
              <li key={item} className="flex items-start gap-3 rounded-2xl bg-[#f4f0e7] p-4 font-medium"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#a04a2a]" />{item}</li>
            ))}
          </ul>
        </section>

        <section className="mx-auto mt-20 max-w-4xl">
          <h2 className="text-center font-serif text-4xl font-semibold">Teacher FAQ</h2>
          <div className="mt-8 space-y-4">
            {config.faqs.map((faq) => (
              <article key={faq.question} className="rounded-3xl border border-[#1d2c28]/15 bg-white/70 p-7">
                <h3 className="font-serif text-xl font-semibold">{faq.question}</h3>
                <p className="mt-3 leading-7 text-[#1d2c28]/65">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <nav aria-label="Other classroom timers" className="mx-auto mt-20 max-w-5xl border-t border-[#1d2c28]/15 pt-10">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#a04a2a]">Other classroom lengths</p>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            {CLASSROOM_PAGES.filter((page) => page.minutes !== config.minutes).map((page) => (
              <Link key={page.path} href={page.path} className="rounded-2xl border border-[#1d2c28]/15 bg-white/70 p-5 transition-transform hover:-translate-y-1">
                <span className="font-serif text-2xl font-semibold">{page.minutes} min</span>
                <span className="mt-1 block text-sm text-[#1d2c28]/60">{page.activityLabel}</span>
              </Link>
            ))}
          </div>
        </nav>
      </main>
      <SiteFooter copyright="Free fullscreen classroom timer with calming background sounds." />
    </div>
  );
}

import Link from "next/link";
import { ArrowLeft, Check, Clock3, Leaf, MoonStar, Snowflake, Sparkles } from "lucide-react";
import Timer from "@/components/timer";
import { SiteFooter } from "@/components/site-footer";
import type { ScenePageConfig, SceneTheme } from "@/lib/scene-registry";
import { SITE_URL } from "@/lib/constants";
import { combineStructuredData, generateFAQStructuredData, generateSoftwareAppStructuredData } from "@/lib/structured-data";

const themeStyles: Record<SceneTheme, { shell: string; panel: string; accent: string; chip: string; icon: typeof Leaf }> = {
  fall: {
    shell: "bg-[#f4ead8] text-[#342417]",
    panel: "border-[#9b5c32]/25 bg-[#fffaf1]/90 shadow-[0_30px_80px_-45px_rgba(92,50,24,0.6)]",
    accent: "text-[#9b4a24]",
    chip: "border-[#b97745]/30 bg-[#f1d7b5]/70 text-[#693719]",
    icon: Leaf,
  },
  halloween: {
    shell: "bg-[#151217] text-[#f7efe2]",
    panel: "border-[#f78c35]/25 bg-[#211a24]/90 shadow-[0_30px_90px_-35px_rgba(247,140,53,0.35)]",
    accent: "text-[#ff9f43]",
    chip: "border-[#ff9f43]/30 bg-[#3a2332] text-[#ffd6a7]",
    icon: MoonStar,
  },
  christmas: {
    shell: "bg-[#eef2e9] text-[#183126]",
    panel: "border-[#9b1c31]/20 bg-[#fffdf8]/90 shadow-[0_30px_80px_-45px_rgba(24,73,53,0.55)]",
    accent: "text-[#9b1c31]",
    chip: "border-[#1f5c43]/25 bg-[#dfe9dd] text-[#174532]",
    icon: Snowflake,
  },
};

function relatedLabel(path: string): string {
  const label = path
    .split("/")
    .filter(Boolean)
    .pop()!
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
  if (path.startsWith("/classroom/")) {
    const minutes = path.match(/classroom\/(\d+)-minute/)?.[1];
    return minutes ? `${minutes} Minute Classroom Timer` : "Classroom Timer";
  }
  return label;
}

export function SceneTimerPage({ config }: { config: ScenePageConfig }) {
  const style = themeStyles[config.theme];
  const ThemeIcon = style.icon;
  const pageUrl = `${SITE_URL}${config.path}`;
  const structuredData = combineStructuredData(
    generateFAQStructuredData(config.faqs),
    generateSoftwareAppStructuredData({ name: config.title, description: config.metaDescription, url: pageUrl, minutes: config.durationMinutes }),
  );

  return (
    <div className={`min-h-screen overflow-hidden ${style.shell}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <div className="pointer-events-none fixed inset-0 opacity-40" aria-hidden="true">
        <div className="absolute -left-24 top-20 h-80 w-80 rounded-full border border-current/10" />
        <div className="absolute -right-20 top-48 h-56 w-56 rotate-12 rounded-[30%] border border-current/10" />
        <div className="absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-current/[0.035] blur-3xl" />
      </div>

      <header className="relative z-10 border-b border-current/10">
        <div className="container mx-auto flex items-center justify-between px-4 py-5">
          <Link href="/" className="inline-flex items-center gap-2 text-sm opacity-70 transition-opacity hover:opacity-100">
            <ArrowLeft className="h-4 w-4" /> All timers
          </Link>
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] opacity-70">
            <Sparkles className="h-4 w-4" /> Seasonal collection
          </span>
        </div>
      </header>

      <main className="relative z-10 container mx-auto px-4 py-12 md:py-16">
        <section className="mx-auto grid max-w-6xl items-end gap-10 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <div className={`mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] ${style.chip}`}>
              <ThemeIcon className="h-4 w-4" /> {config.eyebrow}
            </div>
            <h1 className="max-w-4xl font-serif text-5xl font-semibold leading-[0.95] tracking-[-0.045em] md:text-7xl">
              {config.title}
            </h1>
            <p className={`mt-6 max-w-2xl text-lg font-medium md:text-xl ${style.accent}`}>{config.subtitle}</p>
            <p className="mt-5 max-w-2xl text-base leading-8 opacity-75">{config.description}</p>
          </div>
          <div className={`rounded-[2rem] border p-6 backdrop-blur md:p-8 ${style.panel}`}>
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] opacity-55">Starts at</p>
                <p className="mt-1 font-serif text-3xl font-semibold">{config.durationMinutes} minutes</p>
              </div>
              <Clock3 className={`h-9 w-9 ${style.accent}`} />
            </div>
            <Timer initialMinutes={config.durationMinutes} initialSound={config.defaultSound} autoFocus />
          </div>
        </section>

        <section className="mx-auto mt-20 max-w-6xl">
          <div className="grid gap-px overflow-hidden rounded-[2rem] border border-current/10 bg-current/10 md:grid-cols-3">
            {config.highlights.map((item, index) => (
              <article key={item.title} className={`p-7 md:p-9 ${style.panel}`}>
                <span className={`font-mono text-sm font-bold ${style.accent}`}>0{index + 1}</span>
                <h2 className="mt-7 font-serif text-2xl font-semibold">{item.title}</h2>
                <p className="mt-3 leading-7 opacity-70">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-20 grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className={`text-xs font-bold uppercase tracking-[0.2em] ${style.accent}`}>Use the block well</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold tracking-tight">Ideas sized for this timer</h2>
            <p className="mt-4 leading-7 opacity-70">Choose one activity before pressing Start. A single clear outcome makes the countdown useful instead of merely decorative.</p>
          </div>
          <div className={`rounded-[2rem] border p-7 md:p-10 ${style.panel}`}>
            <ul className="grid gap-4 sm:grid-cols-2">
              {config.activities.map((activity) => (
                <li key={activity} className="flex items-start gap-3 leading-6">
                  <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${style.chip}`}><Check className="h-3.5 w-3.5" /></span>
                  {activity}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto mt-20 max-w-4xl">
          <div className="text-center">
            <p className={`text-xs font-bold uppercase tracking-[0.2em] ${style.accent}`}>Helpful details</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold">Frequently asked questions</h2>
          </div>
          <div className="mt-10 space-y-4">
            {config.faqs.map((faq) => (
              <article key={faq.question} className={`rounded-3xl border p-6 md:p-8 ${style.panel}`}>
                <h3 className="font-serif text-xl font-semibold">{faq.question}</h3>
                <p className="mt-3 leading-7 opacity-70">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <nav aria-label="Related timers" className="mx-auto mt-20 max-w-6xl border-t border-current/10 pt-10">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] opacity-55">Continue with another timer</p>
          <div className="flex flex-wrap gap-3">
            {config.relatedPaths.map((path) => (
              <Link key={path} href={path} className={`rounded-full border px-4 py-2 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${style.chip}`}>
                {relatedLabel(path)}
              </Link>
            ))}
          </div>
        </nav>
      </main>

      <div className="relative z-10 border-current/10 [&_footer]:border-current/10 [&_footer]:bg-transparent [&_footer]:text-current [&_footer_a]:text-current [&_footer_h4]:text-current">
        <SiteFooter copyright="Free seasonal timer with ambient background sound." />
      </div>
    </div>
  );
}

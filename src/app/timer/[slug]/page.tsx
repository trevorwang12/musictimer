import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Clock, ArrowLeft } from "lucide-react";
import Timer from "@/components/timer";
import {
  generateFAQStructuredData,
  generateSoftwareAppStructuredData,
  generateHowToStructuredData,
  combineStructuredData,
} from "@/lib/structured-data";
import { SITE_URL } from "@/lib/constants";
import { TIMER_REGISTRY, slugFor, minutesFromSlug, getRelatedTimers } from "@/lib/timer-registry";
import { SiteFooter } from "@/components/site-footer";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Only registry-approved durations are statically generated; any other slug 404s.
export const dynamicParams = false;

export async function generateStaticParams() {
  return TIMER_REGISTRY.map((entry) => ({
    slug: slugFor(entry.minutes),
  }));
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const minutes = minutesFromSlug(resolvedParams?.slug || '');

  if (!minutes) {
    return {
      title: "Timer Not Found",
      description: "The requested timer could not be found.",
    };
  }

  const pageUrl = `${SITE_URL}/timer/${slugFor(minutes)}`;
  const ogImageUrl = `${SITE_URL}/api/og?m=${minutes}`;
  const sceneMeta = TIMER_REGISTRY.find((e) => e.minutes === minutes)?.scene?.meta;
  const defaultKeywords = [
    `${minutes} minute timer`,
    'timer with music',
    'online timer',
    'countdown timer',
    'focus timer',
    'productivity timer',
    'study timer',
    'pomodoro timer',
    'background music timer',
  ];

  return {
    title: `${minutes} Minute Timer with Music – Free Online Countdown`,
    description: sceneMeta?.description ??
      `Start a free ${minutes}-minute countdown timer with relaxing music. Perfect for study, workout, meditation, or focus.`,
    keywords: (sceneMeta?.keywords ?? defaultKeywords).join(', '),
    authors: [{ name: 'Timer with Music' }],
    creator: 'Timer with Music',
    publisher: 'Timer with Music',
    category: 'Productivity',
    openGraph: {
      title: `${minutes} Minute Timer with Music – Free Online Countdown`,
      description: `Free ${minutes}-minute countdown timer with relaxing background music. Perfect for study, work, and focus sessions.`,
      url: pageUrl,
      siteName: 'Timer with Music',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${minutes} Minute Timer with Music`,
        },
      ],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${minutes} Minute Timer with Music`,
      description: `Free ${minutes}-minute countdown timer with relaxing background music`,
      images: [ogImageUrl],
      creator: '@timerwithmusic',
    },
    alternates: {
      canonical: pageUrl,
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
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
  };
}

export default async function TimerPage({ params }: PageProps) {
  const resolvedParams = await params;
  const minutes = minutesFromSlug(resolvedParams?.slug || '');

  // Unreachable while dynamicParams is false — kept for type narrowing and safety.
  if (!minutes) notFound();

  const relatedTimers = getRelatedTimers(minutes);
  const pageUrl = `${SITE_URL}/timer/${slugFor(minutes)}`;
  const scene = TIMER_REGISTRY.find((e) => e.minutes === minutes)?.scene;

  // Scene-specific copy overrides the shared template so duration pages are distinct.
  const intro =
    scene?.intro ??
    `Perfect for ${minutes === 1 ? 'quick focus bursts' :
      minutes <= 5 ? 'short focused sessions' :
      minutes <= 15 ? 'study sprints and focused work' :
      minutes === 25 ? 'pomodoro technique and deep work' :
      'extended focus sessions and deep work'}. Enjoy relaxing background music while you stay productive.`;

  // Scene FAQ first, then the shared functional questions (pause / offline).
  const faqs: { question: string; answer: string }[] = [
    ...(scene?.faq ?? []),
    {
      question: `Can I pause the ${minutes} minute timer?`,
      answer: 'Yes! You can pause and resume the timer at any time. The background music will also pause when you pause the timer.',
    },
    {
      question: 'Does this work without internet?',
      answer: 'Once loaded, the timer functionality works offline. However, you&apos;ll need an internet connection to load the background music initially.',
    },
  ];

  // Generate structured data
  const faqData = generateFAQStructuredData(faqs);

  const appData = generateSoftwareAppStructuredData({
    name: `${minutes} Minute Timer with Music`,
    description: `Free ${minutes}-minute countdown timer with relaxing background music. Perfect for study, work, and focus sessions.`,
    url: pageUrl,
    minutes,
  });

  const howToData = generateHowToStructuredData(minutes);

  const structuredData = combineStructuredData(faqData, appData, howToData);

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      
      <div className="min-h-screen bg-background">
        <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to All Timers
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 flex items-center justify-center gap-3">
            <Clock className="h-10 w-10 md:h-12 md:w-12 text-primary" />
            {minutes} Minute Timer with Music
          </h1>
          <p className="text-xl text-muted-foreground mb-6">
            Free Online Countdown
          </p>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            {intro}
          </p>
        </div>

        {/* Timer Component */}
        <div className="mb-12">
          <Timer initialMinutes={minutes} autoFocus={true} />
        </div>

        {/* Popular Uses (scene-specific) */}
        {scene?.useCases && (
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-6 text-center">
              Popular Uses for a {minutes} Minute Timer
            </h2>
            <div className="max-w-3xl mx-auto">
              <Card>
                <CardContent className="p-6">
                  <ul className="space-y-3 text-muted-foreground list-disc pl-5">
                    {scene.useCases.map((useCase) => (
                      <li key={useCase}>{useCase}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* Instructions */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-6 text-center">
            How to Use Your {minutes} Minute Timer
          </h2>
          <div className="max-w-3xl mx-auto">
            <Card>
              <CardContent className="p-6">
                <ol className="space-y-3 text-muted-foreground">
                  <li className="flex gap-3">
                    <span className="font-semibold text-primary">1.</span>
                    <span>Click the &quot;Start Timer&quot; button above to begin your {minutes}-minute countdown</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-semibold text-primary">2.</span>
                    <span>Choose your preferred background music or sound from the options</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-semibold text-primary">3.</span>
                    <span>Focus on your task while the timer counts down with relaxing music</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-semibold text-primary">4.</span>
                    <span>You&apos;ll get a notification when your {minutes} minutes are complete</span>
                  </li>
                </ol>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* FAQ specific to this timer duration */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-6 text-center">
            FAQ for {minutes} Minute Timer
          </h2>
          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq) => (
              <Card key={faq.question}>
                <CardHeader>
                  <CardTitle className="text-lg">{faq.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Related Timers */}
        {relatedTimers.length > 0 && (
          <section>
            <h2 className="text-2xl font-semibold mb-6 text-center">
              Looking for Another Timer?
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
              {relatedTimers.map((timerMinutes) => (
                <Link 
                  key={timerMinutes}
                  href={`/timer/${timerMinutes}-minutes-music`}
                  className="block"
                >
                  <Card className="text-center hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">{timerMinutes} min</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-sm text-muted-foreground">
                        With music
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
      </div>
    </>
  );
}


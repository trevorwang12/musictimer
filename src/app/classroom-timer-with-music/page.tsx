import { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Clock, ArrowLeft, Maximize, Bell, Music2 } from "lucide-react";
import ClassroomTimer from "@/components/classroom-timer";
import { SiteFooter } from "@/components/site-footer";
import { SITE_URL } from "@/lib/constants";
import {
  generateFAQStructuredData,
  generateSoftwareAppStructuredData,
  combineStructuredData,
} from "@/lib/structured-data";

const PAGE_URL = `${SITE_URL}/classroom-timer-with-music`;
const OG_IMAGE = `${SITE_URL}/api/og?mode=classroom`;

export const metadata: Metadata = {
  title: "Classroom Timer with Music – Free Fullscreen Timer for Teachers",
  description:
    "Free classroom timer with music for teachers. Fullscreen, projector-friendly countdown with a display readable from the back of the room, calming background sounds, and a clear end reminder. Perfect for transitions, brain breaks, and independent work.",
  keywords: [
    "classroom timer",
    "timer with music for teachers",
    "fullscreen timer",
    "projector timer",
    "classroom countdown",
    "brain break timer",
    "transition timer for class",
    "teacher timer",
  ].join(", "),
  authors: [{ name: "Timer with Music" }],
  creator: "Timer with Music",
  publisher: "Timer with Music",
  category: "Education",
  openGraph: {
    title: "Classroom Timer with Music – Free Fullscreen Timer for Teachers",
    description:
      "A projector-friendly classroom countdown with calming background music, a big display, and a clear end reminder.",
    url: PAGE_URL,
    siteName: "Timer with Music",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Classroom Timer with Music",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Classroom Timer with Music",
    description: "Fullscreen classroom timer with music — built for teachers",
    images: [OG_IMAGE],
    creator: "@timerwithmusic",
  },
  alternates: {
    canonical: PAGE_URL,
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
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

const CLASSROOM_FAQS = [
  {
    question: "How do I use this classroom timer on a projector?",
    answer:
      "Open the page, press the Fullscreen button, and the timer fills the screen with a countdown large enough to read from the back of the room. Use the preset buttons to switch between common class durations at any time.",
  },
  {
    question: "What durations work best in the classroom?",
    answer:
      "Use 3 minutes for brain breaks, 5 minutes for quick tasks and transitions, 10 minutes for independent work, 15 minutes for reading time, and 20 minutes for tests or writing. The preset buttons make switching instant.",
  },
  {
    question: "Does the calming music keep playing for the whole class period?",
    answer:
      "Yes. The selected background sound loops for the full countdown and stops when time is up, along with a big \"Time's Up\" banner and a clear alert, so students always know when to move on.",
  },
  {
    question: "Can I keep students on task without background music?",
    answer:
      "Yes. Choose the silent mode option in the sound settings — the timer still gives the visual countdown, progress bar, and end reminder, just without audio.",
  },
];

export default function ClassroomTimerPage() {
  const faqData = generateFAQStructuredData(CLASSROOM_FAQS);

  const appData = generateSoftwareAppStructuredData({
    name: "Classroom Timer with Music",
    description:
      "Free fullscreen classroom timer with calming background music for teachers. Projector-friendly countdown with classroom presets and a clear end reminder.",
    url: PAGE_URL,
  });

  const structuredData = combineStructuredData(faqData, appData);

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
          {/* Hero */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 flex items-center justify-center gap-3">
              <Clock className="h-10 w-10 md:h-12 md:w-12 text-primary" />
              Classroom Timer with Music
            </h1>
            <p className="text-xl text-muted-foreground mb-6">
              Fullscreen &amp; projector-friendly — built for teachers
            </p>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
              A distraction-free classroom countdown with calming background music, a display
              big enough to read from the back of the room, and a clear end reminder. Use it
              for transitions, brain breaks, independent work, reading time, and clean-up.
            </p>
          </div>

          {/* Interactive Classroom Timer */}
          <div className="mb-12">
            <ClassroomTimer />
          </div>

          {/* Why teachers use it */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-6 text-center">
              Why teachers use this classroom timer
            </h2>
            <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Maximize className="h-5 w-5 text-primary" />
                    Fullscreen &amp; projector-ready
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    One click hides every distraction and fills the screen with the countdown.
                    The oversized display and full-width progress bar are readable from the back
                    of any classroom.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Music2 className="h-5 w-5 text-primary" />
                    Calming background music
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Choose from soothing background sounds — rain, ocean, café, or white noise —
                    to keep the room calm and focused. Silent mode works too.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary" />
                    Clear end reminder
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    A big &quot;Time&apos;s Up&quot; banner plus an alert signal lets the whole class
                    know when the block is over — no clock-watching, no interrupting the lesson.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Popular uses */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-6 text-center">
              Popular classroom uses
            </h2>
            <div className="max-w-3xl mx-auto">
              <Card>
                <CardContent className="p-6">
                  <ul className="space-y-3 text-muted-foreground list-disc pl-5">
                    <li>Activity transitions — signal when to wrap up and move to the next station</li>
                    <li>Brain breaks between subjects — 3 minutes to reset and refocus</li>
                    <li>Independent work and centers — a visible countdown keeps students on pace</li>
                    <li>Reading time — 10 to 15 minutes of calm, focused reading</li>
                    <li>Clean-up sprints — make tidying the room a timed challenge</li>
                    <li>Tests and writing — 20 minutes of quiet, structured work time</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Classroom favorites: link into the core duration pages */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-6 text-center">
              Classroom favorites — timers by the minute
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
              {[
                { minutes: 5, label: "Quick Task" },
                { minutes: 10, label: "Independent Work" },
                { minutes: 15, label: "Reading Time" },
                { minutes: 20, label: "Test / Writing" },
              ].map((preset) => (
                <Link
                  key={preset.minutes}
                  href={`/timer/${preset.minutes}-minutes-music`}
                  className="block"
                >
                  <Card className="text-center hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">{preset.minutes} min</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-sm text-muted-foreground">{preset.label}</div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {/* How to use on a projector */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-6 text-center">
              How to use it on your classroom projector
            </h2>
            <div className="max-w-3xl mx-auto">
              <Card>
                <CardContent className="p-6">
                  <ol className="space-y-3 text-muted-foreground">
                    <li className="flex gap-3">
                      <span className="font-semibold text-primary">1.</span>
                      <span>Open this page and pick a preset (3, 5, 10, 15, or 20 minutes) or set your own duration</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-semibold text-primary">2.</span>
                      <span>Choose a calming background sound, or select silent mode for a quiet room</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-semibold text-primary">3.</span>
                      <span>Press Fullscreen so the countdown fills the screen — readable from anywhere in the room</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-semibold text-primary">4.</span>
                      <span>Press Start and let the timer keep everyone on track, ending with a clear &quot;Time&apos;s Up&quot; signal</span>
                    </li>
                  </ol>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* FAQ */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-6 text-center">
              Classroom Timer FAQ
            </h2>
            <div className="max-w-3xl mx-auto space-y-4">
              {CLASSROOM_FAQS.map((faq) => (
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
        </main>

        <SiteFooter copyright="Free classroom timer with calming background music." />
      </div>
    </>
  );
}

import Link from "next/link";
import { PopularTimerLinks } from "@/components/popular-timer-links";

interface SiteFooterProps {
  /** The tagline shown after "© 2025 Timer with Music." */
  copyright?: string;
}

/** Shared minimal footer used on all sub-pages. Links every indexable timer page
 *  so the whole site hangs together; registry additions propagate automatically. */
export function SiteFooter({ copyright = "Free online countdown timer." }: SiteFooterProps) {
  return (
    <footer className="border-t bg-muted/50 py-8 mt-12">
      <div className="container mx-auto px-4 text-center text-muted-foreground">
        <div className="mx-auto mb-6 max-w-md">
          <h4 className="font-medium mb-3 text-foreground">Popular Timers</h4>
          <PopularTimerLinks />
        </div>
        <div className="mb-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          <Link href="/classroom-timer-with-music" className="hover:text-foreground">Classroom</Link>
          <Link href="/charades-word-generator" className="hover:text-foreground">Charades Game</Link>
          <Link href="/lofi-pomodoro" className="hover:text-foreground">Lo-Fi Studio</Link>
          <Link href="/intermittent-fasting-timer" className="hover:text-foreground">Fasting Timer</Link>
          <Link href="/adhd-pomodoro-timer" className="hover:text-foreground">ADHD Timer</Link>
          <Link href="/ambient-noise-mixer" className="hover:text-foreground">Ambient Mixer</Link>
          <Link href="/tabata-timer-with-music" className="hover:text-foreground">Tabata</Link>
          <Link href="/timer/30-seconds-music" className="hover:text-foreground">30 Seconds</Link>
          <Link href="/fall-timer-with-music" className="hover:text-foreground">Fall</Link>
          <Link href="/halloween-timer-with-music" className="hover:text-foreground">Halloween</Link>
          <Link href="/christmas-timer-with-music" className="hover:text-foreground">Christmas</Link>
        </div>
        <div className="flex flex-wrap justify-center gap-6 mb-4">
          <Link href="/help" className="hover:text-foreground">Help</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link href="/terms" className="hover:text-foreground">Terms</Link>
          <a href="https://bonknewton.com/" rel="noopener" className="hover:text-foreground">Bonk Newton Trivia</a>
        </div>
        <p>&copy; 2026 Timer with Music. {copyright}</p>
      </div>
    </footer>
  );
}

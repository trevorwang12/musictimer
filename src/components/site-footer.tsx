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
        <div className="flex flex-wrap justify-center gap-6 mb-4">
          <Link href="/help" className="hover:text-foreground">Help</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link href="/terms" className="hover:text-foreground">Terms</Link>
        </div>
        <p>&copy; 2025 Timer with Music. {copyright}</p>
      </div>
    </footer>
  );
}

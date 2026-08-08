import Link from "next/link";
import { TIMER_REGISTRY, slugFor } from "@/lib/timer-registry";

/** Registry-driven list of every indexable timer page. Used in footers so every
 *  page is reachable from the home hub and every sub-page links back to the full
 *  set. Adding a registry entry automatically adds it here. */
export function PopularTimerLinks() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
      {TIMER_REGISTRY.map((entry) => (
        <Link
          key={entry.minutes}
          href={`/timer/${slugFor(entry.minutes)}`}
          className="text-muted-foreground hover:text-foreground"
        >
          {entry.minutes} Minute Timer
        </Link>
      ))}
    </div>
  );
}

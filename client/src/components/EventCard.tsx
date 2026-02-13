import { Link } from "wouter";
import { MapPin, Clock, Users2, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import VibeMeter from "@/components/VibeMeter";

type AnyEvent = any;

function formatWhen(d: any) {
  try {
    const date = new Date(d);
    return date.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return String(d ?? "");
  }
}

export default function EventCard({
  event,
  vibe = 62,
  className,
  testId,
}: {
  event: AnyEvent;
  vibe?: number;
  className?: string;
  testId?: string;
}) {
  const title = event?.title ?? "Untitled event";
  const location = event?.location ?? "TBA";
  const startAt = event?.startAt;
  const capacity = event?.capacity as number | null | undefined;

  return (
    <div className={cn("group uvb-card uvb-grain rounded-2xl overflow-hidden", className)} data-testid={testId}>
      <div className="relative">
        {event?.bannerUrl ? (
          <img
            src={event.bannerUrl}
            alt={title}
            className="h-36 w-full object-cover sm:h-40"
          />
        ) : (
          <div className="h-36 w-full bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/.22),transparent_60%),radial-gradient(circle_at_80%_10%,hsl(var(--accent)/.18),transparent_55%),linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02))]" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-background/10 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-lg font-extrabold text-white drop-shadow">{title}</div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-white/80">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/25 px-2 py-1">
                <Clock className="h-3.5 w-3.5 text-primary" />
                {startAt ? formatWhen(startAt) : "Time TBA"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/25 px-2 py-1">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                {location}
              </span>
              {typeof capacity === "number" ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/25 px-2 py-1">
                  <Users2 className="h-3.5 w-3.5 text-primary" />
                  {capacity} seats
                </span>
              ) : null}
            </div>
          </div>

          <Link
            href={`/events/${event?.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-extrabold text-white/90 transition-all hover:bg-white/16 group-hover:-translate-y-0.5 uvb-focus"
            data-testid={`open-event-${event?.id ?? "x"}`}
          >
            View
            <ArrowUpRight className="h-4 w-4 text-primary" />
          </Link>
        </div>
      </div>

      <div className="p-4">
        <VibeMeter value={vibe} label="Vibe Meter" />
        <div className="mt-3 line-clamp-2 text-sm text-muted-foreground">
          {event?.description ? String(event.description) : "No description yet — but the energy is building."}
        </div>
      </div>
    </div>
  );
}

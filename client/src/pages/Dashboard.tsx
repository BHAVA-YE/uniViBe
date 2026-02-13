import { useMemo } from "react";
import { Link } from "wouter";
import { CalendarDays, Crown, QrCode, Sparkles, ArrowUpRight, BadgeCheck } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import EventCard from "@/components/EventCard";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { useTrendingEvents } from "@/hooks/use-events";
import { useClubs } from "@/hooks/use-clubs";

function scoreEvent(e: any) {
  const cap = typeof e?.capacity === "number" ? e.capacity : 120;
  const base = Math.min(100, 35 + (cap % 60));
  const statusBoost = e?.status === "published" ? 12 : e?.status === "completed" ? 6 : 0;
  const now = Date.now();
  const start = e?.startAt ? new Date(e.startAt).getTime() : now + 1000 * 60 * 60 * 12;
  const hoursAway = Math.max(0, (start - now) / (1000 * 60 * 60));
  const timeBoost = Math.max(0, 18 - Math.min(18, hoursAway));
  return Math.round(Math.min(100, base + statusBoost + timeBoost));
}

export default function Dashboard() {
  const trending = useTrendingEvents({ windowHours: 72 });
  const clubs = useClubs();

  const trendingEvents = trending.data ?? [];
  const picks = useMemo(() => trendingEvents.slice(0, 6), [trendingEvents]);

  return (
    <AppShell>
      <SectionHeading
        eyebrow="Your campus feed"
        title={
          <>
            Tonight’s <span className="uvb-gradient-text">vibe</span>, curated.
          </>
        }
        description="Trending events, club momentum, and your next check-in — all in one place."
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground" data-testid="dash-go-trending">
              <Link href="/trending">
                <Sparkles className="mr-2 h-4 w-4" />
                Trending
              </Link>
            </Button>
            <Button
              asChild
              variant="secondary"
              className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
              data-testid="dash-go-checkin"
            >
              <Link href="/check-in">
                <QrCode className="mr-2 h-4 w-4 text-primary" />
                Check-in
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="uvb-card uvb-grain rounded-2xl p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-lg font-extrabold">Trending picks</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Fastest-rising events in the last 72 hours.
                </div>
              </div>

              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 transition-all hover:bg-white/10 uvb-focus"
                data-testid="dash-view-all-events"
              >
                View all
                <ArrowUpRight className="h-4 w-4 text-primary" />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {trending.isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-[260px] rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
                ))
              ) : trending.isError ? (
                <div className="sm:col-span-2">
                  <ErrorState
                    title="Couldn’t load trending events"
                    description={(trending.error as Error)?.message}
                    onRetry={() => trending.refetch()}
                    testId="dash-retry-trending"
                  />
                </div>
              ) : picks.length === 0 ? (
                <div className="sm:col-span-2">
                  <EmptyState
                    icon={<CalendarDays className="h-6 w-6" />}
                    title="No trending events yet"
                    description="Once events are published and students engage, the vibe shows up here."
                    actionLabel="Browse events"
                    onAction={() => (window.location.href = "/events")}
                    testId="dash-empty-browse"
                  />
                </div>
              ) : (
                picks.map((e: any) => (
                  <EventCard key={e.id} event={e} vibe={scoreEvent(e)} testId={`dash-event-${e.id}`} />
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="uvb-card uvb-grain rounded-2xl p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="text-base font-extrabold">Club momentum</div>
              <Link
                href="/leaderboard"
                className="text-sm font-semibold text-white/80 hover:text-white"
                data-testid="dash-leaderboard-link"
              >
                <span className="inline-flex items-center gap-2">
                  <Crown className="h-4 w-4 text-accent" />
                  Leaderboard
                </span>
              </Link>
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              A quick glance at who’s driving campus activity.
            </div>

            <div className="mt-4 space-y-2">
              {clubs.isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-12 rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
                ))
              ) : clubs.isError ? (
                <ErrorState
                  title="Couldn’t load clubs"
                  description={(clubs.error as Error)?.message}
                  onRetry={() => clubs.refetch()}
                  testId="dash-retry-clubs"
                />
              ) : (clubs.data ?? []).length === 0 ? (
                <EmptyState
                  icon={<Crown className="h-6 w-6" />}
                  title="No clubs yet"
                  description="Organizers can create clubs and start hosting events."
                  actionLabel="Create a club"
                  onAction={() => (window.location.href = "/organizer/clubs/new")}
                  testId="dash-create-club"
                />
              ) : (
                (clubs.data ?? [])
                  .slice(0, 5)
                  .map((c: any, idx: number) => (
                    <Link
                      key={c.id}
                      href={`/clubs/${c.id}`}
                      className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition-all hover:bg-white/8 uvb-focus"
                      data-testid={`dash-club-${c.id}`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold">
                          <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-xs font-black text-white/80">
                            {idx + 1}
                          </span>
                          {c.name}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">{c.category ?? "General"}</div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-white/50 transition group-hover:text-primary" />
                    </Link>
                  ))
              )}
            </div>
          </div>

          <div className="uvb-card uvb-grain rounded-2xl p-4 sm:p-6">
            <div className="text-base font-extrabold">Badges & recognition</div>
            <div className="mt-2 text-sm text-muted-foreground">
              Track participation and celebrate students with badges.
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Button
                asChild
                className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground"
                data-testid="dash-go-badges"
              >
                <Link href="/badges">
                  <BadgeCheck className="mr-2 h-4 w-4" />
                  Manage badges
                </Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
                data-testid="dash-go-organizer"
              >
                <Link href="/organizer">
                  <ArrowUpRight className="mr-2 h-4 w-4 text-primary" />
                  Organizer console
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

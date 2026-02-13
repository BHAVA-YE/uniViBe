import { useMemo } from "react";
import { Link } from "wouter";
import { Crown, Flame, Sparkles, ArrowUpRight } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import VibeMeter from "@/components/VibeMeter";
import { useClubs } from "@/hooks/use-clubs";
import { useEvents } from "@/hooks/use-events";
import { cn } from "@/lib/utils";

function scoreClub(club: any, events: any[]) {
  const mine = events.filter((e) => e?.clubId === club?.id);
  const published = mine.filter((e) => e?.status === "published").length;
  const total = mine.length;
  const recentBoost = Math.min(40, total * 8);
  const pubBoost = Math.min(35, published * 12);
  const categoryBoost = club?.category && club.category !== "General" ? 8 : 0;
  return Math.round(Math.min(100, 22 + recentBoost + pubBoost + categoryBoost));
}

export default function Leaderboard() {
  const clubsQ = useClubs();
  const eventsQ = useEvents({ windowHours: 168 });

  const clubs = clubsQ.data ?? [];
  const events = eventsQ.data ?? [];

  const ranked = useMemo(() => {
    const rows = clubs.map((c: any) => ({
      club: c,
      score: scoreClub(c, events),
      eventsCount: events.filter((e: any) => e?.clubId === c?.id).length,
    }));
    return rows.sort((a, b) => b.score - a.score);
  }, [clubs, events]);

  return (
    <AppShell>
      <SectionHeading
        eyebrow="Gamified engagement"
        title={
          <>
            Club <span className="uvb-gradient-text">Leaderboard</span>
          </>
        }
        description="Ranked by momentum: active events and published energy. (MVP heuristic until backend engagement metrics land.)"
        right={
          <div className="hidden items-center gap-2 sm:flex">
            <Link
              href="/trending"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 transition-all hover:bg-white/10"
              data-testid="leaderboard-trending"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              Trending
            </Link>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 transition-all hover:bg-white/10"
              data-testid="leaderboard-events"
            >
              <Flame className="h-4 w-4 text-accent" />
              Events
            </Link>
          </div>
        }
      />

      <div className="uvb-card uvb-grain rounded-2xl overflow-hidden">
        {clubsQ.isLoading || eventsQ.isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
            ))}
          </div>
        ) : clubsQ.isError || eventsQ.isError ? (
          <div className="p-6">
            <ErrorState
              title="Couldn’t load leaderboard"
              description={
                ((clubsQ.error as Error)?.message || "") + "\n" + ((eventsQ.error as Error)?.message || "")
              }
              onRetry={() => {
                clubsQ.refetch();
                eventsQ.refetch();
              }}
              testId="leaderboard-retry"
            />
          </div>
        ) : ranked.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Crown className="h-6 w-6" />}
              title="No clubs to rank"
              description="Create a club, publish events, and watch it climb."
              actionLabel="Create club"
              onAction={() => (window.location.href = "/organizer/clubs/new")}
              testId="leaderboard-empty-create"
            />
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {ranked.map((row, idx) => (
              <Link
                key={row.club.id}
                href={`/clubs/${row.club.id}`}
                className={cn(
                  "group block px-5 py-4 transition-all hover:bg-white/5",
                  idx === 0 ? "bg-[linear-gradient(90deg,rgba(0,0,0,0),hsl(var(--primary)/.08),rgba(0,0,0,0))]" : "",
                )}
                data-testid={`leaderboard-row-${row.club.id}`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 font-black">
                    {idx + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <div className="truncate text-sm font-extrabold">{row.club.name}</div>
                      {idx === 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-extrabold text-white/85">
                          <Crown className="h-3.5 w-3.5 text-accent" />
                          Top club
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{row.club.category ?? "General"}</span>
                      <span className="text-white/25">•</span>
                      <span>{row.eventsCount} events</span>
                    </div>
                    <div className="mt-3 max-w-md">
                      <VibeMeter value={row.score} label="Momentum" />
                    </div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-white/35 transition group-hover:text-primary" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

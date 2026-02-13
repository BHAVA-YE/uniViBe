import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Crown, PlusCircle, Search, Users } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useClubs } from "@/hooks/use-clubs";

export default function Clubs() {
  const clubsQ = useClubs();
  const [search, setSearch] = useState("");

  const clubs = clubsQ.data ?? [];
  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return clubs;
    return clubs.filter((c: any) => `${c?.name ?? ""} ${c?.category ?? ""} ${c?.description ?? ""}`.toLowerCase().includes(s));
  }, [clubs, search]);

  return (
    <AppShell>
      <SectionHeading
        eyebrow="Communities"
        title={
          <>
            Clubs that shape the <span className="uvb-gradient-text">culture</span>
          </>
        }
        description="Browse organizers, categories, and what they’re building next."
        right={
          <div className="flex items-center gap-2">
            <Button
              asChild
              className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground"
              data-testid="clubs-create"
            >
              <Link href="/organizer/clubs/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                Create club
              </Link>
            </Button>
            <Button
              asChild
              variant="secondary"
              className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
              data-testid="clubs-leaderboard"
            >
              <Link href="/leaderboard">
                <Crown className="mr-2 h-4 w-4 text-accent" />
                Leaderboard
              </Link>
            </Button>
          </div>
        }
      />

      <div className="uvb-card uvb-grain rounded-2xl p-4 sm:p-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clubs…"
            className="h-11 rounded-xl border-2 border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
            data-testid="clubs-search"
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clubsQ.isLoading ? (
          Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="h-40 rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
          ))
        ) : clubsQ.isError ? (
          <div className="sm:col-span-2 lg:col-span-3">
            <ErrorState
              title="Couldn’t load clubs"
              description={(clubsQ.error as Error)?.message}
              onRetry={() => clubsQ.refetch()}
              testId="clubs-retry"
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3">
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No clubs found"
              description="Try a different keyword — or create the first club."
              actionLabel="Create club"
              onAction={() => (window.location.href = "/organizer/clubs/new")}
              testId="clubs-empty-create"
            />
          </div>
        ) : (
          filtered.map((c: any) => (
            <Link
              key={c.id}
              href={`/clubs/${c.id}`}
              className={cn("uvb-card uvb-grain uvb-raise rounded-2xl p-5 block")}
              data-testid={`club-card-${c.id}`}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                  {c?.logoUrl ? (
                    <img src={c.logoUrl} alt={c.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-sm font-black text-white/70">{(c?.name ?? "C")[0]?.toUpperCase()}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-extrabold">{c?.name ?? "Untitled Club"}</div>
                  <div className="mt-1 inline-flex rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-bold text-white/75">
                    {c?.category ?? "General"}
                  </div>
                </div>
              </div>
              <div className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                {c?.description ? String(c.description) : "No description yet."}
              </div>
            </Link>
          ))
        )}
      </div>
    </AppShell>
  );
}

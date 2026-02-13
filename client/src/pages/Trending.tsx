import { useMemo, useState } from "react";
import { Flame, RefreshCw } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import QuickFilters from "@/components/QuickFilters";
import EventCard from "@/components/EventCard";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { useTrendingEvents } from "@/hooks/use-events";

function vibeFromIndex(i: number) {
  return Math.max(35, Math.min(100, 92 - i * 7));
}

export default function Trending() {
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState("");

  const q = useMemo(() => ({ windowHours: 72, search: applied || undefined }), [applied]);
  const trending = useTrendingEvents(q);

  const events = trending.data ?? [];

  return (
    <AppShell>
      <SectionHeading
        eyebrow="The Vibe Meter"
        title={
          <>
            Trending on campus <span className="uvb-gradient-text">right now</span>
          </>
        }
        description="A high-signal feed: what’s pulling people in, not just what exists."
        right={
          <Button
            variant="secondary"
            className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
            onClick={() => trending.refetch()}
            data-testid="trending-refresh"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        }
      />

      <QuickFilters
        search={search}
        setSearch={setSearch}
        onSubmit={() => setApplied(search.trim())}
        placeholder="Search trending events…"
        testIdPrefix="trending"
      />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {trending.isLoading ? (
          Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="h-[280px] rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
          ))
        ) : trending.isError ? (
          <div className="sm:col-span-2 lg:col-span-3">
            <ErrorState
              title="Couldn’t load trending"
              description={(trending.error as Error)?.message}
              onRetry={() => trending.refetch()}
              testId="trending-retry"
            />
          </div>
        ) : events.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3">
            <EmptyState
              icon={<Flame className="h-6 w-6" />}
              title="No heat yet"
              description="Try broadening your search or check back soon — the vibe updates fast."
              actionLabel="Clear search"
              onAction={() => {
                setSearch("");
                setApplied("");
              }}
              testId="trending-clear"
            />
          </div>
        ) : (
          events.map((e: any, i: number) => (
            <EventCard
              key={e.id ?? i}
              event={e}
              vibe={vibeFromIndex(i)}
              testId={`trending-event-${e.id ?? i}`}
            />
          ))
        )}
      </div>
    </AppShell>
  );
}

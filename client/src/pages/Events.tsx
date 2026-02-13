import { useMemo, useState } from "react";
import { CalendarDays, RefreshCw } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import QuickFilters from "@/components/QuickFilters";
import EventCard from "@/components/EventCard";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { useEvents } from "@/hooks/use-events";

export default function Events() {
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState("");

  const q = useMemo(() => ({ search: applied || undefined, windowHours: 168 }), [applied]);
  const eventsQuery = useEvents(q);

  const events = eventsQuery.data ?? [];

  return (
    <AppShell>
      <SectionHeading
        eyebrow="Explore"
        title={
          <>
            All events, one <span className="uvb-gradient-text">pulse</span>
          </>
        }
        description="Search, scan, and register — then show your QR at the door."
        right={
          <Button
            variant="secondary"
            className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
            onClick={() => eventsQuery.refetch()}
            data-testid="events-refresh"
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
        placeholder="Search all events…"
        testIdPrefix="events"
      />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {eventsQuery.isLoading ? (
          Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="h-[280px] rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
          ))
        ) : eventsQuery.isError ? (
          <div className="sm:col-span-2 lg:col-span-3">
            <ErrorState
              title="Couldn’t load events"
              description={(eventsQuery.error as Error)?.message}
              onRetry={() => eventsQuery.refetch()}
              testId="events-retry"
            />
          </div>
        ) : events.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3">
            <EmptyState
              icon={<CalendarDays className="h-6 w-6" />}
              title="No events found"
              description="Try a different keyword—or ask organizers to publish upcoming events."
              actionLabel="Clear search"
              onAction={() => {
                setSearch("");
                setApplied("");
              }}
              testId="events-clear"
            />
          </div>
        ) : (
          events.map((e: any, i: number) => (
            <EventCard key={e.id ?? i} event={e} vibe={55 + ((i * 9) % 40)} testId={`events-event-${e.id ?? i}`} />
          ))
        )}
      </div>
    </AppShell>
  );
}

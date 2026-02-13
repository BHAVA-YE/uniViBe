import { useMemo } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, CalendarDays, PlusCircle } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import EventCard from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { useClub, useClubs } from "@/hooks/use-clubs";
import { useEvents } from "@/hooks/use-events";

export default function ClubDetails() {
  const [, params] = useRoute("/clubs/:id");
  const id = Number(params?.id);

  const clubQ = useClub(id);
  const clubsQ = useClubs();
  const eventsQ = useEvents({ clubId: id });

  const club = clubQ.data as any;

  const clubName = useMemo(() => {
    if (club?.name) return String(club.name);
    const fallback = (clubsQ.data ?? []).find((c: any) => c.id === id);
    return fallback?.name ? String(fallback.name) : "Club";
  }, [club, clubsQ.data, id]);

  return (
    <AppShell>
      <div className="mb-4">
        <Link
          href="/clubs"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
          data-testid="club-back"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to clubs
        </Link>
      </div>

      {clubQ.isLoading ? (
        <div className="uvb-card uvb-grain rounded-2xl p-6 sm:p-8">
          <div className="h-8 w-2/3 rounded-xl bg-white/5 uvb-shimmer" />
          <div className="mt-3 h-5 w-1/2 rounded-xl bg-white/5 uvb-shimmer" />
          <div className="mt-6 h-28 rounded-2xl bg-white/5 uvb-shimmer" />
        </div>
      ) : clubQ.isError ? (
        <ErrorState
          title="Couldn’t load club"
          description={(clubQ.error as Error)?.message}
          onRetry={() => clubQ.refetch()}
          testId="club-retry"
        />
      ) : !club ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="Club not found"
          description="It may have been removed."
          actionLabel="Back to clubs"
          onAction={() => (window.location.href = "/clubs")}
          testId="club-notfound-back"
        />
      ) : (
        <>
          <SectionHeading
            eyebrow={club?.category ? String(club.category) : "CLUB"}
            title={
              <>
                {clubName} <span className="uvb-gradient-text">events</span>
              </>
            }
            description={club?.description ? String(club.description) : "No description yet."}
            right={
              <div className="flex items-center gap-2">
                <Button
                  asChild
                  className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground"
                  data-testid="club-create-event"
                >
                  <Link href="/organizer/events/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create event
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="secondary"
                  className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
                  data-testid="club-edit"
                >
                  <Link href={`/organizer/clubs/${id}/edit`}>Edit club</Link>
                </Button>
              </div>
            }
          />

          <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {eventsQ.isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[280px] rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
              ))
            ) : eventsQ.isError ? (
              <div className="sm:col-span-2 lg:col-span-3">
                <ErrorState
                  title="Couldn’t load events"
                  description={(eventsQ.error as Error)?.message}
                  onRetry={() => eventsQ.refetch()}
                  testId="club-events-retry"
                />
              </div>
            ) : (eventsQ.data ?? []).length === 0 ? (
              <div className="sm:col-span-2 lg:col-span-3">
                <EmptyState
                  icon={<CalendarDays className="h-6 w-6" />}
                  title="No events yet"
                  description="Create the first event for this club and start building momentum."
                  actionLabel="Create event"
                  onAction={() => (window.location.href = "/organizer/events/new")}
                  testId="club-events-empty-create"
                />
              </div>
            ) : (
              (eventsQ.data ?? []).map((e: any, i: number) => (
                <EventCard key={e.id ?? i} event={e} vibe={60 + ((i * 11) % 35)} testId={`club-event-${e.id ?? i}`} />
              ))
            )}
          </div>
        </>
      )}
    </AppShell>
  );
}

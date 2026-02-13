import { Link, useRoute } from "wouter";
import { ArrowLeft, Users2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { useEvent, useEventRegistrations } from "@/hooks/use-events";
import { Button } from "@/components/ui/button";

export default function OrganizerEventRegistrations() {
  const [, params] = useRoute("/organizer/events/:id/registrations");
  const eventId = Number(params?.id);

  const eventQ = useEvent(eventId);
  const regsQ = useEventRegistrations(eventId);

  const event = eventQ.data as any;

  return (
    <AppShell>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/events/${eventId}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
          data-testid="org-regs-back"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to event
        </Link>

        <Button
          variant="secondary"
          className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
          onClick={() => regsQ.refetch()}
          data-testid="org-regs-refresh"
        >
          Refresh
        </Button>
      </div>

      <SectionHeading
        eyebrow="Organizer"
        title={
          <>
            Registrations <span className="uvb-gradient-text">roster</span>
          </>
        }
        description={event?.title ? `Event: ${event.title}` : "View registered attendees and check-in status."}
      />

      {regsQ.isLoading ? (
        <div className="uvb-card uvb-grain rounded-2xl p-6 space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-14 rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
          ))}
        </div>
      ) : regsQ.isError ? (
        <ErrorState
          title="Couldn’t load roster"
          description={(regsQ.error as Error)?.message}
          onRetry={() => regsQ.refetch()}
          testId="org-regs-retry"
        />
      ) : (regsQ.data ?? []).length === 0 ? (
        <EmptyState
          icon={<Users2 className="h-6 w-6" />}
          title="No registrations yet"
          description="Once students register, they’ll appear here."
        />
      ) : (
        <div className="uvb-card uvb-grain rounded-2xl overflow-hidden">
          <div className="divide-y divide-white/10">
            {(regsQ.data ?? []).map((r: any, idx: number) => (
              <div
                key={r?.id ?? idx}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                data-testid={`org-regs-row-${r?.id ?? idx}`}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold">User: {String(r?.userId ?? "unknown")}</div>
                  <div className="mt-1 truncate font-mono text-[11px] text-white/60">Token: {String(r?.qrToken ?? "—")}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-extrabold text-white/80">
                    {r?.checkInAt ? "Checked in" : "Not checked in"}
                  </span>
                  <span className="inline-flex rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs font-bold text-white/65">
                    method: {String(r?.checkInMethod ?? "qr")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}

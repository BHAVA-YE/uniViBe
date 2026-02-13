import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { CheckCircle2, ScanLine, Search, ShieldAlert, Users2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError, redirectToLogin } from "@/lib/auth-utils";
import { useEvents, useCheckIn, useEventRegistrations } from "@/hooks/use-events";

export default function EventCheckIn() {
  const { toast } = useToast();

  const eventsQ = useEvents({ windowHours: 168 });
  const events = (eventsQ.data ?? []).filter((e: any) => e?.status !== "cancelled");

  const [eventId, setEventId] = useState<number>(() => Number(events[0]?.id ?? 0));
  const [qrToken, setQrToken] = useState("");
  const [search, setSearch] = useState("");

  // keep selection stable if list loads after
  useEffect(() => {
    if (!eventId && events[0]?.id) setEventId(Number(events[0].id));
  }, [eventId, events]);

  const selected = useMemo(() => events.find((e: any) => Number(e.id) === Number(eventId)), [events, eventId]);

  const checkIn = useCheckIn();
  const registrationsQ = useEventRegistrations(eventId);

  useEffect(() => {
    if (checkIn.isError) {
      const err = checkIn.error as Error;
      if (isUnauthorizedError(err)) return redirectToLogin((o) => toast(o as any));
      toast({ title: "Check-in failed", description: err.message, variant: "destructive" });
    }
  }, [checkIn.isError, checkIn.error, toast]);

  useEffect(() => {
    if (checkIn.isSuccess) {
      toast({ title: "Checked in", description: "Attendance verified." });
      setQrToken("");
      registrationsQ.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkIn.isSuccess]);

  const filteredRegs = useMemo(() => {
    const regs = registrationsQ.data ?? [];
    const s = search.trim().toLowerCase();
    if (!s) return regs;
    return regs.filter((r: any) =>
      JSON.stringify(r ?? {}).toLowerCase().includes(s),
    );
  }, [registrationsQ.data, search]);

  return (
    <AppShell>
      <SectionHeading
        eyebrow="QR-Loop"
        title={
          <>
            Event <span className="uvb-gradient-text">check‑in</span>
          </>
        }
        description="MVP: paste/enter a QR token to verify attendance. Camera scanning can come later."
        right={
          <div className="hidden sm:flex items-center gap-2">
            <Button
              asChild
              variant="secondary"
              className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
              data-testid="checkin-go-events"
            >
              <Link href="/events">Browse events</Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="uvb-card uvb-grain rounded-2xl p-5 sm:p-6">
            <div className="text-base font-extrabold">1) Choose event</div>
            <div className="mt-2 text-sm text-muted-foreground">
              Select the event you’re checking attendees into.
            </div>

            {eventsQ.isLoading ? (
              <div className="mt-4 h-11 rounded-xl bg-white/5 uvb-shimmer" />
            ) : eventsQ.isError ? (
              <div className="mt-4">
                <ErrorState
                  title="Couldn’t load events"
                  description={(eventsQ.error as Error)?.message}
                  onRetry={() => eventsQ.refetch()}
                  testId="checkin-retry-events"
                />
              </div>
            ) : events.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={<ShieldAlert className="h-6 w-6" />}
                  title="No events available"
                  description="Create/publish an event first."
                  actionLabel="Create event"
                  onAction={() => (window.location.href = "/organizer/events/new")}
                  testId="checkin-empty-create"
                />
              </div>
            ) : (
              <select
                className="mt-4 h-11 w-full rounded-xl border-2 border-white/10 bg-white/5 px-3 text-sm font-semibold text-white focus:border-primary focus:ring-4 focus:ring-ring/15"
                value={eventId}
                onChange={(e) => setEventId(Number(e.target.value))}
                data-testid="checkin-event-select"
              >
                {events.map((e: any) => (
                  <option key={e.id} value={e.id} className="bg-background">
                    {e.title}
                  </option>
                ))}
              </select>
            )}

            <div className="mt-6 text-base font-extrabold">2) Enter QR token</div>
            <div className="mt-2 text-sm text-muted-foreground">
              Paste the token (from attendee QR) and verify instantly.
            </div>

            <Input
              value={qrToken}
              onChange={(e) => setQrToken(e.target.value)}
              placeholder="qr_token…"
              className="mt-4 h-11 rounded-xl border-2 border-white/10 bg-white/5 font-mono text-xs text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
              data-testid="checkin-token"
            />

            <Button
              onClick={() => {
                if (!eventId) {
                  toast({ title: "Choose an event", description: "Select the event first.", variant: "destructive" });
                  return;
                }
                checkIn.mutate({ eventId, payload: { qrToken } });
              }}
              disabled={!eventId || qrToken.trim().length < 10 || checkIn.isPending}
              className="mt-3 h-11 w-full rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_18px_60px_hsl(var(--primary)/.16)] hover:shadow-[0_22px_70px_hsl(var(--primary)/.22)] disabled:opacity-50"
              data-testid="checkin-submit"
            >
              <ScanLine className="mr-2 h-4 w-4" />
              {checkIn.isPending ? "Verifying…" : "Verify check‑in"}
            </Button>

            {selected ? (
              <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                  Selected event
                </div>
                <div className="mt-2 text-sm font-extrabold">{selected.title}</div>
                <div className="mt-1 text-xs text-muted-foreground">{selected.location || "TBA"}</div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="uvb-card uvb-grain rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="text-base font-extrabold">Registrations</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Live roster view (depends on backend endpoint).
                </div>
              </div>

              <div className="relative sm:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search roster…"
                  className="h-11 rounded-xl border-2 border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                  data-testid="checkin-roster-search"
                />
              </div>
            </div>

            <div className="mt-4">
              {!eventId ? (
                <EmptyState
                  icon={<Users2 className="h-6 w-6" />}
                  title="Select an event"
                  description="Choose an event to view its roster."
                />
              ) : registrationsQ.isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-14 rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
                  ))}
                </div>
              ) : registrationsQ.isError ? (
                <ErrorState
                  title="Couldn’t load registrations"
                  description={(registrationsQ.error as Error)?.message}
                  onRetry={() => registrationsQ.refetch()}
                  testId="checkin-retry-registrations"
                />
              ) : filteredRegs.length === 0 ? (
                <EmptyState
                  icon={<Users2 className="h-6 w-6" />}
                  title="No registrations"
                  description="No one has registered (or the endpoint isn’t implemented yet)."
                />
              ) : (
                <div className="space-y-2">
                  {filteredRegs.slice(0, 50).map((r: any, idx: number) => {
                    const checkedIn = Boolean(r?.checkInAt);
                    return (
                      <div
                        key={r?.id ?? idx}
                        className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                        data-testid={`checkin-roster-row-${r?.id ?? idx}`}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-extrabold">
                            User: {String(r?.userId ?? "unknown")}
                          </div>
                          <div className="mt-1 truncate font-mono text-[11px] text-white/60">
                            Token: {String(r?.qrToken ?? "—")}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {checkedIn ? (
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-extrabold text-white/85">
                              <CheckCircle2 className="h-4 w-4 text-accent" />
                              Checked in
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs font-extrabold text-white/70">
                              Pending
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-4 text-xs text-muted-foreground">
              Showing up to 50 entries. Use search to filter by token/userId.
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

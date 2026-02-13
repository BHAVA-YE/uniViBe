import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { QRCodeCanvas } from "qrcode.react";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Clock,
  MapPin,
  QrCode,
  ShieldCheck,
  Ticket,
  Users2,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError, redirectToLogin } from "@/lib/auth-utils";
import { useEvent, useMyQr, useRegisterForEvent } from "@/hooks/use-events";

function formatWhen(d: any) {
  try {
    const date = new Date(d);
    return date.toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(d ?? "");
  }
}

export default function EventDetails() {
  const [, params] = useRoute("/events/:id");
  const [, setLocation] = useLocation();
  const id = Number(params?.id);

  const { toast } = useToast();
  const eventQ = useEvent(id);
  const reg = useRegisterForEvent();
  const myQr = useMyQr(id);

  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    if (reg.isError) {
      const err = reg.error as Error;
      if (isUnauthorizedError(err)) return redirectToLogin((o) => toast(o as any));
      toast({
        title: "Registration failed",
        description: err.message,
        variant: "destructive",
      });
    }
  }, [reg.isError, reg.error, toast]);

  useEffect(() => {
    if (reg.isSuccess) {
      toast({
        title: "Registered",
        description: "Your spot is reserved. Open your QR when you arrive.",
      });
      setShowQr(true);
    }
  }, [reg.isSuccess, toast]);

  const e = eventQ.data as any;

  const headerRight = useMemo(() => {
    const disabled = reg.isPending || eventQ.isLoading || !id;
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
          onClick={() => setShowQr((s) => !s)}
          data-testid="event-toggle-qr"
        >
          <QrCode className="mr-2 h-4 w-4 text-primary" />
          {showQr ? "Hide QR" : "Show QR"}
        </Button>
        <Button
          onClick={() => reg.mutate(id)}
          disabled={disabled}
          className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_18px_60px_hsl(var(--primary)/.16)] hover:shadow-[0_22px_70px_hsl(var(--primary)/.22)]"
          data-testid="event-register"
        >
          <Ticket className="mr-2 h-4 w-4" />
          {reg.isPending ? "Registering…" : "Register"}
        </Button>
      </div>
    );
  }, [reg, eventQ.isLoading, id, showQr]);

  return (
    <AppShell>
      <div className="mb-4">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
          data-testid="event-back"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to events
        </Link>
      </div>

      {eventQ.isLoading ? (
        <div className="uvb-card uvb-grain rounded-2xl p-6 sm:p-8">
          <div className="h-7 w-2/3 rounded-xl bg-white/5 uvb-shimmer" />
          <div className="mt-3 h-5 w-1/2 rounded-xl bg-white/5 uvb-shimmer" />
          <div className="mt-6 h-40 rounded-2xl bg-white/5 uvb-shimmer" />
        </div>
      ) : eventQ.isError ? (
        <ErrorState
          title="Couldn’t load event"
          description={(eventQ.error as Error)?.message}
          onRetry={() => eventQ.refetch()}
          testId="event-retry"
        />
      ) : !e ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="Event not found"
          description="It may have been removed or never existed."
          actionLabel="Go back"
          onAction={() => setLocation("/events")}
          testId="event-notfound-back"
        />
      ) : (
        <>
          <SectionHeading
            eyebrow={e?.status ? String(e.status).toUpperCase() : "EVENT"}
            title={
              <span className="leading-tight">
                {e.title} <span className="uvb-gradient-text">•</span> {e?.location || "TBA"}
              </span>
            }
            description={e?.description ? String(e.description) : "No description yet."}
            right={headerRight}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="uvb-card uvb-grain overflow-hidden rounded-2xl">
                {e?.bannerUrl ? (
                  <img src={e.bannerUrl} alt={e.title} className="h-52 w-full object-cover sm:h-64" />
                ) : (
                  <div className="h-52 w-full bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/.22),transparent_60%),radial-gradient(circle_at_80%_10%,hsl(var(--accent)/.18),transparent_55%),linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02))] sm:h-64" />
                )}

                <div className="p-5 sm:p-6">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                        When
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-sm font-bold">
                        <Clock className="h-4 w-4 text-primary" />
                        {e?.startAt ? formatWhen(e.startAt) : "TBA"}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        Ends: {e?.endAt ? formatWhen(e.endAt) : "TBA"}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                        Where
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-sm font-bold">
                        <MapPin className="h-4 w-4 text-primary" />
                        {e?.location || "TBA"}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">Arrive 10 minutes early.</div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                        Seats
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-sm font-bold">
                        <Users2 className="h-4 w-4 text-primary" />
                        {typeof e?.capacity === "number" ? `${e.capacity} capacity` : "Open attendance"}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">First come, first served.</div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                        Verification
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-sm font-bold">
                        <ShieldCheck className="h-4 w-4 text-accent" />
                        QR-loop check-in
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">No proxy attendance.</div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl border border-white/10 bg-gradient-to-br from-white/6 to-white/2 p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                        <BadgeCheck className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-extrabold">Certificates</div>
                        <div className="mt-1 text-sm text-muted-foreground">
                          After the event completes, verified attendees can receive participation certificates.
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
                      onClick={() => (window.location.href = `/organizer/events/${id}/certificates`)}
                      data-testid="event-open-certificates"
                    >
                      View certificates
                    </Button>
                    <Button
                      variant="secondary"
                      className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
                      onClick={() => (window.location.href = `/organizer/events/${id}/registrations`)}
                      data-testid="event-open-registrations"
                    >
                      View registrations
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="uvb-card uvb-grain rounded-2xl p-5 sm:p-6">
                <div className="text-base font-extrabold">Your QR</div>
                <div className="mt-2 text-sm text-muted-foreground">
                  Register first, then show this token at the venue.
                </div>

                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                  {!showQr ? (
                    <div className="text-sm text-muted-foreground">
                      Tap “Show QR” when you’re ready. Keep it private.
                    </div>
                  ) : myQr.isLoading ? (
                    <div className="h-40 rounded-xl bg-white/5 uvb-shimmer" />
                  ) : myQr.isError ? (
                    <ErrorState
                      title="Couldn’t load your QR"
                      description={(myQr.error as Error)?.message}
                      onRetry={() => myQr.refetch()}
                      testId="event-qr-retry"
                    />
                  ) : !myQr.data?.qrToken ? (
                    <EmptyState
                      icon={<QrCode className="h-6 w-6" />}
                      title="No QR yet"
                      description="You may not be registered, or the event hasn’t issued tokens."
                      actionLabel="Register"
                      onAction={() => reg.mutate(id)}
                      testId="event-qr-register"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="rounded-2xl bg-white p-3">
                        <QRCodeCanvas value={myQr.data.qrToken} size={180} />
                      </div>
                      <div className="w-full">
                        <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                          Token
                        </div>
                        <div
                          className="mt-2 break-all rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs text-white/85"
                          data-testid="event-qr-token"
                        >
                          {myQr.data.qrToken}
                        </div>
                        <Button
                          className="mt-3 w-full rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground"
                          onClick={() => {
                            if (myQr.data?.qrToken) {
                              navigator.clipboard?.writeText(myQr.data.qrToken);
                            }
                          }}
                          data-testid="event-qr-copy"
                        >
                          Copy token
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 text-xs text-muted-foreground">
                  If scanning isn’t available, organizers can verify via manual token input.
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}

import { useEffect } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, BadgeCheck, RefreshCw, Send } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError, redirectToLogin } from "@/lib/auth-utils";
import { useEvent, useEventCertificates, useGenerateCertificates } from "@/hooks/use-events";

export default function OrganizerEventCertificates() {
  const [, params] = useRoute("/organizer/events/:id/certificates");
  const eventId = Number(params?.id);

  const { toast } = useToast();

  const eventQ = useEvent(eventId);
  const certsQ = useEventCertificates(eventId);
  const gen = useGenerateCertificates();

  useEffect(() => {
    if (gen.isError) {
      const err = gen.error as Error;
      if (isUnauthorizedError(err)) return redirectToLogin((o) => toast(o as any));
      toast({ title: "Generation failed", description: err.message, variant: "destructive" });
    }
  }, [gen.isError, gen.error, toast]);

  useEffect(() => {
    if (gen.isSuccess) {
      toast({
        title: "Generation queued",
        description: "Certificates are being generated. Refresh to see updates.",
      });
      certsQ.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gen.isSuccess]);

  const event = eventQ.data as any;
  const certs = certsQ.data ?? [];

  return (
    <AppShell>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/events/${eventId}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
          data-testid="org-certs-back"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to event
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
            onClick={() => certsQ.refetch()}
            data-testid="org-certs-refresh"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button
            className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground"
            onClick={() => gen.mutate(eventId)}
            disabled={gen.isPending}
            data-testid="org-certs-generate"
          >
            <Send className="mr-2 h-4 w-4" />
            {gen.isPending ? "Queueing…" : "Generate"}
          </Button>
        </div>
      </div>

      <SectionHeading
        eyebrow="Auto-Certify"
        title={
          <>
            Certificates <span className="uvb-gradient-text">engine</span>
          </>
        }
        description={event?.title ? `Event: ${event.title}` : "Generate and review certificates for verified attendees."}
      />

      {certsQ.isLoading ? (
        <div className="uvb-card uvb-grain rounded-2xl p-6 space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
          ))}
        </div>
      ) : certsQ.isError ? (
        <ErrorState
          title="Couldn’t load certificates"
          description={(certsQ.error as Error)?.message}
          onRetry={() => certsQ.refetch()}
          testId="org-certs-retry"
        />
      ) : certs.length === 0 ? (
        <EmptyState
          icon={<BadgeCheck className="h-6 w-6" />}
          title="No certificates yet"
          description="Click Generate after the event concludes and check-ins are verified."
          actionLabel="Generate"
          onAction={() => gen.mutate(eventId)}
          testId="org-certs-empty-generate"
        />
      ) : (
        <div className="uvb-card uvb-grain rounded-2xl overflow-hidden">
          <div className="divide-y divide-white/10">
            {certs.map((c: any, idx: number) => (
              <div
                key={c?.id ?? idx}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                data-testid={`org-certs-row-${c?.id ?? idx}`}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold">User: {String(c?.userId ?? "unknown")}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Status: <span className="font-bold text-white/80">{String(c?.status ?? "generated")}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {c?.pdfUrl ? (
                    <a
                      href={String(c.pdfUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10"
                      data-testid={`org-certs-open-${c?.id ?? idx}`}
                    >
                      Open PDF
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm font-semibold text-white/70">
                      PDF pending
                    </span>
                  )}
                  <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-extrabold text-white/80">
                    issued: {c?.issuedAt ? new Date(c.issuedAt).toLocaleDateString() : "—"}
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

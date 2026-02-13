import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation } from "wouter";
import { ArrowLeft, CalendarDays, Save, Sparkles } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError, redirectToLogin } from "@/lib/auth-utils";
import { useClubs } from "@/hooks/use-clubs";
import { useCreateEvent } from "@/hooks/use-events";

const formSchema = z.object({
  clubId: z.coerce.number().int().min(1, "Choose a club"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional().default(""),
  location: z.string().min(1, "Location is required"),
  bannerUrl: z.string().url("Banner URL must be a valid URL").optional().or(z.literal("")),
  startAt: z.string().min(1, "Start time is required"),
  endAt: z.string().min(1, "End time is required"),
  capacity: z.coerce.number().int().positive().optional(),
  isPublic: z.boolean().optional().default(true),
  status: z.enum(["draft", "published", "cancelled", "completed"]).optional().default("published"),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateEvent() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const clubsQ = useClubs();
  const create = useCreateEvent();

  const clubs = clubsQ.data ?? [];

  const defaultClubId = useMemo(() => clubs[0]?.id ?? 0, [clubs]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      clubId: defaultClubId,
      title: "",
      description: "",
      location: "",
      bannerUrl: "",
      startAt: "",
      endAt: "",
      capacity: undefined,
      isPublic: true,
      status: "published",
    },
  });

  useEffect(() => {
    if (create.isError) {
      const err = create.error as Error;
      if (isUnauthorizedError(err)) return redirectToLogin((o) => toast(o as any));
      toast({ title: "Couldn’t create event", description: err.message, variant: "destructive" });
    }
  }, [create.isError, create.error, toast]);

  useEffect(() => {
    if (create.isSuccess) {
      toast({ title: "Event created", description: "Your event is live (or saved as draft)." });
      setLocation("/events");
    }
  }, [create.isSuccess, setLocation, toast]);

  useEffect(() => {
    if (defaultClubId) {
      form.setValue("clubId", defaultClubId, { shouldValidate: true });
    }
  }, [defaultClubId, form]);

  return (
    <AppShell>
      <div className="mb-4">
        <Link
          href="/organizer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
          data-testid="create-event-back"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to organizer
        </Link>
      </div>

      <SectionHeading
        eyebrow="Organizer"
        title={
          <>
            Create an <span className="uvb-gradient-text">event</span>
          </>
        }
        description="Give students a reason to show up — then verify it with QR-loop check-in."
      />

      {clubsQ.isLoading ? (
        <div className="uvb-card uvb-grain rounded-2xl p-6 sm:p-8">
          <div className="h-7 w-2/3 rounded-xl bg-white/5 uvb-shimmer" />
          <div className="mt-3 h-5 w-1/2 rounded-xl bg-white/5 uvb-shimmer" />
          <div className="mt-6 h-40 rounded-2xl bg-white/5 uvb-shimmer" />
        </div>
      ) : clubsQ.isError ? (
        <ErrorState
          title="Couldn’t load clubs"
          description={(clubsQ.error as Error)?.message}
          onRetry={() => clubsQ.refetch()}
          testId="create-event-retry-clubs"
        />
      ) : clubs.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="Create a club first"
          description="Events must belong to a club. Make one in under a minute."
          actionLabel="Create club"
          onAction={() => (window.location.href = "/organizer/clubs/new")}
          testId="create-event-empty-club"
        />
      ) : (
        <div className="uvb-card uvb-grain rounded-2xl p-5 sm:p-7">
          <form
            onSubmit={form.handleSubmit((values: FormValues) => {
              create.mutate({
                clubId: values.clubId,
                title: values.title,
                description: values.description ?? "",
                location: values.location ?? "",
                bannerUrl: values.bannerUrl ? values.bannerUrl : null,
                startAt: new Date(values.startAt) as any,
                endAt: new Date(values.endAt) as any,
                capacity: values.capacity ?? null,
                isPublic: values.isPublic ?? true,
                status: values.status ?? "published",
                createdByUserId: null as any,
                createdAt: new Date() as any,
              } as any);
            })}
            className="space-y-5"
            data-testid="create-event-form"
          >
            <div>
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                Club
              </label>
              <select
                className="mt-2 h-11 w-full rounded-xl border-2 border-white/10 bg-white/5 px-3 text-sm font-semibold text-white focus:border-primary focus:ring-4 focus:ring-ring/15"
                {...form.register("clubId")}
                data-testid="create-event-clubId"
              >
                {clubs.map((c: any) => (
                  <option key={c.id} value={c.id} className="bg-background">
                    {c.name}
                  </option>
                ))}
              </select>
              {form.formState.errors.clubId ? (
                <div className="mt-2 text-sm text-destructive">{form.formState.errors.clubId.message}</div>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                  Title
                </label>
                <Input
                  {...form.register("title")}
                  placeholder="e.g., Hack Night: Build & Ship"
                  className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                  data-testid="create-event-title"
                />
                {form.formState.errors.title ? (
                  <div className="mt-2 text-sm text-destructive">{form.formState.errors.title.message}</div>
                ) : null}
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                  Location
                </label>
                <Input
                  {...form.register("location")}
                  placeholder="Auditorium / Lab / Lawn…"
                  className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                  data-testid="create-event-location"
                />
                {form.formState.errors.location ? (
                  <div className="mt-2 text-sm text-destructive">{form.formState.errors.location.message}</div>
                ) : null}
              </div>
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                Description
              </label>
              <Textarea
                {...form.register("description")}
                placeholder="What should students expect? Agenda, speakers, requirements…"
                className="mt-2 min-h-28 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                data-testid="create-event-description"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                Banner URL (optional)
              </label>
              <Input
                {...form.register("bannerUrl")}
                placeholder="https://…"
                className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                data-testid="create-event-bannerUrl"
              />
              {form.formState.errors.bannerUrl ? (
                <div className="mt-2 text-sm text-destructive">{form.formState.errors.bannerUrl.message}</div>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                  Start
                </label>
                <Input
                  type="datetime-local"
                  {...form.register("startAt")}
                  className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white focus:border-primary focus:ring-4 focus:ring-ring/15"
                  data-testid="create-event-startAt"
                />
                {form.formState.errors.startAt ? (
                  <div className="mt-2 text-sm text-destructive">{form.formState.errors.startAt.message}</div>
                ) : null}
              </div>
              <div>
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                  End
                </label>
                <Input
                  type="datetime-local"
                  {...form.register("endAt")}
                  className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white focus:border-primary focus:ring-4 focus:ring-ring/15"
                  data-testid="create-event-endAt"
                />
                {form.formState.errors.endAt ? (
                  <div className="mt-2 text-sm text-destructive">{form.formState.errors.endAt.message}</div>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                  Capacity (optional)
                </label>
                <Input
                  type="number"
                  {...form.register("capacity")}
                  placeholder="e.g., 120"
                  className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                  data-testid="create-event-capacity"
                />
              </div>
              <div>
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                  Status
                </label>
                <select
                  className="mt-2 h-11 w-full rounded-xl border-2 border-white/10 bg-white/5 px-3 text-sm font-semibold text-white focus:border-primary focus:ring-4 focus:ring-ring/15"
                  {...form.register("status")}
                  data-testid="create-event-status"
                >
                  <option value="published" className="bg-background">
                    published
                  </option>
                  <option value="draft" className="bg-background">
                    draft
                  </option>
                  <option value="cancelled" className="bg-background">
                    cancelled
                  </option>
                  <option value="completed" className="bg-background">
                    completed
                  </option>
                </select>
              </div>
              <div className="flex items-end">
                <label className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <span className="text-sm font-bold text-white/90">Public</span>
                  <input
                    type="checkbox"
                    {...form.register("isPublic")}
                    className="h-5 w-5 accent-[hsl(var(--primary))]"
                    data-testid="create-event-isPublic"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 text-accent" />
                Students discover events faster when titles are specific.
              </div>

              <Button
                type="submit"
                disabled={create.isPending}
                className="h-11 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_18px_60px_hsl(var(--primary)/.16)] hover:shadow-[0_22px_70px_hsl(var(--primary)/.22)]"
                data-testid="create-event-submit"
              >
                <Save className="mr-2 h-4 w-4" />
                {create.isPending ? "Creating…" : "Create event"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

import { useEffect, useMemo } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import ErrorState from "@/components/ErrorState";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useClub, useUpdateClub } from "@/hooks/use-clubs";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError, redirectToLogin } from "@/lib/auth-utils";

const schema = z.object({
  name: z.string().min(2).optional(),
  category: z.string().min(1).optional(),
  description: z.string().optional(),
  logoUrl: z.string().url().optional().or(z.literal("")),
});
type FormValues = z.infer<typeof schema>;

export default function EditClub() {
  const [, params] = useRoute("/organizer/clubs/:id/edit");
  const id = Number(params?.id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const clubQ = useClub(id);
  const update = useUpdateClub();

  const club = clubQ.data as any;

  const defaults = useMemo(
    () => ({
      name: club?.name ?? "",
      category: club?.category ?? "General",
      description: club?.description ?? "",
      logoUrl: club?.logoUrl ?? "",
    }),
    [club],
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: defaults,
  });

  useEffect(() => {
    if (update.isError) {
      const err = update.error as Error;
      if (isUnauthorizedError(err)) return redirectToLogin((o) => toast(o as any));
      toast({ title: "Update failed", description: err.message, variant: "destructive" });
    }
  }, [update.isError, update.error, toast]);

  useEffect(() => {
    if (update.isSuccess) {
      toast({ title: "Club updated", description: "Changes saved." });
      setLocation(`/clubs/${id}`);
    }
  }, [update.isSuccess, setLocation, toast, id]);

  return (
    <AppShell>
      <div className="mb-4">
        <Link
          href={`/clubs/${id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
          data-testid="edit-club-back"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to club
        </Link>
      </div>

      {clubQ.isLoading ? (
        <div className="uvb-card uvb-grain rounded-2xl p-6 sm:p-8">
          <div className="h-7 w-2/3 rounded-xl bg-white/5 uvb-shimmer" />
          <div className="mt-3 h-5 w-1/2 rounded-xl bg-white/5 uvb-shimmer" />
          <div className="mt-6 h-40 rounded-2xl bg-white/5 uvb-shimmer" />
        </div>
      ) : clubQ.isError ? (
        <ErrorState
          title="Couldn’t load club"
          description={(clubQ.error as Error)?.message}
          onRetry={() => clubQ.refetch()}
          testId="edit-club-retry"
        />
      ) : (
        <>
          <SectionHeading
            eyebrow="Organizer"
            title={
              <>
                Edit <span className="uvb-gradient-text">{club?.name ?? "club"}</span>
              </>
            }
            description="Fine-tune the club identity students see."
          />

          <div className="uvb-card uvb-grain rounded-2xl p-5 sm:p-7">
            <form
              onSubmit={form.handleSubmit((vals) => {
                update.mutate({
                  id,
                  updates: {
                    name: vals.name,
                    category: vals.category,
                    description: vals.description,
                    logoUrl: vals.logoUrl ? vals.logoUrl : null,
                  } as any,
                });
              })}
              className="space-y-5"
              data-testid="edit-club-form"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                    Name
                  </label>
                  <Input
                    {...form.register("name")}
                    className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white focus:border-primary focus:ring-4 focus:ring-ring/15"
                    data-testid="edit-club-name"
                  />
                </div>
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                    Category
                  </label>
                  <Input
                    {...form.register("category")}
                    className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white focus:border-primary focus:ring-4 focus:ring-ring/15"
                    data-testid="edit-club-category"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                  Description
                </label>
                <Textarea
                  {...form.register("description")}
                  className="mt-2 min-h-28 rounded-xl border-2 border-white/10 bg-white/5 text-white focus:border-primary focus:ring-4 focus:ring-ring/15"
                  data-testid="edit-club-description"
                />
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                  Logo URL
                </label>
                <Input
                  {...form.register("logoUrl")}
                  className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white focus:border-primary focus:ring-4 focus:ring-ring/15"
                  data-testid="edit-club-logoUrl"
                />
              </div>

              <Button
                type="submit"
                disabled={update.isPending}
                className="h-11 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground"
                data-testid="edit-club-submit"
              >
                <Save className="mr-2 h-4 w-4" />
                {update.isPending ? "Saving…" : "Save changes"}
              </Button>
            </form>
          </div>
        </>
      )}
    </AppShell>
  );
}

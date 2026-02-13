import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Building2, Save } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError, redirectToLogin } from "@/lib/auth-utils";
import { useCreateClub } from "@/hooks/use-clubs";

const formSchema = z.object({
  name: z.string().min(2, "Club name must be at least 2 characters"),
  category: z.string().min(1, "Category is required").default("General"),
  description: z.string().optional().default(""),
  logoUrl: z.string().url("Logo URL must be a valid URL").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateClub() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const create = useCreateClub();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", category: "General", description: "", logoUrl: "" },
  });

  useEffect(() => {
    if (create.isError) {
      const err = create.error as Error;
      if (isUnauthorizedError(err)) return redirectToLogin((o) => toast(o as any));
      toast({ title: "Couldn’t create club", description: err.message, variant: "destructive" });
    }
  }, [create.isError, create.error, toast]);

  useEffect(() => {
    if (create.isSuccess) {
      toast({ title: "Club created", description: "You can now create events under this club." });
      setLocation("/clubs");
    }
  }, [create.isSuccess, setLocation, toast]);

  return (
    <AppShell>
      <div className="mb-4">
        <Link
          href="/organizer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
          data-testid="create-club-back"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to organizer
        </Link>
      </div>

      <SectionHeading
        eyebrow="Organizer"
        title={
          <>
            Create a <span className="uvb-gradient-text">club</span>
          </>
        }
        description="Clubs are the backbone of campus culture—give yours a clear identity."
      />

      <div className="uvb-card uvb-grain rounded-2xl p-5 sm:p-7">
        <form
          onSubmit={form.handleSubmit((values) => {
            create.mutate({
              name: values.name,
              category: values.category,
              description: values.description ?? "",
              logoUrl: values.logoUrl ? values.logoUrl : null,
              createdAt: new Date() as any,
            } as any);
          })}
          className="space-y-5"
          data-testid="create-club-form"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                Club name
              </label>
              <Input
                {...form.register("name")}
                placeholder="e.g., Robotics Society"
                className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                data-testid="create-club-name"
              />
              {form.formState.errors.name ? (
                <div className="mt-2 text-sm text-destructive">{form.formState.errors.name.message}</div>
              ) : null}
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                Category
              </label>
              <Input
                {...form.register("category")}
                placeholder="Tech, Culture, Sports…"
                className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                data-testid="create-club-category"
              />
              {form.formState.errors.category ? (
                <div className="mt-2 text-sm text-destructive">{form.formState.errors.category.message}</div>
              ) : null}
            </div>
          </div>

          <div>
            <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
              Description
            </label>
            <Textarea
              {...form.register("description")}
              placeholder="What is this club about?"
              className="mt-2 min-h-28 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
              data-testid="create-club-description"
            />
          </div>

          <div>
            <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
              Logo URL (optional)
            </label>
            <Input
              {...form.register("logoUrl")}
              placeholder="https://…"
              className="mt-2 h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
              data-testid="create-club-logoUrl"
            />
            {form.formState.errors.logoUrl ? (
              <div className="mt-2 text-sm text-destructive">{form.formState.errors.logoUrl.message}</div>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Building2 className="h-4 w-4 text-primary" />
              Tip: Keep it short, bold, and recognizable.
            </div>

            <Button
              type="submit"
              disabled={create.isPending}
              className="h-11 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_18px_60px_hsl(var(--primary)/.16)] hover:shadow-[0_22px_70px_hsl(var(--primary)/.22)]"
              data-testid="create-club-submit"
            >
              <Save className="mr-2 h-4 w-4" />
              {create.isPending ? "Creating…" : "Create club"}
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}

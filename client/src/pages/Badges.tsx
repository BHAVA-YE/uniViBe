import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, PlusCircle, Send, ShieldAlert } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useBadges, useCreateBadge, useAwardBadge } from "@/hooks/use-badges";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError, redirectToLogin } from "@/lib/auth-utils";

export default function Badges() {
  const { toast } = useToast();

  const badgesQ = useBadges();
  const create = useCreateBadge();
  const award = useAwardBadge();

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("badge");

  const [awardUserId, setAwardUserId] = useState("");
  const [awardBadgeId, setAwardBadgeId] = useState<number>(0);
  const [awardEventId, setAwardEventId] = useState<string>("");

  useEffect(() => {
    const err = (create.error || award.error) as Error | undefined;
    if (create.isError || award.isError) {
      if (err && isUnauthorizedError(err)) return redirectToLogin((o) => toast(o as any));
      toast({ title: "Action failed", description: err?.message ?? "Unknown error", variant: "destructive" });
    }
  }, [create.isError, award.isError, create.error, award.error, toast]);

  useEffect(() => {
    if (create.isSuccess) {
      toast({ title: "Badge created", description: "You can now award it to students." });
      setCode("");
      setName("");
      setDescription("");
      setIcon("badge");
      badgesQ.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [create.isSuccess]);

  useEffect(() => {
    if (award.isSuccess) {
      toast({ title: "Badge awarded", description: "Recognition delivered." });
      setAwardUserId("");
      setAwardEventId("");
    }
  }, [award.isSuccess, toast]);

  const badges = badgesQ.data ?? [];

  const selectedBadge = useMemo(() => badges.find((b: any) => Number(b?.id) === Number(awardBadgeId)), [badges, awardBadgeId]);

  return (
    <AppShell>
      <SectionHeading
        eyebrow="Gamification"
        title={
          <>
            Badges that <span className="uvb-gradient-text">reward</span> participation
          </>
        }
        description="Create new badges and award them to students. (User badges list endpoint not in manifest yet.)"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="uvb-card uvb-grain rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="text-base font-extrabold">Create badge</div>
              <Button
                onClick={() =>
                  create.mutate({
                    code,
                    name,
                    description,
                    icon,
                  } as any)
                }
                disabled={create.isPending || code.trim().length < 2 || name.trim().length < 2}
                className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground"
                data-testid="badges-create"
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                {create.isPending ? "Creating…" : "Create"}
              </Button>
            </div>

            <div className="mt-4 space-y-3">
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Code (e.g., FIRST_CHECKIN)"
                className="h-11 rounded-xl border-2 border-white/10 bg-white/5 font-mono text-xs text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                data-testid="badges-code"
              />
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name (e.g., First Check-in)"
                className="h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                data-testid="badges-name"
              />
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description (optional)…"
                className="min-h-24 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                data-testid="badges-description"
              />
              <Input
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="Icon keyword (optional) e.g., badge"
                className="h-11 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                data-testid="badges-icon"
              />
              <div className="text-xs text-muted-foreground">
                Tip: Keep codes stable; they become unique identifiers.
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="uvb-card uvb-grain rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="text-base font-extrabold">Award badge</div>
              <Button
                onClick={() =>
                  award.mutate({
                    userId: awardUserId,
                    badgeId: awardBadgeId,
                    eventId: awardEventId ? Number(awardEventId) : null,
                  } as any)
                }
                disabled={award.isPending || awardUserId.trim().length < 1 || !awardBadgeId}
                className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground"
                data-testid="badges-award"
              >
                <Send className="mr-2 h-4 w-4" />
                {award.isPending ? "Awarding…" : "Award"}
              </Button>
            </div>

            <div className="mt-4 space-y-3">
              <Input
                value={awardUserId}
                onChange={(e) => setAwardUserId(e.target.value)}
                placeholder="User ID (from auth)"
                className="h-11 rounded-xl border-2 border-white/10 bg-white/5 font-mono text-xs text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                data-testid="badges-award-userId"
              />
              <select
                className="h-11 w-full rounded-xl border-2 border-white/10 bg-white/5 px-3 text-sm font-semibold text-white focus:border-primary focus:ring-4 focus:ring-ring/15"
                value={awardBadgeId}
                onChange={(e) => setAwardBadgeId(Number(e.target.value))}
                data-testid="badges-award-badgeId"
              >
                <option value={0} className="bg-background">
                  Select badge…
                </option>
                {badges.map((b: any) => (
                  <option key={b.id} value={b.id} className="bg-background">
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
              <Input
                value={awardEventId}
                onChange={(e) => setAwardEventId(e.target.value)}
                placeholder="Event ID (optional)"
                className="h-11 rounded-xl border-2 border-white/10 bg-white/5 font-mono text-xs text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
                data-testid="badges-award-eventId"
              />
              {selectedBadge ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">
                    Selected
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-sm font-extrabold">
                    <BadgeCheck className="h-4 w-4 text-accent" />
                    {selectedBadge.name}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">{selectedBadge.description || "—"}</div>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-xs text-muted-foreground">
                  Choose a badge to preview it.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-12">
          <div className="uvb-card uvb-grain rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="text-base font-extrabold">All badges</div>
              <Button
                variant="secondary"
                className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
                onClick={() => badgesQ.refetch()}
                data-testid="badges-refresh"
              >
                Refresh
              </Button>
            </div>

            <div className="mt-4">
              {badgesQ.isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className="h-14 rounded-2xl border border-white/10 bg-white/5 uvb-shimmer" />
                  ))}
                </div>
              ) : badgesQ.isError ? (
                <ErrorState
                  title="Couldn’t load badges"
                  description={(badgesQ.error as Error)?.message}
                  onRetry={() => badgesQ.refetch()}
                  testId="badges-retry"
                />
              ) : badges.length === 0 ? (
                <EmptyState
                  icon={<ShieldAlert className="h-6 w-6" />}
                  title="No badges yet"
                  description="Create your first badge above."
                />
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {badges.map((b: any) => (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4"
                      data-testid={`badge-card-${b.id}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-extrabold">{b.name}</div>
                          <div className="mt-1 truncate font-mono text-[11px] text-white/60">{b.code}</div>
                        </div>
                        <span className="inline-flex rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs font-bold text-white/70">
                          icon: {String(b.icon ?? "badge")}
                        </span>
                      </div>
                      <div className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                        {b.description || "—"}
                      </div>
                      <Button
                        onClick={() => {
                          setAwardBadgeId(Number(b.id));
                          toast({ title: "Selected badge", description: `${b.name} ready to award.` });
                        }}
                        className="mt-3 w-full rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground"
                        data-testid={`badge-select-${b.id}`}
                      >
                        Select to award
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

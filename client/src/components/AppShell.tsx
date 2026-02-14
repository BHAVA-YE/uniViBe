import { PropsWithChildren, useMemo } from "react";
import { Link, useLocation } from "wouter";
import {
  Activity,
  BadgeCheck,
  Calculator,
  CalendarDays,
  Crown,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  ScanLine,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  testId: string;
};

const nav: NavItem[] = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard, testId: "nav-dashboard" },
  { href: "/trending", label: "Trending", icon: Sparkles, testId: "nav-trending" },
  { href: "/events", label: "Events", icon: CalendarDays, testId: "nav-events" },
  { href: "/clubs", label: "Clubs", icon: Users, testId: "nav-clubs" },
  { href: "/leaderboard", label: "Leaderboard", icon: Crown, testId: "nav-leaderboard" },
  { href: "/organizer", label: "Organizer", icon: PlusCircle, testId: "nav-organizer" },
  { href: "/badges", label: "Badges", icon: BadgeCheck, testId: "nav-badges" },
  { href: "/cgpa-calculator", label: "CGPA Calc", icon: Calculator, testId: "nav-cgpa" },
];

function AvatarOrb({ name, url }: { name: string; url?: string | null }) {
  const initials = useMemo(() => {
    const parts = name.trim().split(/\s+/).slice(0, 2);
    const letters = parts.map((p) => p[0]?.toUpperCase()).join("");
    return letters || "U";
  }, [name]);

  return (
    <div className="relative">
      <div className="absolute -inset-3 rounded-full bg-[radial-gradient(circle_at_30%_30%,hsl(var(--primary)/.25),transparent_55%)] blur-md" />
      <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/5">
        {url ? (
          <img src={url} alt={name} className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm font-bold tracking-wide text-white/90">{initials}</span>
        )}
      </div>
    </div>
  );
}

export default function AppShell({ children }: PropsWithChildren) {
  const [loc] = useLocation();
  const { user, isLoading, logout, isLoggingOut } = useAuth();

  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.email || "Campus Member";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 uvb-aurora" />
      <div className="pointer-events-none fixed inset-0 uvb-grid opacity-70" />

      <div className="relative mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <header className="sticky top-0 z-50 -mx-4 px-4 pt-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="uvb-glass uvb-grain rounded-2xl px-4 py-3 sm:px-5">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/app"
                className="group flex items-center gap-3 rounded-xl px-2 py-2 uvb-focus transition-all hover:bg-white/5"
                data-testid="brand-home"
              >
                <div className="relative">
                  <div className="absolute -inset-2 rounded-2xl bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/.35),transparent_60%)] blur-md opacity-70 transition-opacity group-hover:opacity-100" />
                  <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/0">
                    <Activity className="h-5 w-5 text-primary" />
                  </div>
                </div>
                <div className="leading-tight">
                  <div className="text-base font-extrabold tracking-tight">
                    <span className="uvb-gradient-text">Uni</span>ViBe
                  </div>
                  <div className="text-xs text-muted-foreground">Campus events, but alive.</div>
                </div>
              </Link>

              <div className="hidden items-center gap-2 md:flex">
                <Link
                  href="/check-in"
                  className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 transition-all hover:bg-white/8 hover:-translate-y-0.5"
                  data-testid="header-checkin"
                >
                  <ScanLine className="h-4 w-4 text-primary" />
                  Check-in
                </Link>

                <Link
                  href="/organizer/events/new"
                  className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-3 py-2 text-sm font-extrabold text-primary-foreground shadow-[0_18px_60px_hsl(var(--primary)/.18)] transition-all hover:shadow-[0_22px_70px_hsl(var(--primary)/.22)] hover:-translate-y-0.5"
                  data-testid="header-create-event"
                >
                  <PlusCircle className="h-4 w-4" />
                  Create Event
                </Link>
              </div>

              <div className="flex items-center gap-3">
                {!isLoading && user ? (
                  <>
                    <div className="hidden text-right sm:block">
                      <div className="text-sm font-bold">{displayName}</div>
                      <div className="text-xs text-muted-foreground">Signed in</div>
                    </div>
                    <AvatarOrb name={displayName} url={user?.profileImageUrl} />
                    <Button
                      variant="secondary"
                      className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
                      onClick={() => logout()}
                      disabled={isLoggingOut}
                      data-testid="logout"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <div className="h-10 w-56 max-w-[48vw] rounded-xl bg-white/5 uvb-shimmer" />
                )}
              </div>
            </div>

            <nav className="mt-3 flex gap-2 overflow-x-auto pb-1 md:hidden">
              {nav.map((item) => {
                const active = loc === item.href || (item.href !== "/app" && loc.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-testid={item.testId}
                    className={cn(
                      "flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-all",
                      active
                        ? "border-white/16 bg-white/10 text-white"
                        : "border-white/10 bg-white/5 text-white/80 hover:bg-white/8",
                    )}
                  >
                    <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-white/70")} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[240px_1fr] lg:gap-8">
          <aside className="hidden md:block">
            <div className="uvb-card uvb-grain sticky top-[92px] rounded-2xl p-3">
              <div className="px-3 pb-2 pt-2 text-xs font-extrabold uppercase tracking-[0.16em] text-white/60">
                Navigate
              </div>
              <div className="space-y-1">
                {nav.map((item) => {
                  const active =
                    loc === item.href || (item.href !== "/app" && loc.startsWith(item.href));
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      data-testid={item.testId}
                      className={cn(
                        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all",
                        active
                          ? "bg-gradient-to-r from-white/12 to-white/6 text-white"
                          : "text-white/80 hover:bg-white/6 hover:text-white",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-xl border transition-all",
                          active
                            ? "border-white/14 bg-white/10"
                            : "border-white/10 bg-white/5 group-hover:bg-white/8",
                        )}
                      >
                        <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-white/70")} />
                      </span>
                      <span className="flex-1">{item.label}</span>
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full transition-opacity",
                          active ? "bg-primary opacity-100" : "bg-white/30 opacity-0 group-hover:opacity-60",
                        )}
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>

          <main className="min-w-0">
            <div className="animate-uvb-fade-up">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}

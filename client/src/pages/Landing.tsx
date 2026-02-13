import { Link } from "wouter";
import { ArrowRight, BadgeCheck, QrCode, Sparkles, ShieldCheck, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

function Feature({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="uvb-card uvb-grain uvb-raise rounded-2xl p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
          <div className="text-primary">{icon}</div>
        </div>
        <div>
          <div className="text-base font-extrabold">{title}</div>
          <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</div>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 uvb-aurora" />
      <div className="pointer-events-none fixed inset-0 uvb-grid opacity-70" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-3 rounded-2xl bg-[radial-gradient(circle_at_30%_30%,hsl(var(--primary)/.28),transparent_62%)] blur-md" />
              <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="leading-tight">
              <div className="text-lg font-extrabold tracking-tight">
                <span className="uvb-gradient-text">Uni</span>ViBe
              </div>
              <div className="text-xs text-muted-foreground">Discover • Check-in • Certify</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/trending"
              className="hidden rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 transition-all hover:bg-white/10 sm:inline-flex"
              data-testid="landing-preview"
            >
              Preview vibe
            </Link>
            <Button
              asChild
              className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_18px_60px_hsl(var(--primary)/.16)] hover:shadow-[0_22px_70px_hsl(var(--primary)/.22)]"
              data-testid="landing-login"
            >
              <a href="/api/login">
                {isLoading ? "Loading…" : isAuthenticated ? "Open app" : "Log in"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        </header>

        <section className="mt-10 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              campus energy, made measurable
            </div>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Events that feel <span className="uvb-gradient-text">alive</span>.
              <br />
              Attendance that’s <span className="uvb-gradient-text">real</span>.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              UniViBe replaces noisy WhatsApp chains and paper sheets with a single, high-engagement
              hub: trending discovery, QR-loop check-ins, and auto certificates—built for real campus life.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                asChild
                className="h-11 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_18px_60px_hsl(var(--primary)/.18)] hover:shadow-[0_22px_70px_hsl(var(--primary)/.24)]"
                data-testid="landing-cta"
              >
                <a href="/api/login">
                  Enter UniViBe
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>

              <Link
                href="/events"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-white/90 transition-all hover:bg-white/10 uvb-focus"
                data-testid="landing-browse"
              >
                Browse events
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["No proxy", "QR check-ins"],
                ["Auto PDF", "Certificates"],
                ["Social proof", "Vibe meter"],
                ["Gamified", "Badges + ranks"],
              ].map(([a, b]) => (
                <div key={a} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <div className="text-sm font-extrabold">{a}</div>
                  <div className="text-xs text-muted-foreground">{b}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="uvb-glass uvb-grain rounded-3xl p-5 sm:p-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Feature
                  icon={<Sparkles className="h-5 w-5" />}
                  title="Trending Discovery"
                  description="Students see what’s rising right now — not a dead list."
                />
                <Feature
                  icon={<QrCode className="h-5 w-5" />}
                  title="QR-Loop Attendance"
                  description="Unique tokens per student. Scan or manually verify."
                />
                <Feature
                  icon={<BadgeCheck className="h-5 w-5" />}
                  title="Auto-Certify"
                  description="Generate certificates after verified check-ins."
                />
                <Feature
                  icon={<Trophy className="h-5 w-5" />}
                  title="Leaderboards"
                  description="Clubs compete on engagement — students participate more."
                />
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                    <ShieldCheck className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold">Built for organizers too</div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      Less manual work. More real attendance. Cleaner records.
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 text-xs text-muted-foreground">
                Tip: Use “Preview vibe” to explore (some endpoints may require login).
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-14 border-t border-white/10 pt-6 text-xs text-muted-foreground">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>© {new Date().getFullYear()} UniViBe — designed for campus momentum.</div>
            <div className="flex items-center gap-3">
              <Link href="/trending" className="hover:text-white" data-testid="landing-footer-trending">
                Trending
              </Link>
              <Link href="/events" className="hover:text-white" data-testid="landing-footer-events">
                Events
              </Link>
              <a href="/api/login" className="hover:text-white" data-testid="landing-footer-login">
                Login
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

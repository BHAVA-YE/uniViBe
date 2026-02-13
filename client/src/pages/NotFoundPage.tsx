import { Link } from "wouter";
import { Compass, Home, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 uvb-aurora" />
      <div className="pointer-events-none fixed inset-0 uvb-grid opacity-70" />

      <div className="relative mx-auto max-w-3xl px-4 pb-16 pt-16 sm:px-6 lg:px-8">
        <div className="uvb-glass uvb-grain rounded-3xl p-7 sm:p-10">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
              <Compass className="h-6 w-6 text-primary" />
            </div>
            <div>
              <div className="text-2xl font-extrabold">Page not found</div>
              <div className="mt-2 text-sm text-muted-foreground">
                That route doesn’t exist. But the campus vibe does.
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground"
              data-testid="404-home"
            >
              <Link href="/app">
                <Home className="mr-2 h-4 w-4" />
                Go to dashboard
              </Link>
            </Button>
            <Button
              asChild
              variant="secondary"
              className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
              data-testid="404-trending"
            >
              <Link href="/trending">
                <Sparkles className="mr-2 h-4 w-4 text-primary" />
                Trending
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

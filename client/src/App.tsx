import { Switch, Route } from "wouter";
import { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";

import { useAuth } from "@/hooks/use-auth";
import { redirectToLogin } from "@/lib/auth-utils";

import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Trending from "@/pages/Trending";
import Events from "@/pages/Events";
import EventDetails from "@/pages/EventDetails";
import Clubs from "@/pages/Clubs";
import ClubDetails from "@/pages/ClubDetails";
import Leaderboard from "@/pages/Leaderboard";
import OrganizerHub from "@/pages/OrganizerHub";
import CreateClub from "@/pages/CreateClub";
import EditClub from "@/pages/EditClub";
import CreateEvent from "@/pages/CreateEvent";
import EventCheckIn from "@/pages/EventCheckIn";
import OrganizerEventRegistrations from "@/pages/OrganizerEventRegistrations";
import OrganizerEventCertificates from "@/pages/OrganizerEventCertificates";
import Badges from "@/pages/Badges";
import CGPACalculator from "@/pages/CGPACalculator";
import OrganizerIndexRedirects from "@/pages/OrganizerIndexRedirects";
import NotFoundPage from "@/pages/NotFoundPage";

function AuthGateRoot() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <Landing />;
  return isAuthenticated ? <Dashboard /> : <Landing />;
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      redirectToLogin((o) => toast(o as any));
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) return <Landing />;
  if (!isAuthenticated) return <Landing />;
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      {/* Root: marketing for logged-out, dashboard for logged-in */}
      <Route path="/" component={AuthGateRoot} />

      {/* App */}
      <Route path="/app">
        <RequireAuth>
          <Dashboard />
        </RequireAuth>
      </Route>

      <Route path="/trending">
        <RequireAuth>
          <Trending />
        </RequireAuth>
      </Route>

      <Route path="/events">
        <RequireAuth>
          <Events />
        </RequireAuth>
      </Route>
      <Route path="/events/:id">
        <RequireAuth>
          <EventDetails />
        </RequireAuth>
      </Route>

      <Route path="/clubs">
        <RequireAuth>
          <Clubs />
        </RequireAuth>
      </Route>
      <Route path="/clubs/:id">
        <RequireAuth>
          <ClubDetails />
        </RequireAuth>
      </Route>

      <Route path="/leaderboard">
        <RequireAuth>
          <Leaderboard />
        </RequireAuth>
      </Route>

      <Route path="/check-in">
        <RequireAuth>
          <EventCheckIn />
        </RequireAuth>
      </Route>

      <Route path="/badges">
        <RequireAuth>
          <Badges />
        </RequireAuth>
      </Route>

      <Route path="/cgpa-calculator">
        <RequireAuth>
          <CGPACalculator />
        </RequireAuth>
      </Route>

      {/* Organizer */}
      <Route path="/organizer">
        <RequireAuth>
          <OrganizerHub />
        </RequireAuth>
      </Route>

      <Route path="/organizer/clubs/new">
        <RequireAuth>
          <CreateClub />
        </RequireAuth>
      </Route>
      <Route path="/organizer/clubs/:id/edit">
        <RequireAuth>
          <EditClub />
        </RequireAuth>
      </Route>

      <Route path="/organizer/events/new">
        <RequireAuth>
          <CreateEvent />
        </RequireAuth>
      </Route>

      <Route path="/organizer/events/:id/registrations">
        <RequireAuth>
          <OrganizerEventRegistrations />
        </RequireAuth>
      </Route>

      <Route path="/organizer/events/:id/certificates">
        <RequireAuth>
          <OrganizerEventCertificates />
        </RequireAuth>
      </Route>

      {/* Convenience redirects referenced by OrganizerHub */}
      <Route path="/organizer/events">
        <RequireAuth>
          <OrganizerIndexRedirects to="/events" />
        </RequireAuth>
      </Route>
      <Route path="/organizer/certificates">
        <RequireAuth>
          <OrganizerIndexRedirects to="/events" />
        </RequireAuth>
      </Route>

      {/* Fallback */}
      <Route component={NotFoundPage} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

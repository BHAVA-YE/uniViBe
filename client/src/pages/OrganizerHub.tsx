import { Link } from "wouter";
import { BadgeCheck, Building2, CalendarDays, PlusCircle, QrCode, ScanLine } from "lucide-react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import { cn } from "@/lib/utils";

function HubCard({
  icon,
  title,
  description,
  href,
  testId,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  testId: string;
}) {
  return (
    <Link
      href={href}
      className={cn("uvb-card uvb-grain uvb-raise rounded-2xl p-5 sm:p-6 block")}
      data-testid={testId}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
          <div className="text-primary">{icon}</div>
        </div>
        <div className="min-w-0">
          <div className="text-base font-extrabold">{title}</div>
          <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</div>
        </div>
      </div>
    </Link>
  );
}

export default function OrganizerHub() {
  return (
    <AppShell>
      <SectionHeading
        eyebrow="Organizer console"
        title={
          <>
            Build the <span className="uvb-gradient-text">vibe</span>
          </>
        }
        description="Create clubs and events, verify attendance, and trigger auto-certification."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <HubCard
          icon={<Building2 className="h-6 w-6" />}
          title="Create Club"
          description="Start a community hub for your team."
          href="/organizer/clubs/new"
          testId="org-create-club"
        />
        <HubCard
          icon={<PlusCircle className="h-6 w-6" />}
          title="Create Event"
          description="Publish an event with time, location, and capacity."
          href="/organizer/events/new"
          testId="org-create-event"
        />
        <HubCard
          icon={<ScanLine className="h-6 w-6" />}
          title="Check-in (QR Loop)"
          description="Verify attendees by token (camera scanning optional later)."
          href="/check-in"
          testId="org-checkin"
        />
        <HubCard
          icon={<CalendarDays className="h-6 w-6" />}
          title="Manage Events"
          description="Open event details, registrations, and certificates."
          href="/events"
          testId="org-manage-events"
        />
        <HubCard
          icon={<QrCode className="h-6 w-6" />}
          title="Registrations"
          description="View registration rosters for an event."
          href="/organizer/events"
          testId="org-registrations"
        />
        <HubCard
          icon={<BadgeCheck className="h-6 w-6" />}
          title="Certificates"
          description="Generate certificates for verified attendees."
          href="/organizer/certificates"
          testId="org-certificates"
        />
      </div>

      <div className="mt-6 uvb-card uvb-grain rounded-2xl p-5 sm:p-6">
        <div className="text-base font-extrabold">MVP note</div>
        <div className="mt-2 text-sm text-muted-foreground">
          Some organizer actions (like certificate generation) may return errors until backend endpoints are fully implemented.
          The UI is wired end-to-end to surface any missing API gaps.
        </div>
      </div>
    </AppShell>
  );
}

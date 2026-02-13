import { useEffect } from "react";
import { useLocation } from "wouter";

/**
 * Small utility page to map organizer links used in UI:
 * - /organizer/events -> redirect to /events (since no explicit manage page in manifest)
 * - /organizer/certificates -> redirect to /events (pick an event first)
 */
export default function OrganizerIndexRedirects({ to }: { to: string }) {
  const [, setLocation] = useLocation();
  useEffect(() => {
    setLocation(to);
  }, [setLocation, to]);
  return null;
}

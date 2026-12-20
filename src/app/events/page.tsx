import type { Metadata } from 'next';
import { getEvents } from '@/lib/content';
import { EventsExperience } from '@/components/events/EventsExperience';

export const metadata: Metadata = {
  title: 'Events',
  description:
    'Upcoming and past workshops, hackathons, talks, and competitions hosted by IEEE x GLEC.',
};

export default function EventsPage() {
  const events = getEvents();
  return <EventsExperience events={events} />;
}

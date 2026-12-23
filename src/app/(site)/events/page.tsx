import type { Metadata } from 'next';
import { getEvents, getSocieties } from '@/lib/content';
import { EventsExperience } from '@/components/events/EventsExperience';

export const metadata: Metadata = {
  title: 'Events',
  description:
    'Upcoming and past workshops, hackathons, talks, and competitions hosted by IEEE x GLEC.',
};

export default function EventsPage() {
  const events = getEvents();
  const societies = getSocieties().map(({ acronym, category }) => ({ acronym, category }));
  return <EventsExperience events={events} societies={societies} />;
}

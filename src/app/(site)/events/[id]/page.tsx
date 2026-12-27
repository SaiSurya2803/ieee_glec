import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Calendar, MapPin, Users, UsersRound } from 'lucide-react';
import { getEventById, getEventGallery, getEvents, getSiteConfig, getSocieties } from '@/lib/content';
import type { EventSociety } from '@/lib/types';
import { ShareLinks } from '@/components/articles/ShareLinks';
import { EventGallery } from '@/components/events/EventGallery';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { PageTitle } from '@/components/ui/PageTitle';

interface EventPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return getEvents().map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { id } = await params;
  const event = getEventById(id);
  if (!event) return { title: 'Event not found' };
  const { title, summary: description } = event;
  // The preview image comes from opengraph-image.tsx beside this file.
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      url: `/events/${id}`,
      siteName: getSiteConfig().name,
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

function getSocietyFact(code: EventSociety): { label: string; value: string } {
  const societies = getSocieties();
  if (code === 'All') {
    const affinity = societies
      .filter(({ category }) => category === 'Affinity Group')
      .map(({ acronym }) => acronym);
    return {
      label: 'Organised by',
      value: affinity.length > 0 ? `All societies & ${affinity.join(', ')}` : 'All societies',
    };
  }
  const society = societies.find(({ acronym }) => acronym === code);
  if (!society) return { label: 'Society', value: code };
  return {
    label: society.category === 'Affinity Group' ? 'Affinity Group' : 'Society',
    value: `${society.name} (${code})`,
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { id } = await params;
  const event = getEventById(id);
  if (!event) notFound();

  const isUpcoming = event.status === 'upcoming';
  const hasSchedule = event.schedule.length > 0;
  const hasSpeakers = event.speakers.length > 0;
  const jury = event.jury ?? [];
  const hasJury = jury.length > 0;
  const gallery = isUpcoming ? [] : await getEventGallery(event);
  const hasGallery = gallery.length > 0;

  const societyFact = getSocietyFact(event.society);

  const railItems: RailItem[] = [
    { id: 'event-header', label: 'Overview', sublabel: event.displayDate },
    { id: 'event-about', label: 'About' },
    ...(hasSchedule ? [{ id: 'event-schedule', label: 'Schedule' }] : []),
    ...(hasSpeakers ? [{ id: 'event-speakers', label: 'Speakers' }] : []),
    ...(hasJury ? [{ id: 'event-jury', label: 'Jury' }] : []),
    ...(hasGallery ? [{ id: 'event-gallery', label: 'Gallery' }] : []),
  ];

  return (
    <article className="relative pt-[var(--header-h)]">
      <ProgressRail items={railItems} ariaLabel="Event sections" />

      <header id="event-header" className="py-14 md:py-20">
        <div className="container-page has-side-rail">
          <Link
            href="/events"
            className="tap-area font-meta inline-flex items-center gap-2 text-[var(--dim)] transition-colors hover:text-[var(--accent-text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All events</span>
          </Link>

          <p className="mt-8 font-meta text-[11px] uppercase text-[var(--accent-text)]">
            {event.status} · {event.type}
          </p>
          <PageTitle className="font-display mt-4 max-w-4xl text-[clamp(2.1rem,4.2vw,3.6rem)] leading-[1.03] text-[var(--ink)] [overflow-wrap:anywhere]">
            {event.title}
          </PageTitle>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--dim)] md:text-lg">{event.summary}</p>

          <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Holds 16:9 until the poster loads, then takes the poster's own shape. */}
            {event.cover && (
              <Image
                src={event.cover}
                alt={event.coverAlt ?? ''}
                width={1200}
                height={675}
                sizes="(min-width: 1024px) 50vw, 100vw"
                preload
                style={{ aspectRatio: 'auto 16 / 9' }}
                className="max-h-[85svh] w-full border border-[var(--line)] bg-[var(--surface)] object-contain lg:col-span-7"
              />
            )}

            <div className={event.cover ? 'lg:col-span-5' : 'lg:col-span-12'}>
              {/* Without a poster beside them, the facts share one row on wide screens. */}
              <dl
                className={`divide-y divide-[var(--line)] border-y border-[var(--line)] ${
                  event.cover ? '' : 'md:flex md:gap-10 md:divide-y-0 md:*:flex-1'
                }`}
              >
                <Fact icon={Calendar} label="Date & time">
                  <time dateTime={event.date}>{event.displayDate}</time>
                  <span className="font-meta mt-0.5 block font-normal text-[var(--dim)]">
                    {event.time}
                  </span>
                </Fact>
                <Fact icon={MapPin} label="Venue">
                  {event.venue}
                </Fact>
                <Fact icon={UsersRound} label={societyFact.label}>
                  {societyFact.value}
                </Fact>
                {event.seats && (
                  <Fact icon={Users} label="Capacity">
                    {event.seats}
                  </Fact>
                )}
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {isUpcoming && event.registerUrl && (
                  <a
                    href={event.registerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
                  >
                    <span>Register now</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <ShareLinks title={event.title} />
              </div>
            </div>
          </div>
        </div>
      </header>

      <EventSection id="event-about" title="About this event">
        <div className="max-w-3xl space-y-4 text-base leading-relaxed text-[var(--dim)] md:text-lg">
          {event.description.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </EventSection>

      {hasSchedule && (
        <EventSection id="event-schedule" title="Schedule">
          <ol className="max-w-4xl divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {event.schedule.map((item) => (
              <li
                key={`${item.time}-${item.title}`}
                className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:gap-4"
              >
                <span className="font-meta pt-1 tabular-nums text-[var(--dim)] sm:col-span-3">
                  {item.time}
                </span>
                <div className="sm:col-span-9">
                  <h3 className="font-semibold text-[var(--ink)]">{item.title}</h3>
                  {item.detail && <p className="mt-0.5 text-sm text-[var(--dim)]">{item.detail}</p>}
                </div>
              </li>
            ))}
          </ol>
        </EventSection>
      )}

      {hasSpeakers && (
        <EventSection id="event-speakers" title="Speakers">
          <ul className="grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
            {event.speakers.map((speaker) => (
              <li key={speaker.name} className="border border-[var(--line)] bg-[var(--surface)] p-5">
                <h3 className="font-semibold text-[var(--ink)]">{speaker.name}</h3>
                <p className="font-meta mt-1 text-[var(--dim)]">{speaker.role}</p>
              </li>
            ))}
          </ul>
        </EventSection>
      )}

      {hasJury && (
        <EventSection id="event-jury" title="Jury">
          <ul className="grid max-w-4xl grid-cols-1 gap-4">
            {jury.map((juror) => (
              <li key={juror.name} className="border border-[var(--line)] bg-[var(--surface)] p-5 md:p-6">
                <h3 className="text-lg font-semibold text-[var(--ink)]">{juror.name}</h3>
                <p className="font-meta mt-1 text-[var(--dim)]">{juror.role}</p>
                {juror.about && (
                  <p className="mt-3 leading-relaxed text-[var(--dim)]">{juror.about}</p>
                )}
              </li>
            ))}
          </ul>
        </EventSection>
      )}

      {hasGallery && (
        <EventSection
          id="event-gallery"
          title="Gallery"
          note={`${gallery.length} ${gallery.length === 1 ? 'photo' : 'photos'}`}
        >
          <EventGallery images={gallery} />
        </EventSection>
      )}
    </article>
  );
}

function Fact({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Calendar;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="py-4">
      <dt className="font-meta flex items-center gap-1.5 text-[11px] uppercase text-[var(--dim)]">
        <Icon className="h-3 w-3" aria-hidden="true" />
        <span>{label}</span>
      </dt>
      <dd className="mt-1.5 text-base font-medium text-[var(--ink)]">{children}</dd>
    </div>
  );
}

function EventSection({
  id,
  title,
  note,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="border-t border-[var(--line)] py-14 md:py-20"
    >
      <div className="container-page has-side-rail">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
          <h2
            id={`${id}-heading`}
            className="font-display text-[clamp(1.9rem,3.8vw,3.2rem)] uppercase text-[var(--ink)]"
          >
            {title}
          </h2>
          {note && <span className="font-meta tabular-nums text-[var(--dim)]">{note}</span>}
        </div>
        {children}
      </div>
    </section>
  );
}

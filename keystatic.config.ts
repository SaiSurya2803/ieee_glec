import { collection, config, fields, singleton } from '@keystatic/core';

/**
 * The admin panel at /admin. Each field here must match the files in /content: Keystatic
 * refuses to open a file that has a field it does not know.
 */

// Set for the live site, where every save is a commit to this repository. Without it the
// panel edits the files on this computer, which only works in development.
const repo = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO?.trim();

const required = { isRequired: true, pattern: { regex: /\S/, message: 'This cannot be blank' } };

const text = (label: string, description?: string) =>
  fields.text({ label, description, validation: required });
const optionalText = (label: string, description?: string) => fields.text({ label, description });
const longText = (label: string, description?: string) =>
  fields.text({ label, description, multiline: true, validation: required });
const link = (label: string, description?: string) =>
  fields.url({ label, description, validation: { isRequired: true } });

/** A whole number, or the [PLACEHOLDER] marker while nobody knows it. */
const stat = (label: string) =>
  fields.text({
    label,
    description: 'A whole number. Keep [PLACEHOLDER] until you know it, and the site shows a dash.',
    defaultValue: '[PLACEHOLDER]',
    validation: {
      isRequired: true,
      pattern: { regex: /^(\d+|\[PLACEHOLDER\])$/, message: 'Enter a whole number, or [PLACEHOLDER]' },
    },
  });

const position = (description: string) =>
  fields.integer({ label: 'Position', description, validation: { isRequired: true, min: 1 } });

/** A name, with the short version of it that names the file and the page address. */
const nameWithSlug = (label: string, slugDescription: string) =>
  fields.slug({
    name: { label, validation: required },
    slug: {
      label: 'Short name',
      description: slugDescription,
      validation: {
        pattern: {
          regex: /^[a-z0-9]+(-[a-z0-9]+)*$/,
          message: 'Use small letters, numbers and single hyphens',
        },
      },
    },
  });

const image = (
  label: string,
  folder: 'events' | 'members' | 'articles',
  description?: string,
  isRequired = true,
) =>
  fields.image({
    label,
    description,
    directory: `public/images/${folder}`,
    publicPath: `/images/${folder}/`,
    validation: { isRequired },
  });

const links = (label: string) =>
  fields.array(
    fields.object({
      label: text('Name', 'For example LinkedIn'),
      href: link('Link', 'Starts with https:// or, for an email address, mailto:'),
      platform: fields.select({
        label: 'Icon',
        options: [
          { label: 'LinkedIn', value: 'linkedin' },
          { label: 'Instagram', value: 'instagram' },
          { label: 'GitHub', value: 'github' },
          { label: 'X', value: 'x' },
          { label: 'Email', value: 'email' },
          { label: 'Website', value: 'website' },
        ],
        defaultValue: 'linkedin',
      }),
    }),
    { label, itemLabel: (props) => props.fields.label.value || 'New link' },
  );

const person = (label: string) =>
  fields.object({ name: text('Name'), role: text('Role') }, { label });

const numberWithLabel = (label: string) =>
  fields.object(
    { label: text('Label'), value: stat('Number'), suffix: optionalText('After the number') },
    { label },
  );

export default config({
  storage: repo ? { kind: 'github', repo: repo as `${string}/${string}` } : { kind: 'local' },
  ui: {
    brand: { name: 'IEEE GLEC' },
    navigation: {
      Content: ['events', 'articles', 'members', 'societies'],
      Site: ['faqs', 'site'],
    },
  },
  collections: {
    events: collection({
      label: 'Events',
      path: 'content/events/*',
      format: 'json',
      slugField: 'title',
      columns: ['title', 'date'],
      schema: {
        title: nameWithSlug(
          'Title',
          'The end of the page address, /events/short-name. Do not change it once the link has been shared.',
        ),
        date: fields.date({
          label: 'Date',
          description: 'The event moves from Upcoming to Past by itself the day after.',
          validation: { isRequired: true },
        }),
        time: text('Time', 'For example 10:00 – 16:00'),
        venue: text('Venue'),
        type: fields.select({
          label: 'Type',
          options: [
            { label: 'Workshop', value: 'workshop' },
            { label: 'Hackathon', value: 'hackathon' },
            { label: 'Talk', value: 'talk' },
            { label: 'Competition', value: 'competition' },
          ],
          defaultValue: 'workshop',
        }),
        society: fields.relationship({
          label: 'Society',
          description: 'Leave empty when all societies and affinity groups run the event together.',
          collection: 'societies',
        }),
        cover: image(
          'Poster',
          'events',
          'Leave empty for an event page without a poster. Also the preview picture when the link is shared.',
          false,
        ),
        coverAlt: optionalText(
          'Poster description',
          'For people who cannot see the poster. Say what it shows.',
        ),
        summary: longText('Summary', 'One or two sentences for the events list.'),
        description: fields.array(longText('Paragraph'), {
          label: 'Full description',
          description: 'One item for each paragraph.',
          itemLabel: (props) => props.value || 'New paragraph',
          validation: { length: { min: 1 } },
        }),
        schedule: fields.array(
          fields.object({
            time: text('Time'),
            title: text('Title'),
            detail: optionalText('Detail'),
          }),
          {
            label: 'Schedule',
            itemLabel: (props) =>
              [props.fields.time.value, props.fields.title.value].filter(Boolean).join(' · ') ||
              'New schedule item',
          },
        ),
        speakers: fields.array(person('Speaker'), {
          label: 'Speakers',
          itemLabel: (props) => props.fields.name.value || 'New speaker',
        }),
        jury: fields.array(
          fields.object({
            name: text('Name'),
            role: text('Role'),
            about: fields.text({ label: 'About', multiline: true }),
          }),
          {
            label: 'Jury',
            description: 'For events that are judged. Leave empty otherwise.',
            itemLabel: (props) => props.fields.name.value || 'New jury member',
          },
        ),
        gallery: fields.array(
          fields.object({
            src: image('Photo', 'events', 'Up to about 2000 pixels wide, so that the page loads fast.'),
            alt: text('Photo description', 'For people who cannot see it. Say what is happening.'),
          }),
          {
            label: 'Photo gallery',
            description: 'Visitors see the photos once the event is past.',
            itemLabel: (props) => props.fields.alt.value || 'New photo',
          },
        ),
        registerUrl: fields.url({
          label: 'Registration link',
          description:
            'The Register button shows only while the event is upcoming and this is filled in.',
        }),
        seats: optionalText('Capacity', 'For example 45 seats · Individual'),
      },
    }),

    articles: collection({
      label: 'Articles',
      path: 'content/articles/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      slugField: 'title',
      columns: ['title', 'date', 'draft'],
      schema: {
        title: nameWithSlug(
          'Title',
          'The end of the page address, /articles/short-name. Do not change it once the link has been shared.',
        ),
        draft: fields.checkbox({
          label: 'Draft',
          description: 'Ticked: hidden from the live site. Untick it to publish.',
          defaultValue: true,
        }),
        date: fields.date({
          label: 'Date',
          defaultValue: { kind: 'today' },
          validation: { isRequired: true },
        }),
        author: text('Author'),
        authorRole: text('Author role', 'For example RAS Chapter Chair'),
        cover: image('Cover picture', 'articles', 'Wide pictures (16:9) fit best.'),
        tags: fields.array(text('Tag'), {
          label: 'Tags',
          itemLabel: (props) => props.value || 'New tag',
        }),
        excerpt: longText('Summary', 'One or two sentences for the articles list.'),
        featured: fields.checkbox({ label: 'Featured' }),
        // Tables and crossed-out text are off because the article page cannot show them.
        content: fields.mdx({
          label: 'Article',
          options: {
            heading: [2, 3],
            table: false,
            strikethrough: false,
            image: {
              directory: 'public/images/articles',
              publicPath: '/images/articles/',
              schema: { alt: text('Picture description', 'For people who cannot see it.') },
            },
          },
        }),
      },
    }),

    members: collection({
      label: 'Team members',
      path: 'content/members/*',
      format: 'json',
      slugField: 'name',
      columns: ['name', 'role', 'tenure', 'order'],
      schema: {
        name: nameWithSlug('Name', 'Names the file. Visitors do not see it.'),
        role: text('Role', 'For example Vice Chair'),
        tenure: fields.text({
          label: 'Tenure',
          description: 'The academic year, like 2025–26. The About page shows the newest one.',
          validation: {
            isRequired: true,
            pattern: { regex: /^\d{4}\s*[-–—]\s*\d{2}$/, message: 'Write it like 2025–26' },
          },
        }),
        order: position('1 comes first on the About page.'),
        photo: image('Photo', 'members', 'Upright photos fit best.'),
        department: text('Department'),
        year: text('Year of study', 'For example Third Year'),
        bio: longText('About'),
        focus: fields.array(text('Interest'), {
          label: 'Interests',
          itemLabel: (props) => props.value || 'New interest',
        }),
        ieeeMemberId: optionalText('IEEE Member ID', 'Shown at the bottom-left of the portrait card.'),
        email: optionalText('Email address', 'Used for the email icon.'),
        linkedin: fields.url({ label: 'LinkedIn profile', description: 'Used for the LinkedIn icon.' }),
        links: links('Links'),
      },
    }),

    societies: collection({
      label: 'Societies',
      path: 'content/societies/*',
      format: 'json',
      slugField: 'name',
      columns: ['name', 'acronym', 'order'],
      schema: {
        name: nameWithSlug('Name', 'Use the short form, like cs. Events refer to the society by it.'),
        acronym: text('Acronym', 'For example CS. It is also the filter on the Events page.'),
        category: fields.select({
          label: 'Category',
          options: [
            { label: 'Technical Society', value: 'Technical Society' },
            { label: 'Affinity Group', value: 'Affinity Group' },
          ],
          defaultValue: 'Technical Society',
        }),
        order: position('1 comes first on the Societies page.'),
        tagline: text('Tagline'),
        description: longText('Description'),
        chair: fields.object(
          { name: optionalText('Name'), role: text('Role') },
          { label: 'Chair' },
        ),
        coordinators: fields.array(person('Coordinator'), {
          label: 'Coordinators',
          itemLabel: (props) => props.fields.name.value || 'New coordinator',
        }),
        activities: fields.array(text('Activity'), {
          label: 'Activities',
          itemLabel: (props) => props.value || 'New activity',
        }),
        meetingCadence: text('Meetings', 'For example Every Wednesday · 17:00'),
        contactEmail: optionalText('Contact email'),
        url: link('Society website'),
        joinUrl: fields.url({ label: 'Official join page' }),
        stats: fields.object(
          { members: stat('Members'), eventsPerYear: stat('Events per year') },
          { label: 'Numbers' },
        ),
      },
    }),
  },

  singletons: {
    faqs: singleton({
      label: 'FAQs',
      path: 'content/faqs',
      format: 'json',
      schema: {
        items: fields.array(
          fields.object({ question: text('Question'), answer: longText('Answer') }),
          {
            label: 'Questions',
            description: 'Shown on the Membership page in this order. Drag to reorder.',
            itemLabel: (props) => props.fields.question.value || 'New question',
          },
        ),
      },
    }),

    site: singleton({
      label: 'Site settings',
      path: 'content/site',
      format: 'json',
      schema: {
        name: text('Branch name'),
        shortName: text('Short name'),
        tagline: longText('Tagline'),
        email: optionalText('Contact email'),
        phone: optionalText('Contact phone', 'Optional branch phone number'),
        socials: links('Social links'),
        stats: fields.object(
          {
            members: numberWithLabel('Members'),
            events: numberWithLabel('Events'),
            years: fields.object(
              { label: text('Label'), suffix: optionalText('After the number') },
              { label: 'Years', description: 'The number is counted from the founding year.' },
            ),
          },
          { label: 'Branch numbers' },
        ),
        location: text('Campus address'),
        campusLat: fields.number({
          label: 'Campus latitude',
          description: 'Where the pin lands. For example 17.5210817',
          validation: { isRequired: true, min: -90, max: 90 },
        }),
        campusLng: fields.number({
          label: 'Campus longitude',
          description: 'For example 78.3657296',
          validation: { isRequired: true, min: -180, max: 180 },
        }),
        foundedYear: fields.integer({
          label: 'Founding year',
          validation: { isRequired: true, min: 1900, max: 2100 },
        }),
        missionHeadline: text('Mission headline'),
        missionBody: longText('Mission text'),
        journey: fields.object(
          {
            prompt: text('Start button'),
            stops: fields.array(
              fields.object({
                place: text('Place'),
                caption: optionalText('Large line', 'When empty, the place is shown large instead.'),
              }),
              {
                label: 'Stops',
                description: 'Always seven, from New York to the college. The last one is the name beside the pin.',
                itemLabel: (props) => props.fields.place.value || 'New stop',
                validation: { length: { min: 7, max: 7 } },
              },
            ),
          },
          { label: 'Globe on the home page' },
        ),
        officialJoinUrl: link('IEEE join page'),
        joinFormUrl: fields.url({
          label: 'Join form',
          description:
            'The Google Form for joining the branch. While this is empty, the Membership page says that sign-up is not open yet.',
        }),
      },
    }),
  },
});

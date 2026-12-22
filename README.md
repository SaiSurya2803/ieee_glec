# IEEE x GLEC — Student Branch Website

A scroll-driven, editorial Next.js website for the **IEEE x GLEC** Student Branch, featuring a scroll-driven globe journey from New York to GLEC, smooth Lenis scrolling, GSAP ScrollTrigger scenes, a page and photo gallery for every event, light/dark modes, and editable JSON/MDX content under `/content`.

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Windows PowerShell note:** If script execution policy blocks `npm`, run `npm.cmd install` and `npm.cmd run dev`.

For a production build:

```bash
npm run build
npm run start
```

---

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + CSS custom properties (`--bg`, `--ink`, `--accent`, Light/Dark toggle)
- **Motion:** GSAP + ScrollTrigger + Lenis smooth scroll (`prefers-reduced-motion` supported)
- **Hero globe:** `cobe` (WebGL, about 8 KB), pinned and driven by ScrollTrigger
- **Typography:** `Archivo` (variable condensed display + grotesque body) & `JetBrains Mono`
- **Content:** Typed JSON & MDX files under `/content`

---

## Editing Content (`/content`)

Non-developers can update the entire site without touching React components. Every sample entry is clearly labelled `[PLACEHOLDER]` so you can find and replace it easily.

| File | Controls |
| :--- | :--- |
| `content/site.json` | Branch name, tagline, globe journey captions (`journey`), mission copy, founded year, stats, campus address and coordinates (`campusLat`, `campusLng`), email, socials, footer credit |
| `content/members.json` | Executive committee members, each with a `tenure` such as `2025–26`. `/about` shows the latest tenure, sorted by `order`; keep earlier teams in the file |
| `content/events.json` | Events: `date` (`YYYY-MM-DD`), `type`, `society` (`CS`, `CIS`, `RAS`, `WIE` or `All`), schedule, speakers, gallery (`src`, `alt`, `width`, `height`), and register URLs |
| `content/societies.json` | The four societies (CS, CIS, RAS, WIE) on `/societies` |
| `content/membership.json` | Benefits, comparison tiers, step-by-step onboarding timeline, and official IEEE join URL |
| `content/faqs.json` | FAQ questions and answers on `/membership` |
| `content/articles/*.mdx` | Articles index & reader pages with frontmatter (`title`, `date`, `author`, `authorRole`, `cover`, `tags`, `excerpt`, optional `draft`) |

Some values are worked out for you:

- **Upcoming or past:** set by the event's `date`, using today's date in India. An event stays upcoming through its own day. Pages rebuild at most once a day, on a visit, so the live site can take a day or so to catch up.
- **Years active:** counted from `foundedYear`.
- **Unknown numbers:** leave a stat's `value` as `"[PLACEHOLDER]"` and the site shows a dash. Replace it with a plain number, without quotes, when you have it.

### Adding a New Article

Create a new `.mdx` file under `content/articles/my-article.mdx`:

```mdx
---
title: "My Article Title"
date: "2027-01-15"
author: "Your Name"
authorRole: "Chapter Chair"
cover: "/images/articles/article-01.svg"
tags: ["Systems", "IEEE"]
excerpt: "One-line summary shown on the Articles index."
---

Write standard Markdown or MDX content here. `##` headings automatically populate the reading-progress side rail.
```

Add `draft: true` to the frontmatter to hide an unfinished article from the live site. Drafts still show when you run `npm run dev`.

---

## Home Page Globe

- **Words:** edit `journey` in `content/site.json`. Keep the four stops in the same order.
- **Last stop:** set `campusLat` and `campusLng` in the same file to the exact campus position.
- **Timing, views and country markers:** `src/components/home/globe/journey.ts`. Colours for each theme are in `palette.ts` beside it.
- **Still images:** `public/images/globe/` holds the globe's first frame for each theme. It shows while the globe loads, and in its place for visitors who prefer reduced motion or have no WebGL. If you change the colours or the starting view, replace these too.

## Home Page 3D Letters

- **Club font:** convert the font with [facetype.js](https://gero3.github.io/facetype.js/) and save it as `public/fonts/club-font.typeface.json`. Then restart the dev server, or rebuild. Until that file exists, the letters use `placeholder-bold.typeface.json`, a [PLACEHOLDER] font (Helvetiker Bold, free to use).
- **Feel and colours:** swipe speed, throw strength, gravity, particle counts and theme colours are all in `src/components/home/letters/tuning.ts`.
- **One scene at a time:** `src/components/home/scene-turn.ts` lets only the globe or the letters render, whichever fills more of the screen.
- **Original prototype:** `reference/falling-letters-demo.html`. The site does not use it.

## Motion and Fallbacks

- **Still home page:** the globe and the 3D letters become a picture and plain text when the visitor prefers reduced motion, WebGL is missing, the device reports 4 or fewer cores and 4 GB of memory or less, or the first frames run below 20 a second. The rules are in `src/components/home/scene-support.ts` and `scene-support-script.ts`. A slow device is remembered until the tab closes.
- **Page wipe:** `src/app/template.tsx` starts it, and `pageWipe` in `src/app/globals.css` sets its look and speed. The browser's back and forward buttons skip it.
- **Page titles:** use `<PageTitle>` (`src/components/ui/PageTitle.tsx`) for the `<h1>` of every new page.
- **Reduced motion** also switches off the wipe, the title animation and smooth scrolling. To try it in Chrome: DevTools > Rendering > Emulate CSS media feature prefers-reduced-motion.

## Events and Photo Galleries

Every entry in `content/events.json` gets its own page at `/events/<id>`. Keep an `id` the same once its link has been shared.

- **Poster:** `cover` is shown whole on the event page and is also the preview image when the link is shared. Use an SVG, PNG, JPG or WebP file from `public/`.
- **Registration:** the button shows only while the event is upcoming.
- **Gallery:** photos show only once the event is past. Each one needs its real `width` and `height` in pixels, because the grid uses them to fit the photos without cropping, and an `alt` describing the photo.

## Swapping the Official IEEE Logo & Placeholder Images

### Club Logo

The logo beside the menu is a placeholder. Replace both files, keeping the names:

- `public/brand/club-logo-dark.svg`: shown on the dark theme, so use light artwork
- `public/brand/club-logo-light.svg`: shown on the light theme, so use dark artwork

### IEEE Logo

The repository ships with an unaltered copy of the official IEEE logo vector sourced from Wikimedia Commons (`File:IEEE_logo.svg`) at:

```text
public/brand/ieee-logo.svg
```

To replace it with your official branch-issued asset from the [IEEE Brand Experience](https://brand-experience.ieee.org/) portal:

1. Overwrite `public/brand/ieee-logo.svg` with your official SVG file (keep clear space intact).
2. Reload the page — the Home page and the Open Graph image automatically read `/public/brand/ieee-logo.svg`.

### Member Portraits, Event & Article Covers

Sample placeholder SVGs live under:

- `public/images/members/member-01.svg` … `member-07.svg`
- `public/images/events/event-01.svg` … `event-06.svg`
- `public/images/articles/article-01.svg` … `article-03.svg`

Replace them with `.jpg`, `.webp`, or `.png` images and update the matching paths in `/content/*.json` or MDX frontmatter.

### Wiring the Membership Form

The `"Join our branch"` form on `/membership` (`src/components/membership/MembershipExperience.tsx`) currently runs client-side validation only and displays a local confirmation message. Connect its `handleSubmit` handler to Formspree, Resend, Google Forms, or a Next.js Route Handler (`src/app/api/join/route.ts`) before launch.

### Setting the Site Address

Set `NEXT_PUBLIC_SITE_URL` to the public address of the site, for example in your hosting provider's environment variables. Page metadata, `sitemap.xml`, `robots.txt` and the social share image all use it. Without it they point to `http://localhost:3000`.

The value is read at build time, so redeploy after changing it. For local use, copy `.env.example` to `.env.local`.

---

## Deploying to Vercel

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the project at [vercel.com/new](https://vercel.com/new).
3. Vercel automatically detects Next.js (`npm run build`). Click **Deploy**.
4. Add your custom domain in **Project Settings → Domains** and set `NEXT_PUBLIC_SITE_URL` to match.

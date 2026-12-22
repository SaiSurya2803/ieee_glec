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
- **Content:** Typed JSON & MDX files under `/content`, edited by hand or in the admin panel ([Keystatic](https://keystatic.com/))

---

## Editing Content (`/content`)

The easiest way is the admin panel: run `npm run dev` and open [http://localhost:3000/admin](http://localhost:3000/admin). It edits the files below on your computer. The guide for editors is [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md).

Every sample entry is clearly labelled `[PLACEHOLDER]` so you can find and replace it easily.

| File | Controls |
| :--- | :--- |
| `content/site.json` | Branch name, tagline, globe journey captions (`journey`), mission copy, founded year, stats, campus address and coordinates (`campusLat`, `campusLng`), email, socials, footer credit |
| `content/members/*.json` | One file for each committee member, with a `tenure` such as `2025–26`. `/about` shows the latest tenure, sorted by `order`; keep the files of earlier teams |
| `content/events/*.json` | One file for each event: `date` (`YYYY-MM-DD`), `type`, `society` (a file name from `content/societies`, or left out for all societies), poster, schedule, speakers, gallery and `registerUrl` |
| `content/societies/*.json` | One file for each society on `/societies`, sorted by `order` |
| `content/membership.json` | Benefits, comparison tiers, step-by-step onboarding timeline, and official IEEE join URL. Not in the admin panel |
| `content/faqs.json` | FAQ questions and answers on `/membership` |
| `content/articles/*.mdx` | Articles index & reader pages with frontmatter (`title`, `date`, `author`, `authorRole`, `cover`, `tags`, `excerpt`, `draft`) |

If you edit the files by hand, keep to the fields in `keystatic.config.ts`. The panel refuses to open a file that has any other field. To add a field, change `keystatic.config.ts`, `src/lib/types.ts` and the component that shows it.

Some values are worked out for you:

- **Upcoming or past:** set by the event's `date`, using today's date in India. An event stays upcoming through its own day. Pages rebuild at most once a day, on a visit, so the live site can take a day or so to catch up.
- **Years active:** counted from `foundedYear`.
- **Unknown numbers:** leave a stat as `"[PLACEHOLDER]"` and the site shows a dash. Replace it with a whole number in quotes, like `"120"`, when you have it.

### Adding a New Article

Create a new `.mdx` file under `content/articles/my-article.mdx`:

```mdx
---
title: "My Article Title"
date: "2027-01-15"
author: "Your Name"
authorRole: "Chapter Chair"
cover: "/images/articles/my-article/cover.jpg"
tags: ["Systems", "IEEE"]
excerpt: "One-line summary shown on the Articles index."
draft: true
---

Write standard Markdown or MDX content here. `##` headings automatically populate the reading-progress side rail.
```

`draft: true` hides an unfinished article from the live site. Drafts still show when you run `npm run dev`. Set it to `false` to publish, and do not leave the line out: the panel treats a missing one as a draft, and hides the article at the next save.

The panel keeps an entry's pictures in a folder named after its file, such as `public/images/articles/my-article/`. It cannot show or replace pictures stored elsewhere.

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
- **Page wipe:** `src/app/(site)/template.tsx` starts it, and `pageWipe` in `src/app/globals.css` sets its look and speed. The browser's back and forward buttons skip it.
- **Page titles:** use `<PageTitle>` (`src/components/ui/PageTitle.tsx`) for the `<h1>` of every new page.
- **Reduced motion** also switches off the wipe, the title animation and smooth scrolling. To try it in Chrome: DevTools > Rendering > Emulate CSS media feature prefers-reduced-motion.

## Events and Photo Galleries

Every file in `content/events` gets its own page at `/events/<file name>`. Keep the name the same once its link has been shared.

- **Poster:** `cover` is shown whole on the event page and is also the preview image when the link is shared. Use an SVG, PNG, JPG or WebP file from `public/`.
- **Registration:** the button shows only while the event is upcoming and has a `registerUrl`.
- **Gallery:** photos show only once the event is past. Each one needs an `alt` describing it. The grid also needs the size of each photo, which `scripts/photo-sizes.mjs` measures before every `npm run build`.

## Swapping the Official IEEE Logo & Placeholder Images

### Club Logo and Tab Icon

The logo beside the menu is a placeholder. Replace both files, keeping the names:

- `public/brand/club-logo-dark.svg`: shown on the dark theme, so use light artwork
- `public/brand/club-logo-light.svg`: shown on the light theme, so use dark artwork

The icon in the browser tab is a placeholder too. Replace these files, keeping the names:

- `public/brand/club-icon-dark.svg` and `club-icon-light.svg`: square, for dark and light browsers
- `public/brand/club-icon.png`: 48 × 48 pixels, for browsers that cannot show the SVG ones
- `public/brand/club-icon-apple.png`: 180 × 180 pixels without transparency, for iPhone home screens

### IEEE Logo

The repository ships with an unaltered copy of the official IEEE logo vector sourced from Wikimedia Commons (`File:IEEE_logo.svg`) at:

```text
public/brand/ieee-logo.svg
```

To replace it with your official branch-issued asset from the [IEEE Brand Experience](https://brand-experience.ieee.org/) portal:

1. Overwrite `public/brand/ieee-logo.svg` with your official SVG file (keep clear space intact).
2. Reload the page — the Home page and the Open Graph image automatically read `/public/brand/ieee-logo.svg`.

### Member Portraits, Event & Article Covers

The sample SVGs are in `public/images/members`, `public/images/events` and `public/images/articles`, in one folder for each entry. Replace them in the admin panel, which saves the new picture and updates its path.

New photos can be large files straight from a camera. The site makes smaller WebP copies for each screen size and turns phone photos the right way up. It leaves SVG pictures as they are.

- Only pictures under `public/images/` get smaller copies.
- Vercel counts each copy. The free Hobby plan [includes 5,000 a month](https://vercel.com/docs/plans/hobby); above that, new pictures can stop loading until the limit resets. You can follow the number in Vercel under **Usage**.

### Join Form

The button on `/membership` opens the club's Google Form. Paste the form's link in the admin panel under **Site settings → Join form** (`joinFormUrl` in `content/site.json`). While it is empty, the page says that sign-up is not open yet and links to the contact page.

### Setting the Site Address

Set `NEXT_PUBLIC_SITE_URL` to the public address of the site, for example in your hosting provider's environment variables. Page metadata, `sitemap.xml`, `robots.txt` and the social share image all use it. Without it they point to `http://localhost:3000`.

The value is read at build time, so redeploy after changing it. For local use, copy `.env.example` to `.env.local`.

---

## Contact Form

The form on `/contact` sends each message to the **Contact email** in the site settings. Replying to that email answers the visitor. [Resend](https://resend.com/) delivers it, and [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) keeps bots out.

The form appears once all four variables below are set and the contact email is a real address. Until then the page shows the email address instead.

1. Make a Resend account **with the club's contact email**. Create an API key that can only send emails.
2. In Resend, add a domain name that the club owns and follow the steps to verify it. A free `vercel.app` address does not work here.
3. In Cloudflare, open **Turnstile** and add a widget for the site's address. It gives you a site key and a secret key.
4. In Vercel, open **Settings → Environment Variables**, add all four variables for **Production**, and redeploy.
5. Send a message on the live site and check that it arrives.

| Variable | What it is |
| :--- | :--- |
| `RESEND_API_KEY` | **Secret.** Lets the site send email |
| `CONTACT_FROM_EMAIL` | The sender, such as `IEEE GLEC website <website@your-domain>`. It must use the verified domain |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Shows the bot check. Not secret |
| `TURNSTILE_SECRET_KEY` | **Secret.** Lets the server check the answer |

- **No domain yet?** Resend's test sender, `onboarding@resend.dev`, [only delivers to the address of the Resend account](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain). If that is also the contact email, you can try the form with it. Resend offers it for testing only.
- **On your computer:** put the variables in `.env.local`. Cloudflare's [test keys](https://developers.cloudflare.com/turnstile/reference/testing/) work on `localhost`.
- **Limit:** each visitor can try five times in ten minutes. The count is kept in the server's memory, so it starts again after a deploy, and Vercel can run several copies that count separately.

## Security

- **Headers:** `next.config.ts` sends a Content-Security-Policy and other security headers with every page. The policy lists every other website that the pages may load from. If you add a video, map or outside script, the browser blocks it until you add its address there. The admin panel has its own policy.
- **Articles:** HTML typed into an article is filtered. Scripts, frames, styles and code never reach the page.
- **Secrets:** keep them in `.env.local` and in Vercel, never in the repository. `npm audit` lists known problems in the packages.

---

## Admin Panel

The panel is [Keystatic](https://keystatic.com/), a free tool that runs inside this site. `/admin` forwards to `/keystatic`, because Keystatic only works at that address. Its fields are in `keystatic.config.ts`.

| Where | What it edits | Who can use it |
| :--- | :--- | :--- |
| `npm run dev` | The files on your computer. Commit and push them yourself | Anyone at this computer, without signing in. Other devices are refused |
| Live site, once set up | The GitHub repository. Every save is a commit, and Vercel redeploys | GitHub accounts with write access to the repository |
| Live site, not set up | Nothing. The page says that it is not set up | Nobody |

### Setting It Up for the Live Site

You need a GitHub account that can create a GitHub App. **The repository's owner** has to install the app in step 5.

1. Copy `.env.example` to `.env.local`. Remove the `#` before `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` and set it to the repository, as `owner/name`.
2. Run `npm run dev`, open [http://127.0.0.1:3000/keystatic/setup](http://127.0.0.1:3000/keystatic/setup) and type the address of the live site under **Deployed App URL**. If the repository belongs to a GitHub organisation, fill that in too.
3. Press **Create GitHub App** and confirm on GitHub. You come back to the panel, and four values are saved in a file called `.env`.
4. Check that `.env` now holds the last four variables in the table below. Git ignores this file: never commit it or share it.
5. The owner opens the app's page on GitHub, `https://github.com/apps/<app name>`, presses **Install**, chooses **Only select repositories** and picks this one.
6. Restart `npm run dev`, open `/admin` and sign in. A save now makes a commit on GitHub.
7. In Vercel, open **Settings → Environment Variables** and add all five variables for **Production**. Then redeploy, because the first one is read at build time.
8. Open `/admin` on the live site, sign in and save a small change to test it.
9. Put the `#` back in `.env.local` to edit the files on your computer again.

| Variable | What it is |
| :--- | :--- |
| `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` | The repository to edit, as `owner/name` |
| `KEYSTATIC_GITHUB_CLIENT_ID` | Identifies the GitHub App |
| `KEYSTATIC_GITHUB_CLIENT_SECRET` | **Secret.** The app's password |
| `KEYSTATIC_SECRET` | **Secret.** Protects sign-ins. At least 32 characters |
| `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | The app's name in its GitHub address |

If GitHub says that the redirect address does not match, or the site's address changes, open the app's settings on GitHub and add this **Callback URL**: `https://<site address>/api/keystatic/github/oauth/callback`.

### Choosing Who Can Edit

GitHub decides, not the website. Anyone can open the sign-in page, but GitHub refuses changes from accounts without write access.

- **Add an editor:** on GitHub, open the repository's **Settings → Collaborators** and invite their account.
- **Remove an editor:** remove them on the same page.
- Write access also covers the code, so give it only to people you trust with the whole site.
- For an organisation's repository, give people the **Write** role.

### Vercel Plan and Private Repositories

Vercel's free Hobby plan can block a deployment from a **private** repository when the commit was made by someone other than the owner of the Vercel account. Saves in the panel are commits by the editor, so they could reach GitHub without appearing on the site. A public repository avoids this. If the repository has to be private, check Vercel's current rules before you add editors.

---

## Deploying to Vercel

1. Push the repository to GitHub.
2. Import the project at [vercel.com/new](https://vercel.com/new).
3. Vercel automatically detects Next.js (`npm run build`). Click **Deploy**.
4. Add your custom domain in **Project Settings → Domains** and set `NEXT_PUBLIC_SITE_URL` to match.
5. Set up the contact form: see [Contact Form](#contact-form).
6. Set up the admin panel for the live site: see [Admin Panel](#admin-panel).
7. Open **Analytics** in the project and turn it on, then redeploy to start counting visits.

[TODO.md](TODO.md) lists everything that the site still needs.

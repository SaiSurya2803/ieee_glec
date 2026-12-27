# IEEE x GLEC — Student Branch Website

The website of the IEEE Student Branch at Gokaraju Lailavathi Engineering College (GLEC) in Nizampet, Hyderabad.

- **Home:** a map that travels from New York around the world to the college as you scroll, and ends in silver 3D letters you can pick up and drop
- **Pages:** About and the team, Events with a page and photo gallery for each one, Societies, Membership, Articles and Contact
- **Editing:** an admin panel at `/admin`, so the club can update the site without code
- **Everywhere:** dark and light themes, keyboard access, and calmer versions for visitors who prefer less motion

| Document | What it is for |
| :--- | :--- |
| [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md) | Step-by-step guide for editors. No code |
| [TODO.md](TODO.md) | What the site still needs before and after it goes live |
| [PLACEHOLDERS.md](PLACEHOLDERS.md) | Every sample text and picture that needs real information |
| [PROJECT_BRIEF.md](PROJECT_BRIEF.md) | The original brief |

**In this file:** [Run it](#quick-start) · [Edit the content](#editing-content) · [Deploy](#deploying-to-vercel) · [Environment variables](#environment-variables) · [Domain name](#domain-name) · [Contact form](#contact-form) · [Admin panel](#admin-panel) · [Logos](#logos-and-icons) · [Home page](#home-page) · [Security](#security) · [Checks](#checks-before-you-publish-code-changes)

## Quick Start

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No settings are needed. The admin panel is at [http://localhost:3000/admin](http://localhost:3000/admin).

> **Windows PowerShell:** if it blocks `npm`, use `npm.cmd install` and `npm.cmd run dev`.

To run the site the way visitors get it:

```bash
npm run build
npm run start
```

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + CSS custom properties (`--bg`, `--ink`, `--accent`, Light/Dark toggle)
- **Motion:** GSAP + ScrollTrigger + Lenis smooth scroll (`prefers-reduced-motion` supported)
- **Globe:** drawn on a canvas by `src/components/home/globe/sphere.ts`, from map files read with `topojson-client`
- **3D letters:** React Three Fiber with the Rapier physics engine
- **Typography:** `Archivo` (variable condensed display + grotesque body) & `JetBrains Mono`
- **Content:** Typed JSON & MDX files under `/content`, edited by hand or in the admin panel ([Keystatic](https://keystatic.com/)). There is no database

## Editing Content

There are two ways, and both change the same files.

### In the Admin Panel

- **On the live site:** open `/admin` and sign in with GitHub. A save appears on the site after a few minutes. It has to be [set up once](#admin-panel) first.
- **On your computer:** run `npm run dev` and open [http://localhost:3000/admin](http://localhost:3000/admin). Then commit and push the changed files.

[docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md) explains every step for editors.

### In the Files

Sample content is marked `[PLACEHOLDER]`. [PLACEHOLDERS.md](PLACEHOLDERS.md) lists all of it.

| File | Controls |
| :--- | :--- |
| `content/site.json` | Branch name, tagline, globe journey captions (`journey`), mission copy, founded year, stats, campus address and coordinates (`campusLat`, `campusLng`), email, socials |
| `content/members/*.json` | One file for each committee member, with a `tenure` such as `2025–26`. `/about` shows the latest tenure, sorted by `order`; keep the files of earlier teams |
| `content/events/*.json` | One file for each event: `date` (`YYYY-MM-DD`), `type`, `society` (a file name from `content/societies`, or left out when the whole branch runs it), optional poster, schedule, speakers, jury, gallery and `registerUrl` |
| `content/societies/*.json` | One file for each technical society or affinity group on `/societies`, sorted by `order` |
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

### Events and Photo Galleries

Every file in `content/events` gets its own page at `/events/<file name>`. Keep the name the same once its link has been shared.

- **Poster:** `cover` is shown whole on the event page and is also the preview image when the link is shared. Use an SVG, PNG, JPG or WebP file from `public/`.
- **Registration:** the button shows only while the event is upcoming and has a `registerUrl`.
- **Gallery:** photos show only once the event is past. Each one needs an `alt` describing it. The grid also needs the size of each photo, which `scripts/photo-sizes.mjs` measures before every `npm run build`.

### Pictures

The sample SVGs are in `public/images/members`, `public/images/events` and `public/images/articles`, in one folder for each entry. Replace them in the admin panel, which saves the new picture and updates its path.

New photos can be large files straight from a camera. The site makes smaller WebP copies for each screen size and turns phone photos the right way up. It leaves SVG pictures as they are.

- Only pictures under `public/images/` get smaller copies.
- Vercel counts each copy. The free Hobby plan [includes 5,000 a month](https://vercel.com/docs/plans/hobby); above that, new pictures can stop loading until the limit resets. You can follow the number in Vercel under **Usage**.

### Join Form

The button on `/membership` opens the club's Google Form. Paste the form's link in the admin panel under **Site settings → Join form** (`joinFormUrl` in `content/site.json`). While it is empty, the page says that sign-up is not open yet and links to the contact page.

## Deploying to Vercel

1. Push the repository to GitHub. If it is private, read [Vercel Plan and Private Repositories](#vercel-plan-and-private-repositories) first.
2. Import it at [vercel.com/new](https://vercel.com/new). Vercel recognises Next.js by itself, so leave the build settings alone.
3. Click **Deploy**. The site works without any variables, but the contact form and the live admin panel stay off.
4. Connect your [domain name](#domain-name) and set `NEXT_PUBLIC_SITE_URL`.
5. Set up the [contact form](#contact-form) and the [admin panel](#admin-panel).
6. Open **Analytics** in the project and turn it on, then redeploy to start counting visits.

After that, every push to `main` updates the live site.

### Environment Variables

Add them in Vercel under **Settings → Environment Variables**, for **Production**, and redeploy. On your computer they go in `.env.local`: copy `.env.example` to start. All of them are optional.

| Variable | Secret | Used for |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | No | The site's public address. See [Domain Name](#domain-name) |
| `RESEND_API_KEY` | **Yes** | [Contact form](#contact-form): sends the email |
| `CONTACT_FROM_EMAIL` | No | [Contact form](#contact-form): the sender |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | No | [Contact form](#contact-form): shows the bot check |
| `TURNSTILE_SECRET_KEY` | **Yes** | [Contact form](#contact-form): checks the answer |
| `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` | No | [Admin panel](#admin-panel): the repository to edit |
| `KEYSTATIC_GITHUB_CLIENT_ID` | No | [Admin panel](#admin-panel): the GitHub App |
| `KEYSTATIC_GITHUB_CLIENT_SECRET` | **Yes** | [Admin panel](#admin-panel): the app's password |
| `KEYSTATIC_SECRET` | **Yes** | [Admin panel](#admin-panel): protects sign-ins |
| `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | No | [Admin panel](#admin-panel): the app's name |

Names that start with `NEXT_PUBLIC_` are visible to visitors and are read when the site is built. Never put a secret in one.

### Domain Name

1. In Vercel, open **Settings → Domains** and add the domain. Vercel shows the DNS records it needs.
2. Add those records where the domain was bought. If it belongs to the college, ask the college's IT team. Vercel shows when the domain is ready and sets up HTTPS by itself.
3. Set `NEXT_PUBLIC_SITE_URL` to the full address, such as `https://your-domain`, without a slash at the end. Then redeploy. Search engines, `sitemap.xml`, `robots.txt` and the previews of shared links all use it. Without it they point to `http://localhost:3000`.
4. If the admin panel is already set up, add the new **Callback URL** described under [Admin Panel](#admin-panel).
5. If the contact form is already set up, add the new address to the Turnstile widget in Cloudflare.

### Vercel Plan and Private Repositories

Vercel's free Hobby plan can block a deployment from a **private** repository when the commit was made by someone other than the owner of the Vercel account. Saves in the panel are commits by the editor, so they could reach GitHub without appearing on the site. A public repository avoids this. If the repository has to be private, check Vercel's current rules before you add editors.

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

## Logos and Icons

### Club Logo and Tab Icon

The logo uses the club's full-colour artwork (with the petal patterns, vertical divider, and navy/blue/cyan/pink palette) on a transparent background. The dark-theme version lightens the dark navy lettering, divider, and top-left petal so everything stays legible on the dark background. In the full logo the college name is thicker than in the artwork, and the lettering is as tall as the flower.

To change it, replace these files and keep the names. Each one has a `-dark` version for the dark theme and a `-light` version for the light theme:

- `public/brand/club-logo-dark.svg` and `club-logo-light.svg`: flower, "IEEE SB" and the college name, for the menu
- `public/brand/club-logo-compact-dark.svg` and `club-logo-compact-light.svg`: flower and "IEEE SB", for the phone header
- `public/brand/club-icon-dark.svg` and `club-icon-light.svg`: the flower alone, for the browser tab and the hidden menu
- `public/brand/club-icon.png`: 48 × 48 pixels, for browsers that cannot show the SVG ones
- `public/brand/club-icon-apple.png`: 180 × 180 pixels without transparency, for iPhone home screens

If the new artwork has a different shape, change the sizes in `src/components/layout/ClubLogo.tsx`.

### IEEE Logo

The repository ships with an unaltered copy of the official IEEE logo vector sourced from Wikimedia Commons (`File:IEEE_logo.svg`) at:

```text
public/brand/ieee-logo.svg
```

To replace it with your official branch-issued asset from the [IEEE Brand Experience](https://brand-experience.ieee.org/) portal:

1. Overwrite `public/brand/ieee-logo.svg` with your official SVG file (keep clear space intact).
2. Reload the page — the Open Graph image, which shows when a link to the site is shared, reads `/public/brand/ieee-logo.svg`.

## Menu and Side Bars

The menu depends on the width of the window:

- **Under 1024 px (phones, tablets):** a slim bar with a button that opens a drawer (`MobileNav.tsx`)
- **1024 to 1279 px (small laptop windows, large tablets):** a side bar on the left, which can be hidden (`Sidebar.tsx`)
- **1280 px and wider (laptops and desktops):** a bar across the top (`TopBar.tsx`)

The last step is the `xl:` size of Tailwind, together with the 80rem media query at the top of `src/app/globals.css`. All three take their pages from `src/components/layout/nav-items.ts`.

From 1280 px the section list on the right can be hidden too. The browser remembers both. `src/components/layout/side-bars.ts` holds the state, and the widths and the movement are at the top of `src/app/globals.css`. Lay out new parts with `--sidebar-w`, `--rail-space` or the class `has-side-rail`, and they will follow the bars.

## Home Page

### Globe

- **Words:** edit `journey` in `content/site.json`. Keep the seven stops in the same order. The last one is the name beside the pin.
- **College position:** `campusLat` and `campusLng` in the same file. They come from the college's own listing on Google Maps.
- **Timing and views:** `src/components/home/globe/journey.ts`. The colours of both themes and what each stop shows are in `draw-map.ts` beside it, and the countries are in `places.ts`.
- **Interaction:** visitors can drag the globe, and point at or tap a country's dot for its name. With the keyboard, two buttons appear on the Tab key and go from country to country.
- **Map files:** `public/maps/world.json` loads with the page. `india.json` and `campus.json` load once the journey needs them. The roads and buildings only cover the area around the college, so a college somewhere else needs a new `campus.json`.

| Map data | Source | Licence |
| :--- | :--- | :--- |
| Countries, with India's borders as India draws them, and Indian states | [Natural Earth](https://www.naturalearthdata.com/) | Public domain |
| Telangana and its districts | [geoBoundaries](https://www.geoboundaries.org/), from Pathways Data (2021). The Hyderabad area is two of them joined, Hyderabad and Medchal–Malkajgiri | [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) |
| Roads, water, buildings and campus outline | [OpenStreetMap](https://www.openstreetmap.org/copyright), December 2026 | [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) |

Keep the credit line that shows on the map. The licence requires it.

### Home Page 3D Letters

- **Club font:** convert the font with [facetype.js](https://gero3.github.io/facetype.js/) and save it as `public/fonts/club-font.typeface.json`. Then restart the dev server, or rebuild. Until that file exists, the letters use `placeholder-bold.typeface.json`, a [PLACEHOLDER] font (Helvetiker Bold, free to use).
- **Layout:** the letters stand along the front edge of a round disc, seen from a low angle. `camera-fit.ts` steps back until the word fits the space between the header, the hint and the section list.
- **Interaction:** only holding and dragging moves a letter. A finger has to rest on it for a moment first, so that swiping still scrolls the page. Now and then one letter lifts by itself to show this, until the visitor has moved one. A letter that falls off the disc comes back to its place. With the keyboard, two buttons appear on the Tab key: one tips the letters over and one stands them up again.
- **Feel and colours:** camera angle, curve, gravity, how fast a letter leaves the hand, particle counts and theme colours are in `src/components/home/letters/tuning.ts`. The lamps that the silver reflects are in `silver.ts` beside it.
- **Place on the page:** the letters are the end of the globe's journey, inside `GlobeHero.tsx`. Their code loads once the page has stood still for 3 seconds, or else halfway through the journey. `load-scene.ts` does it in steps, so that the page does not freeze.
- **Original prototype:** `reference/falling-letters-demo.html`. The site does not use it.

### Motion and Fallbacks

- **Reduced motion on the home page:** the journey becomes one picture of the globe with the stops listed below it, and the letters become plain text.
- **Letters as plain text:** this also happens when WebGL is missing, the device reports 4 or fewer cores and 4 GB of memory or less, or the first frames of the letters run below 20 a second. The globe needs no WebGL, and lowers its own resolution on a slow device. The rules are in `src/components/home/scene-support.ts` and `scene-support-script.ts`. A slow device is remembered until the tab closes.
- **Page wipe:** `src/app/(site)/template.tsx` starts it, and `pageWipe` in `src/app/globals.css` sets its look and speed. The browser's back and forward buttons skip it.
- **Page titles:** use `<PageTitle>` (`src/components/ui/PageTitle.tsx`) for the `<h1>` of every new page.
- **Reduced motion** also switches off the wipe, the title animation and smooth scrolling. To try it in Chrome: DevTools > Rendering > Emulate CSS media feature prefers-reduced-motion.

## Security

- **Headers:** `next.config.ts` sends a Content-Security-Policy and other security headers with every page. The policy lists every other website that the pages may load from. If you add a video, map or outside script, the browser blocks it until you add its address there. The admin panel has its own policy.
- **Articles:** HTML typed into an article is filtered. Scripts, frames, styles and code never reach the page.
- **Secrets:** keep them in `.env.local` and in Vercel, never in the repository. `npm audit` lists known problems in the packages.

## Checks Before You Publish Code Changes

Changes to the content do not need these.

1. `npx tsc --noEmit` finds type mistakes.
2. `npm run build` has to finish without errors or warnings.
3. Run `npm run start` and look at the page you changed in both themes, on a narrow and a wide window, and with the keyboard only.
4. In Chrome, open **DevTools → Lighthouse** and test the page for **Mobile** in a private window. Aim for at least 90 in every category. On your own computer it always reports one missing file, `/_vercel/insights/script.js`, because the visit counter exists only on Vercel.

When you add to the site:

- Use `<PageTitle>` for the one `<h1>` of a page, and give every picture an `alt`.
- Use the colours from `src/app/globals.css`. `--ink`, `--dim` and `--faint` are all easy to read in both themes.
- Buttons and links need at least 44 × 44 pixels to tap. The class `tap-area` enlarges the area around a small one without changing how it looks.

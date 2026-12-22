# Placeholders

Everything on the site that is still sample text or a sample picture, and what has to replace it. None of the names, events or numbers listed here are real.

**How to replace them:** open the admin panel ([guide](docs/ADMIN_GUIDE.md)) or edit the file. Delete the word `[PLACEHOLDER]` too. If you do not need a sample event, article or person, delete the whole entry.

**To list what is left**, run this in the project folder:

```bash
git grep -n "\[PLACEHOLDER\]" -- content public
```

That finds the marked text. The sections called "without the mark" list samples that the command cannot find, so check those by hand.

## Do these first

| What | File and field | Information needed |
| :--- | :--- | :--- |
| Contact email | `content/site.json` → `email` (now `ieee.glec@example.edu`) | An address the club reads. The contact form stays off until it is real |
| Instagram | `content/site.json` → `socials[0].href` | Link to the club's profile. It now opens Instagram's home page |
| LinkedIn | `content/site.json` → `socials[1].href` | Link to the club's page. It now opens LinkedIn's home page |
| Join form | `content/site.json` → `joinFormUrl` (not there yet) | Link to the club's Google Form |
| Campus position | `content/site.json` → `campusLat`, `campusLng` (now 17.52, 78.38) | Exact latitude and longitude of the campus. The globe lands there |
| Club logo | `public/brand/club-logo-dark.svg`, `club-logo-light.svg` | The official logo, one version for each theme |
| Tab icon | `public/brand/club-icon-dark.svg`, `club-icon-light.svg`, `club-icon.png`, `club-icon-apple.png` | The square version of the logo. Sizes are in the [README](README.md#club-logo-and-tab-icon) |

## Site settings

File: `content/site.json`. In the panel: **Site settings**.

| Field | Information needed |
| :--- | :--- |
| `tagline` | One line about the branch. Shown on the home page and in search results |
| `missionBody` | The branch's official mission, in two or three sentences |
| `stats.members.value` | Number of active members. The site shows a dash until then |
| `stats.events.value` | Number of events held so far. The site shows a dash until then |
| `location` | Campus address as it should appear on the site |
| `campusCoordsNote` | A reminder that visitors never see. Delete it once the campus position is right |
| `footerNote` | The line at the bottom of every page |

## Team members

Files: `content/members/` → `chair`, `vice-chair`, `secretary`, `treasurer`, `technical-lead`, `design-lead` and `webmaster` (`.json`). In the panel: **Team members**.

| Field | Information needed, for each person |
| :--- | :--- |
| `name` | Full name |
| `bio` | One or two sentences about what they do |

**Without the mark**

| Field | Information needed, for each person |
| :--- | :--- |
| `photo` | A portrait. The current ones are drawings in `public/images/members/<name>/photo.svg` |
| `links` | Their own LinkedIn, GitHub or Instagram address. The current ones open the home pages of those sites |
| `links` with `mailto:` | Their email address. `chair`, `vice-chair`, `secretary`, `treasurer` and `webmaster` have a sample one ending in `@example.edu` |
| `role`, `tenure`, `interests` | Check that the role, the year (`2025–26`) and the interests are right |

## Events

Files: `content/events/` → `gridcraft-hackathon-2027`, `ieee-day-keynote-2025`, `ros2-autonomy-workshop`, `signal-sprint-2026`, `systems-from-scratch-2026` and `wie-research-colloquium` (`.json`). In the panel: **Events**. All six are samples.

| Field | Information needed, for each event |
| :--- | :--- |
| `title` | Name of the event |
| `venue` | Room or hall |
| `summary` | One or two sentences for the events list |
| `description` | The full text, one entry for each paragraph |
| `speakers[].name` | Name of each speaker |
| `coverAlt` | What the poster shows, for people who cannot see it |
| `gallery[].alt` | What each photo shows, for people who cannot see it |

**Without the mark**

| Field | Information needed, for each event |
| :--- | :--- |
| `date`, `time`, `type`, `society` | The real date, time, kind of event and organising society |
| `schedule` | The real times and sessions |
| `speakers[].role` | Job or role of each speaker |
| `registerUrl` | Link to the sign-up form. All six now open ieee.org |
| `cover`, `gallery[].src` | The poster and photos. The current ones are drawings in `public/images/events/<event>/` |

## Societies

Files: `content/societies/` → `cs`, `cis`, `ras` and `wie` (`.json`). In the panel: **Societies**.

| Field | Files | Information needed |
| :--- | :--- | :--- |
| `description` | All four | Short description of the chapter at GLEC |
| `chair.name` | All four | Name of the chair |
| `coordinators[].name` | All four | Names of the coordinators |
| `meetingCadence` | All four | Meeting day and time |
| `stats.members`, `stats.eventsPerYear` | All four | The real numbers. The site shows a dash until then |
| `tagline` | `cis` | One line about the chapter |
| `activities` | `cis` | What the chapter does, one line each |

**Without the mark**

| Field | Files | Information needed |
| :--- | :--- | :--- |
| `contactEmail` | All four | The chapter's email. All end in `@example.edu` |
| `tagline`, `activities` | `cs`, `ras`, `wie` | Check that they describe what the chapter really does |
| `coordinators[].role` | All four | The real role titles |

## Articles

Files: `content/articles/` → `campus-microgrid-telemetry`, `ros2-starter-lab` and `scroll-driven-interfaces` (`.mdx`). In the panel: **Articles**. All three are samples, text included.

| Field | Information needed, for each article |
| :--- | :--- |
| `title` | Title of the article |
| `author` | Name of the author |
| `authorRole` | Role of the author. Only `campus-microgrid-telemetry` has the mark; the other two are samples as well |
| `excerpt` | One sentence for the articles list |
| Note at the start of the text | Delete it together with the sample text |

**Without the mark**

| Field | Information needed, for each article |
| :--- | :--- |
| The text, `date` and `tags` | A real article. `scroll-driven-interfaces` also describes an older home page |
| `cover` | A picture. The current ones are drawings in `public/images/articles/<article>/cover.svg` |

## Membership page

File: `content/membership.json`. It is not in the admin panel, so someone has to edit the file.

| Field | Information needed |
| :--- | :--- |
| `intro` | Why a GLEC student should join |
| `benefits[].detail` (4) | What members really get, for each benefit |
| `tiers[].priceNote` (3) | Current IEEE price for each kind of member, or a note to check ieee.org |
| `steps[].description` (4) | What to do in each joining step, including the name or code of the branch |

**Without the mark:** check that the branch really offers what is listed in `headline`, `benefits[].title` and `tiers[].features`.

## Questions and answers

File: `content/faqs.json`. In the panel: **FAQs**.

| Field | Information needed |
| :--- | :--- |
| `items[].answer` (4) | The branch's real answer to each question |

## Font of the 3D letters

| File | Information needed |
| :--- | :--- |
| `public/fonts/placeholder-bold.typeface.json` | Optional. The club's own font, saved as `club-font.typeface.json`. See [Home Page 3D Letters](README.md#home-page-3d-letters) |

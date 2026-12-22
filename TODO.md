# To-do list

What the site still needs from the club. Tick an item once it is done.

Never write passwords, API keys or other secrets in this file.

## Before the site goes live

- [ ] **Join form:** paste the club's Google Form link in the admin panel, under **Site settings → Join form**. Until then the Membership page says that sign-up is not open yet.
- [ ] **Contact email:** replace the sample address in **Site settings → Contact email**. The contact form sends its messages there.
- [ ] **Contact form:** make a Resend and a Cloudflare Turnstile account and add their keys. Follow [Contact Form](README.md#contact-form) in the README.
- [ ] **Site address:** choose the domain name and set `NEXT_PUBLIC_SITE_URL` in Vercel.
- [x] **Club logo:** the logos and the tab icons are in `public/brand/`. See [Club Logo and Tab Icon](README.md#club-logo-and-tab-icon).
- [ ] **Social links:** add the club's real Instagram and LinkedIn addresses in **Site settings**.
- [x] **Campus:** the address and position come from the college's listing on Google Maps. Change them in **Site settings**.
- [ ] **Real content:** replace every `[PLACEHOLDER]` text and sample picture for events, articles, team members, societies, FAQs and the branch numbers. [PLACEHOLDERS.md](PLACEHOLDERS.md) lists every one.
- [ ] **Membership page text:** the benefits and joining steps are in `content/membership.json`, not in the panel.
- [ ] **Hosting:** push `main` to GitHub and import the repository in Vercel. If the repository is private, read [Vercel Plan and Private Repositories](README.md#vercel-plan-and-private-repositories) first.
- [ ] **Admin panel:** set up the GitHub sign-in and invite the editors. See [Admin Panel](README.md#admin-panel).

## After the first deployment

- [ ] **Analytics:** turn on **Analytics** for the project in Vercel, then redeploy.
- [ ] **Contact form:** send a real message and check that it arrives and that you can reply to it.
- [ ] **Admin panel:** sign in on the live site and save a small change.
- [ ] **Phones and browsers:** try the site on a real iPhone and Android phone, and in Safari and Firefox.

## Nice to have

- [ ] **Club font for the 3D letters:** save it as `public/fonts/club-font.typeface.json`. See [Home Page 3D Letters](README.md#home-page-3d-letters).

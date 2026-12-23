# Admin Guide

How to update the IEEE GLEC website without writing any code. If the panel is not set up yet, send the person who looks after the website to "Admin Panel" in the [README](../README.md).

## Before You Start

1. Open the website address with `/admin` at the end, for example `https://your-site.example/admin`.
2. Sign in with your GitHub account. The first time, GitHub asks you to approve the app.

Only GitHub accounts that have been given access can save. If the panel says it cannot find the repository, or asks you to "fork" it, your account has no access yet. Do not fork: ask the person who looks after the website to add you.

A few things work the same everywhere:

- **Save** (or **Create** for something new) puts your change on the website. The site then rebuilds, which usually takes a few minutes. Reload the page to see it.
- **Unsaved** at the top means you have changes that are not saved yet.
- Fields with a red star must be filled in. If nothing happens when you press Save, scroll through the form and look for red messages.
- **Short name** is the last part of the page address and is filled in for you. Do not change it once people have the link, because the old link stops working.
- `[PLACEHOLDER]` marks sample text. Replace it with the real details, and delete the word itself.
- Every save is kept in the history on GitHub, so a mistake can be undone. Ask the person who looks after the website.

## Add an Event

1. Open **Events** and press **Add**.
2. Fill in the title, date, time and venue, and choose the type.
3. Choose the **Society** or affinity group that runs it. Leave it empty if all societies and WIE run it together.
4. Under **Poster**, press **Choose file**. Then write a **Poster description** for people who cannot see the picture, for example "Blue poster with a robot arm and the workshop date".
5. Write the **Summary**, one or two sentences for the events list.
6. Under **Full description**, press **Add** once for each paragraph.
7. Add the **Schedule** and **Speakers** if you have them.
8. Paste the **Registration link**. Without one, there is no Register button.
9. Press **Create**.

You never need to move an event to "Past". That happens by itself the day after its date, though the live site can take about a day to catch up.

To change an event, open it from the list, edit it and press **Save**. To delete it, open it and press the bin at the top.

## Upload Photos of an Event

1. Open **Events** and choose the event.
2. Scroll to **Photo gallery** and press **Add**.
3. Press **Choose file** and pick one photo.
4. Write a **Photo description** that says what is happening, for example "Students testing a line-following robot". You cannot add a photo without it.
5. Press **Add** in the window, then repeat for the next photo.
6. Drag the dots beside a photo to change the order.
7. Press **Save**.

Visitors see the gallery only after the event's date has passed.

Use JPG, PNG or WebP photos. Photos straight from a phone are large and slow to load, so make them about 2000 pixels wide first. iPhone HEIC photos do not work: export them as JPG. Only upload photos that the people in them are happy to have online.

## Update the Team

To add someone, open **Team members** and press **Add**.

- **Tenure** is the academic year, like `2025–26`. The About page shows only the newest one.
- **Position** sets the order on the page. 1 comes first.
- **Photo**: upright photos fit best.

**When a new team takes over:** add every new member with the new tenure, for example `2026–27`. As soon as the first one is saved, the About page switches to the new team, so add them all in one sitting. Keep the old members, so that the record of earlier teams stays.

To correct a detail, open the person, edit and press **Save**. To delete someone, open them and press the bin at the top.

## Publish an Article

1. Open **Articles** and press **Add**.
2. On the right, fill in the title, author, author role, cover picture and summary. Add tags if you like.
3. Write the article in the large area on the left. Use the buttons above it for headings, bold text, lists, links, quotes, code and pictures.
4. Leave **Draft** ticked while you are still working, and press **Create**. Drafts are saved but visitors cannot see them.
5. When it is ready, untick **Draft** and press **Save**.

Tips:

- For section titles, use the menu that says **Paragraph** and choose **Heading 2**. These titles also appear in the list beside the article.
- To make a link, select the words first, then press the link button.
- After adding a picture, click it, press the pencil below it and write a **Picture description**. The panel does not remind you.
- To take an article off the site, tick **Draft** again and save.

## Edit the FAQs

1. Open **FAQs**.
2. Click a question to change it, press **Add** for a new one, or press the bin beside one to remove it.
3. Drag the dots to change the order.
4. Press **Save**. Nothing changes on the site until you do.

They appear on the Membership page.

## Societies and Site Settings

**Societies** works like the team list and holds both technical societies and affinity groups (set the **Category** field accordingly). The **Acronym** is also the filter on the Events page. Before you delete an entry, open its events and choose another one. Otherwise they are shown as run by all societies and WIE.

**Site settings** holds the contact email, social links, branch numbers, campus address and the words on the home page globe.

- **Contact email** also receives the messages from the contact form.
- **Join form** is the link to the club's Google Form. While it is empty, the Membership page says that sign-up is not open yet.
- For a number you do not know yet, keep `[PLACEHOLDER]`. The site shows a dash.
- The number of years is counted from the founding year.
- **Campus latitude** and **longitude** decide where the pin lands on the home page. In Google Maps, right-click the campus to see both: latitude comes first.

The benefits and joining steps on the Membership page are not in the panel. Ask the person who looks after the website to change those.

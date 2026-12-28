# Website project notes

## Goal
A new public website for our church, replacing the current one at exitanderson.com. The first
version links to pages in our own church management system (CRM), which is a separate project.

## What we know
- Domain: exitanderson.com. DNS is managed at DreamHost.
- `www` points to nucleus-proxy.com, so the current site is probably built on Nucleus. **Confirm with the owner.**
  Also ask what else Nucleus does today (giving, forms, sermons, app), so nothing is lost when it's replaced.
- Church email runs on the same domain through DreamHost, and there are other mail records too.

## DNS as it stood on 2026-12-27 (public lookup, partial: get the full list from DreamHost before any change)
- Name servers: ns1, ns2 and ns3.dreamhost.com
- `exitanderson.com` A: 15.197.132.55
- `www` CNAME: 9469bf8370d14262b6a7aef504812197.dns1.nucleus-proxy.com
- MX (church email, do not touch): 0 mx1.mailchannels.net, 0 mx2.mailchannels.net

## Current site, as read on 2026-12-27 (text, look and images)
Confirmed: built on Nucleus. To be checked with the owner before anything is relied on.
- Name shown: The Exit Church. Sundays 10:30 a.m. (out of date, see Decisions). Midweek Bible study Wednesdays 6:30 p.m.
- 2415 Delaware Street, Anderson, Indiana 46016. Phone 317-516-7692. Email theexit.indy@gmail.com
- Facebook: facebook.com/exitchurch765. Instagram: instagram.com/the_exit_church
- Page addresses to redirect: `/`, `/about-us`, `/calendar`, `/staff-leaders`, `/next-steps`
- Home: welcome, plan a visit, staff, calendar, next steps
- About: mission, how the church works, the pastors' story, eight beliefs (Trinity, Bible, Jesus, Salvation,
  Baptism, Holy Spirit, Church, Prayer). It names the pastors' children: ask before carrying that over.
- Staff: Janiel Caraballo (Lead Pastor), Leana Caraballo (Director of Events and Planning / Church Executive)
- Next steps: Bible study, Ignite Young Adult Ministry, connect card, prayer, contact, give; ministry list is
  First Impressions, Children's Ministry, Ignite Young Adults, Media
- No sermons found on the pages read.
- Calendar, week of Dec 27, 2026: Sunday Services 10:30-12:00; Prayer Service Tue 7:00-8:00 p.m.; IGNITE (ages
  18-25) Wed 6:30-8:00 p.m. **Conflict to ask about:** Next Steps says Wednesday 6:30 p.m. is Midweek Bible Study.
- Look: black, white and light gray, DM Sans font, photos with blue stage light, white/black logo.
- Logo and original photos are saved in the project's shared files (`current-site/`), not in this repository.
  Check photos for children, and get the owner's OK, before using any.

What other services do today (needs a replacement or a decision before Nucleus is cancelled):
- **Giving is on Church Center (Planning Center)**, not Nucleus: exitanderson.churchcenter.com/giving
- A "Reach Out" form is also on Church Center: exitanderson.churchcenter.com/people/forms/607152
- Nucleus runs: Plan a Visit, Say Hello, connect card, contact form, prayer page and prayer request form

## Suggested approach (propose it, don't assume it)
- A fast, mostly static site (for example Astro, latest stable) hosted on Cloudflare.
- Content the owner changes often (service times, announcements, events, sermons, staff) kept apart from the
  design, with a simple way to edit it that needs no code. Offer the choices and recommend one.
- Sermon video from YouTube or similar rather than hosting video files.
- One setting for the CRM's web address, since it may change later.

## Likely pages (confirm)
Home, Plan your visit, About and beliefs, Staff, Ministries (kids, students, groups), Sermons, Events, Give,
Prayer, Contact.

## Before launch
- List the current site's page addresses and redirect them to the new pages.
- Write down the current DNS records before changing any. Pointing the bare domain (without www) at Cloudflare
  may mean moving DNS from DreamHost, so plan that carefully to keep email working.
- Keep the old site available until the new one is confirmed working.
- Have a privacy policy.

## Decisions
- 2026-12-27: this repository stays public, so nothing about how the CRM works goes in it. Those notes are in the
  project's shared files (`notes/CRM-CONNECTION.md`).

- 2026-12-27, from the owner. These replace what the current site says:
  - Address confirmed: 2415 Delaware Street.
  - Sundays: 9:00 a.m. Spanish-language service; 10:45 a.m. bilingual service (teaching in English, worship in both
    languages). Every fifth Sunday is one combined service, time not known yet. 2027: Jan 31, May 30, Aug 29, Oct 31.
  - Phone confirmed: 317-516-7692. Email to show is hello@exitanderson.com (replaces the Gmail address).
  - Open: Wednesdays at 6:30 p.m. (owner is checking) and the combined service time.
  - Give button goes to Church Center for now.
  - A volunteer updates the site as needed. The CRM may supply sermons and other changing content later.
- 2026-12-27: plan sent to the owner, **approved the same day** (Astro on Cloudflare, Pages CMS for editing, $0 a
  month, eight pages including a Spanish one). Home page first; the other pages wait for the owner's OK on it.

- 2026-12-27, the owner's feedback on the first home page. This is the site's direction:
  - A new church plant, under two years old. Emphasize that people can help shape the ministry.
  - Local is the big focus: improving lives in Anderson and Madison County.
  - **The Eleventh Hour Cafe**, the late-night cafe in the church building, must be prominent. From the owner's current page
    `/eleventh-hour-cafe`: Thursday and Friday 7 p.m. to 1 a.m.; College Night every Thursday, 10% off with a valid
    college ID. The new page keeps the same address.
  - Men's ministry is **Men of Valor**, next meeting January 9, 2027 at 9:30 a.m.
  - A **Community Market** with very low prices is planned for early January. Hours and details to come.
- To confirm: Tuesday prayer service (7 to 8 p.m.) is weekly (the old calendar only showed one week); kids' care;
  cafe hours on New Year's Eve and New Year's Day.

- 2026-12-27, second round of feedback: no brown background for the cafe (now cream), and the menu needs more
  character. After several mockups the owner chose a **full-height split banner**: Sunday worship on one side, the cafe
  on the other, cut at the logo's angle, with the menu on top of the photos. The bottom row has one thing per side
  (visit and cafe), and **the two services and their languages must stand out**.
- 2026-12-27, third round: the owner doesn't like brown accents and wants the cafe photo closer to the site's colors.
  Cream and copper are gone; `cafe.jpg` is now a one-tone blue-gray edit (full-color original kept in the shared files,
  `photos-cleaned/cafe-original-color.jpg`).
- 2026-12-27, fourth round: the split banner wasn't working for the owner, so the home page now opens with **rotating
  slides** (`Banner.astro`): Sundays, the cafe, getting involved. The two services and their languages stay visible
  underneath every slide. Words are in `home.json` under `slides`; the cafe slide's hours come from the weekly schedule.
  Slides change every 7 seconds; they can be swiped, picked by name or paused, picking one stops the rotation, and they
  don't move for people who ask for less motion. The cafe and lobby photos are toned blue-gray to sit with the stage photo.
  A Community Market slide can be added once there is a photo and hours.
- 2026-12-27, fifth round: the bright blue was too harsh. The site's blue is now a softer denim (`--blue: #3b5b92`, with a
  pale and a light partner), and the stage, cafe and lobby photos are toned down to match.
- 2026-12-27: the owner likes the softer blue. The lobby photo is cropped tighter so the person beside the hug isn't in it,
  and the logo has CHURCH in thin letters under "THE exit" (`logo-wide-white.png`, made from the original logo and Open
  Sans Light).
- The owner reviews the site in a private click-through preview, https://claude.ai/artifact/8FJQ8Kv2dQhwSmUkxYLXjf .
  After a visible change: `npm run build`, run `preview-tool/make-preview.mjs` from the shared files, and update that
  same preview.
- 2026-12-27, from the owner: kids church is only during the 10:45 service, not the 9:00 (`kidsChurch` in
  `gatherings.json`). The privacy page is approved.
- 2026-12-27: the cafe's logo is now greyscale, large, at the top of the cafe page, at the owner's request. The gold
  original is in the shared files (`current-site/images/cafe-logo.jpg`).
- 2026-12-27, from the owner: **no Sunday services until January 10, 2027** (building renovations). `src/data/closures.json`
  holds it: first day off, first day back, and a reason. The top strip, home page, Plan a Visit, Español, calendar and footer
  show it and go back to normal by themselves on the "back" date. The cafe stays open
  throughout (New Year's Eve and Day too) and Men of Valor meets January 9. **Not known yet:** Tuesday prayer before
  January 10. It shows as not confirmed (`unconfirmed` in
  that file). If it's on, delete that entry. If it's off, remove the `unconfirmed` line.
- 2026-12-27: the footer was redesigned at the owner's request: logo, "See you Sunday", a slanted edge and the logo mark.
- 2026-12-27: the owner wants a **contact form instead of email links**. It's on Contact and Español, and links across the
  site open it with the subject chosen (`src/lib/contact.ts`). `worker/index.ts` emails it to hello@exitanderson.com
  through Resend (Cloudflare's own email sending needs the domain's DNS at Cloudflare, which it isn't).
  **Before launch:** add a sending-only Resend key for exitanderson.com as the Cloudflare secret `RESEND_API_KEY`, then send
  a real test message. Until then the form says it didn't send. Spam protection: a hidden field, a same-site check and a
  limit of five a minute. If spam still gets through, add Cloudflare Turnstile.
- 2026-12-27: the owner said yes to a Cloudflare test address (a `workers.dev` one, kept out of search results by
  `public/_headers`). Cloudflare builds from GitHub: build command `npm run build`, deploy command `npx wrangler deploy`,
  production branch `main`. The Worker's name must be `exit-church-website`. No domain is attached yet.
  Connected the same day, with the owner's yes to moving the site into `main`:
  https://exit-church-website.wesadk.workers.dev. The contact form still needs `RESEND_API_KEY` there.
- 2026-12-27: the owner said the two service photos on the home page (Spanish worship, Pastor Janiel) looked fuzzy and
  off in color. Both were redone from the originals he sent: wider crops so they are enlarged less, natural skin and
  clothing color, calmer stage light, light sharpening only. Don't tone photos of people blue again.
- 2026-12-27, sixth round: the owner asked to explore a bright web orange in place of the blue. The colors are all in
  `src/styles/global.css` (`--accent: #f45700`, `--accent-text`, `--tint`). The
  owner doesn't like orange buttons or black words on orange. So orange is for large words, lines and arrows, buttons are
  black or white, and the one solid orange tile has large white words. Small words are never orange. "Help shape it"
  is black with orange details. If the owner prefers blue, revert the commit "Try orange as the accent color".
- Same round: the lobby photo is cropped to the hug; pages end with clear space above the footer's slant, which has an
  accent line; Plan a Visit has a tile layout for "Good to know" and a cafe section with the logo and photo. The combined
  fifth Sunday note stays hidden until two weeks before (`FIFTH_SUNDAY_NOTICE_DAYS`), on every page that has it.
- 2026-12-27: the desktop menu is a floating bar of blurred dark glass (white glass after scrolling), an idea from the
  owner's other site. Square corners and the slanted Give end keep it in this site's style. Phones are unchanged.
  Simplified the same day because the top looked busy: no outline, no strip above it, no small line under each link. The
  renovation notice is off the home banner; "Back January 10" sits beside the Sunday times there instead.
- 2026-12-27, seventh round: ministries are in `src/data/ministries.json` (Men of Valor, Ignite Youth). They fill a home
  page row, the Ministries menu and the `/ministries` page. A ministry's next date comes from the special event with the
  same name in `gatherings.json`, and hides itself afterward. College Night is the `offer` on Thursday in
  `gatherings.json`. Belief answers slide open. Footer has social icons. Every page ends with clear space above the slant.
  **To confirm:** the owner says "Ignite Youth"; the old site says ages 18 to 25, Wednesday 6:30. The Ignite group photo
  on the old site isn't used until the owner confirms everyone in it is an adult or has permission.
- 2026-12-27: the cafe photo on Plan a Visit is a plain rectangle with space around it (an angled one looked badly cropped
  next to the footer's slant). The Spanish page banner uses a wider crop, shown smaller beside the words (`beside`), so
  it isn't enlarged as much.
- 2026-12-28, security review, at the owner's request:
  - `public/_headers` now has a strict set of browser rules: only this site's own scripts and styles run, no other site can
    frame its pages, and visits stay encrypted. `worker/index.ts` has the same for the form's answers.
  - So scripts and styles can't be written into a page (no `is:inline`, `define:vars` or `style=`), and any outside service
    (video, map, statistics, Turnstile) must be added to `Content-Security-Policy` first. `scripts/check-pages.mjs` stops
    the build if a page breaks this. JSON-LD structured data is allowed.
  - The form stops reading oversized messages early, removes invisible disguising characters, and counts one IPv6
    connection as one visitor.
  - `overrides` in `package.json` moves two build tools used by Astro to fixed versions. Remove it once Astro's own
    version of `svgo` uses them (`npm audit` stays clean without it).
  - **At launch, in Cloudflare:** turn on "Always Use HTTPS" for exitanderson.com and set the minimum TLS version to 1.2.
    The test address also answers on plain http, which can't be switched off there. `Strict-Transport-Security` leaves out
    `includeSubDomains` on purpose, because other addresses on the domain (such as mail) aren't ours to force.
  - **For the owner, in GitHub:** turn on Dependabot alerts and security updates, and protect `main`.
- 2026-12-28, at the owner's request: search and AI visibility, and faster photos.
  - Every page sets its own `title` and `description` where it uses `<Page>`. Keep titles under 60 characters and
    descriptions between 70 and 155. Times and prices in them come from `src/data`.
  - `src/lib/structured-data.ts` gives search engines and AI assistants the confirmed facts (church, services, cafe hours,
    pastors, beliefs, ministries, events). Each page carries every type that fits what it shows: pass `facts` and `type` to
    `<Page>`. No type is added for things not on the page. Tuesday prayer, Ignite's ages, Wednesdays and the combined service time are left out until confirmed.
  - `/sitemap.xml` lists every page by itself. `public/robots.txt` lets search engines and AI assistants in. The test address
    is still kept out of search by `public/_headers`.
  - Shared links show a photo. Pass `image` to `<Page>` to choose it.
  - Use `Photo.astro` for photos, not Astro's `Image`. It sends smaller AVIF files that measured the same as before.
  - No `llms.txt` and no question-and-answer markup: Google says it uses neither.
  - **At launch:** add the site to Google Search Console and Bing Webmaster Tools and send them the sitemap; make sure the
    Google Business Profiles for the church and the cafe match the site; if the domain moves to Cloudflare, check that its
    AI bot settings allow search and assistants.
- 2026-12-28, accessibility check against WCAG 2.2 AA, at the owner's request. No brand colors changed (only the shading over the cafe and
  Get involved slides is darker on phones and tablets): the orange already passes for
  large or bold words, lines and arrows. Keep it that way (see the comments in `global.css`).
  - The keyboard outline is a black ring between two white ones (`:focus-visible` in `global.css`), so it shows on any
    background. Anything with a slanted `clip-path` cuts the ring off, so put it on something inside, as Give and the ministry
    panels do.
  - `scroll-padding` in `global.css` keeps focused items and link targets clear of the menu and the phone buttons. Don't add
    `scroll-margin-top` on top of it.
  - The contact form names what to fix under the field itself (`fix` in `ContactForm.astro`).
  - Use `Languages.astro` for a service's languages. The menu and footer are marked as English, so screen readers read them
    properly on the Spanish page. If they're translated, change their `lang` too.
  - Big words use `min(…rem, …vw)` as their smallest size, and times can wrap, so enlarged text stays on the screen.
  - **Still needs a person:** VoiceOver on an iPhone and NVDA or TalkBack, a fluent Spanish reader (the form's new Spanish
    error messages too), Safari, and the pages on other sites (Church Center, prayer and group pages).
- For a full-screen banner, only the professional worship photo is large enough. The phone photos and the cafe photo
  (1150 pixels wide) are not.
- Photos the owner sent were cleaned up with sharpening, noise and light only. Copies are in the shared files
  (`photos-cleaned/`). A child was cropped out of the teaching photo. The kids' ministry volunteers photo is **on hold**
  until the owner confirms both people are adults and happy to be shown. The two quote graphics aren't used.

## Design
- Black, white and light gray with a bright orange accent (being tried in place of a soft denim blue), and a
  one-tone blue photo for the cafe. No browns anywhere.
- Headlines pair light and heavy type, like the "THE exit" logo. The slides wipe in at the angle of the logo mark.
- Other churches' sites nearby rarely show a local purpose or invite ideas, so this site leads with both.

## Built so far
- Home page and cafe page, 2026-12-27. Not live and not on Cloudflare yet.
  - What the volunteer will change: `src/data/site.json` (contact details, announcement), `home.json` (words, market)
    and `gatherings.json` (weekly times, cafe hours, dated events).
    The site won't publish if a required one is missing.
  - Give, prayer and CRM page addresses: `src/lib/links.ts`, one place to change.
  - The next fifth Sunday is worked out in the visitor's browser, so it stays right. Once known, put the combined
    time in `combinedServiceTime` in `site.json`.
  - The strip at the top of every page, "Next up" and "Open now" follow the clock in Anderson (`src/lib/now.ts`), and switch to
    "One combined service" before a fifth Sunday. Dated events disappear once their day has passed.
  - The other pages, 2026-12-27: Plan a Visit, About (words in `about.json`; beliefs are the church's own text from the old
    site; the pastors' children aren't named), Next Steps, Calendar (three weeks, worked out in the browser from
    `gatherings.json` by `src/lib/upcoming.ts`), Contact, Español and Privacy. `PageHead.astro` is their shared dark top.
  - `public/_redirects` sends the old site's `/about-us` and `/staff-leaders` to About. The other old addresses are the same.
  - For the owner to check: the Spanish wording (needs a fluent reader). Wednesday 6:30 p.m. is left out until the owner confirms it.
  - Photos in `src/assets` have location data removed. No photo with a child in it is used.
- To do: the Pages CMS form setup, Cloudflare hosting and the form's email key.

## Running it
`npm install`, then `npm run dev` to view (`npm run build` and `npx wrangler dev` to try the form), `npm test` and `npm run build` before each commit.

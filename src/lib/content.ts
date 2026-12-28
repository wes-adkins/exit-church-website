import { z } from 'astro/zod';
import siteData from '../data/site.json';
import homeData from '../data/home.json';
import aboutData from '../data/about.json';
import closuresData from '../data/closures.json';
import gatheringsData from '../data/gatherings.json';
import ministriesData from '../data/ministries.json';
import { topics, type Topic } from './contact.ts';
import { DAYS } from './week.ts';

// The files in src/data are edited by a volunteer. If something required is missing, the build stops here
// with a clear message and the site that is already live stays as it was.
const text = z.string().trim().min(1);

const siteSchema = z.object({
  name: text,
  address: z.object({ street: text, city: text, state: text, zip: text }),
  phone: z.string().regex(/^\d{3}-\d{3}-\d{4}$/, 'Write the phone number like 317-555-0100'),
  facebook: z.url(),
  instagram: z.url(),
  /** Start time of the combined fifth-Sunday service. Empty until the church sets it. */
  combinedServiceTime: z.string().trim().default(''),
  announcement: z.object({
    show: z.boolean(),
    text: z.string().trim().default(''),
    link: z.union([z.literal(''), z.url()]).default(''),
  }),
});

const homeSchema = z.object({
  /** The rotating slides at the top of the home page. The first one is what search engines and visitors see first. */
  slides: z
    .array(
      z.object({
        /** Short name on the slide's button. */
        name: text,
        photo: z.enum(['worship', 'cafe', 'hug']),
        light: text,
        bold: text,
        text: z.string().trim().default(''),
        /** Shows the cafe's nights and hours, taken from the weekly schedule. */
        showCafeHours: z.boolean().default(false),
        button: z.string().trim().default(''),
        link: z.string().trim().default(''),
      }),
    )
    .min(1),
  localLight: text,
  localBold: text,
  localText: text,
  market: z.object({ show: z.boolean(), status: text, title: text, text }),
  cafeText: text,
  shapeLight: text,
  shapeBold: text,
  shapeText: text,
  shapeOptions: z.array(z.object({ label: text, detail: text })).min(1),
  ideaLabel: text,
  ideaDetail: text,
  pastorsHeading: text,
  pastorsText: text,
});

const aboutSchema = z.object({
  headLight: text,
  headBold: text,
  storyLight: text,
  storyBold: text,
  story: z.array(text).min(1),
  leaders: z.array(z.object({ name: text, role: text })).min(1),
  leadersText: z.array(text).min(1),
  beliefs: z.array(z.object({ title: text, text })).min(1),
});

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Write times like 09:30 or 19:00');

const gatheringsSchema = z.object({
  weekly: z.array(
    z.object({
      title: text,
      titleIsSpanish: z.boolean().default(false),
      kind: z.enum(['service', 'gathering', 'cafe']),
      day: z.enum(DAYS),
      start: time,
      end: z.union([z.literal(''), time]).default(''),
      detail: text,
      /** A regular offer that night, shown large on the cafe page. */
      offer: z.object({ title: text, deal: text, note: text }).optional(),
      /** Shown large beside a service time, such as "English + Español". */
      languages: z.string().trim().default(''),
      /** Kids church runs during this service. */
      kidsChurch: z.boolean().default(false),
    }),
  ),
  special: z.array(z.object({ title: text, detail: text, date: z.iso.date(), start: time })),
});

const ministriesSchema = z
  .array(
    z.object({
      /** Used in links, such as /ministries#men-of-valor. */
      id: z.string().regex(/^[a-z-]+$/),
      light: text,
      bold: text,
      who: text,
      text,
      topic: z.enum(Object.keys(topics) as [Topic, ...Topic[]]),
      button: text,
    }),
  )
  .min(1);

const closuresSchema = z.array(
  z.object({
    kind: z.enum(['service', 'gathering', 'cafe']),
    from: z.iso.date(),
    back: z.iso.date(),
    unconfirmed: z.boolean().optional(),
    label: text,
    reason: text,
    reasonSpanish: text,
  }),
);

export const site = siteSchema.parse(siteData);
export const home = homeSchema.parse(homeData);
export const about = aboutSchema.parse(aboutData);
export const closures = closuresSchema.parse(closuresData);
export const gatherings = gatheringsSchema.parse(gatheringsData);
export const ministries = ministriesSchema.parse(ministriesData);
/** The ministry's next date, when gatherings.json has a special event with the same name. */
export const nextMeeting = (m: { light: string; bold: string }) =>
  gatherings.special.filter((s) => s.title === `${m.light} ${m.bold}`).sort((a, b) => a.date.localeCompare(b.date))[0];
export const services = gatherings.weekly.filter((g) => g.kind === 'service');
export const cafeNights = gatherings.weekly.filter((g) => g.kind === 'cafe');

export const phoneLink = `tel:+1${site.phone.replaceAll('-', '')}`;

export const fullAddress = `${site.address.street}, ${site.address.city}, ${site.address.state} ${site.address.zip}`;
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${site.name}, ${fullAddress}`,
)}`;

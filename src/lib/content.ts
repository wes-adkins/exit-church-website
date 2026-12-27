import { z } from 'astro/zod';
import siteData from '../data/site.json';
import homeData from '../data/home.json';

// The files in src/data are edited by a volunteer. If something required is missing, the build stops here
// with a clear message and the site that is already live stays as it was.
const text = z.string().trim().min(1);

const siteSchema = z.object({
  name: text,
  address: z.object({ street: text, city: text, state: text, zip: text }),
  phone: z.string().regex(/^\d{3}-\d{3}-\d{4}$/, 'Write the phone number like 317-555-0100'),
  email: z.email(),
  facebook: z.url(),
  instagram: z.url(),
  services: z
    .array(z.object({ time: text, name: text, detail: text, nameIsSpanish: z.boolean().default(false) }))
    .min(1),
  /** Start time of the combined fifth-Sunday service. Empty until the church sets it. */
  combinedServiceTime: z.string().trim().default(''),
  announcement: z.object({
    show: z.boolean(),
    text: z.string().trim().default(''),
    link: z.union([z.literal(''), z.url()]).default(''),
  }),
});

const homeSchema = z.object({
  headline: text,
  intro: text,
  communityHeading: text,
  communityText: text,
  pastorsHeading: text,
  pastorsText: text,
});

export const site = siteSchema.parse(siteData);
export const home = homeSchema.parse(homeData);

export const fullAddress = `${site.address.street}, ${site.address.city}, ${site.address.state} ${site.address.zip}`;
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${site.name}, ${fullAddress}`,
)}`;

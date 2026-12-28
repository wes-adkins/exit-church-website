// Facts about the church and cafe in the format search engines and AI assistants read (schema.org).
// Everything comes from src/data, so it always matches what visitors see. Only list what the church has confirmed:
// the Tuesday prayer service is left out until it is.
import { getImage } from 'astro:assets';
import cafePhoto from '../assets/cafe.jpg';
import logoMark from '../assets/logo-mark.png';
import worshipPhoto from '../assets/banner-worship.jpg';
import { about, cafeNights, closures, directionsUrl, fullAddress, gatherings, ministries, services, site } from './content';
import { parseDay } from './closures';
import { addDays, churchToday } from './fifth-sunday';
import { isoDay, usualSundays } from './service-dates';

export type Thing = Record<string, unknown>;

const today = churchToday();
const home = new URL('/', import.meta.env.SITE).href;
const absolute = (path: string) => new URL(path, home).href;
const picture = async (src: ImageMetadata, width: number, format: 'jpg' | 'png' = 'jpg') =>
  absolute((await getImage({ src, width, format })).src);

const churchId = `${home}#church`;
const websiteId = `${home}#website`;
const address = {
  '@type': 'PostalAddress',
  streetAddress: site.address.street,
  addressLocality: site.address.city,
  addressRegion: site.address.state,
  postalCode: site.address.zip,
  addressCountry: 'US',
};
const place = { '@type': 'Place', name: site.name, address };

export const church: Thing = {
  '@type': ['Church', 'Organization'],
  '@id': churchId,
  name: site.name,
  url: home,
  description: `A young, bilingual church in ${site.address.city}, Indiana, with Sunday services in Spanish and English.`,
  telephone: `+1-${site.phone}`,
  address,
  hasMap: directionsUrl,
  areaServed: [`${site.address.city}, Indiana`, 'Madison County, Indiana'],
  knowsLanguage: ['en', 'es'],
  logo: await picture(logoMark, 600, 'png'),
  image: await picture(worshipPhoto, 1200),
  sameAs: [site.facebook, site.instagram],
};

export const cafe: Thing = {
  '@type': 'CafeOrCoffeeShop',
  '@id': `${absolute('/eleventh-hour-cafe')}#cafe`,
  name: 'The Eleventh Hour Cafe',
  url: absolute('/eleventh-hour-cafe'),
  description: `A late-night coffee shop inside ${site.name}, ${fullAddress}.`,
  address,
  hasMap: directionsUrl,
  image: await picture(cafePhoto, 1150),
  servesCuisine: 'Coffee',
  parentOrganization: { '@id': churchId },
  openingHoursSpecification: [
    ...cafeNights.map((n) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${n.day}`,
      opens: n.start,
      closes: n.end,
    })),
    // Opening and closing at midnight is how a closed day is written.
    ...closures
      .filter((c) => c.kind === 'cafe' && !c.unconfirmed)
      .map((c) => ({
        '@type': 'OpeningHoursSpecification',
        opens: '00:00',
        closes: '00:00',
        validFrom: c.from,
        validThrough: isoDay(addDays(parseDay(c.back), -1)),
      })),
  ],
};

const sundays = usualSundays(today, closures);
export const sundayServices: Thing[] = sundays.first
  ? services.map((s) => ({
      '@type': 'Event',
      name: `${s.title} at ${site.name}`,
      description: `${s.detail}${s.kidsChurch ? ' Kids church available.' : ''}`,
      startDate: `${sundays.first}T${s.start}`,
      eventSchedule: {
        '@type': 'Schedule',
        byDay: `https://schema.org/${s.day}`,
        startDate: sundays.first,
        startTime: s.start,
        repeatFrequency: 'P1W',
        scheduleTimezone: 'America/Indiana/Indianapolis',
        exceptDate: sundays.except,
      },
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      inLanguage: s.titleIsSpanish ? 'es' : ['en', 'es'],
      isAccessibleForFree: true,
      location: place,
      organizer: { '@id': churchId },
      url: absolute('/plan-a-visit'),
    }))
  : [];

export const ministryEvents: Thing[] = gatherings.special
  .filter((s) => s.date >= isoDay(today))
  .flatMap((s) => {
    const ministry = ministries.find((m) => `${m.light} ${m.bold}` === s.title);
    return ministry
      ? {
          '@type': 'Event',
          name: `${s.title} at ${site.name}`,
          description: ministry.text,
          startDate: `${s.date}T${s.start}`,
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
          location: place,
          organizer: { '@id': churchId },
          url: absolute(`/ministries#${ministry.id}`),
        }
      : [];
  });

export const pastors: Thing[] = about.leaders.map((l) => ({
  '@type': 'Person',
  name: l.name,
  jobTitle: l.role,
  worksFor: { '@id': churchId },
  url: absolute('/about#pastors'),
}));

interface PageFacts {
  url: string;
  /** Short name for the page. The home page has none. */
  name?: string;
  title: string;
  description: string;
  lang: string;
  image: string;
  extra: Thing[];
}

/** Everything one page says about itself, ready to print. */
export function pageGraph({ url, name, title, description, lang, image, extra }: PageFacts): string {
  const graph: Thing[] = [
    church,
    { '@type': 'WebSite', '@id': websiteId, url: home, name: site.name, inLanguage: ['en', 'es'], publisher: { '@id': churchId } },
    {
      '@type': 'WebPage',
      '@id': `${url}#page`,
      url,
      name: title,
      description,
      inLanguage: lang,
      isPartOf: { '@id': websiteId },
      about: { '@id': churchId },
      primaryImageOfPage: image,
    },
    ...(name
      ? [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: lang === 'es' ? 'Inicio' : 'Home', item: home },
              { '@type': 'ListItem', position: 2, name, item: url },
            ],
          },
        ]
      : []),
    ...extra,
  ];
  // "<" is written so that no text in the data can end the script early.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}

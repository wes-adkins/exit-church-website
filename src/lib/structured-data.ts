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
import { links, nav } from './links';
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
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'General questions',
    telephone: `+1-${site.phone}`,
    url: absolute('/contact'),
    availableLanguage: ['en', 'es'],
  },
  potentialAction: { '@type': 'DonateAction', name: 'Give', target: links.give, recipient: { '@id': churchId } },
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
  makesOffer: cafeNights.flatMap((n) =>
    n.offer
      ? {
          '@type': 'Offer',
          name: n.offer.title,
          description: `Every ${n.day}: ${n.offer.deal} ${n.offer.note}.`,
          url: absolute('/eleventh-hour-cafe'),
        }
      : [],
  ),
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
const inSpanish = (s: (typeof services)[number]) => ({
  name: s.titleIsSpanish ? s.title : 'Servicio bilingüe',
  detail: `${s.titleIsSpanish ? 'Enseñanza y adoración en español.' : 'Enseñanza en inglés y adoración en los dos idiomas.'}${s.kidsChurch ? ' Hay iglesia para niños.' : ''}`,
});
const sundayEvents = (spanish: boolean): Thing[] =>
  sundays.first
    ? services.map((s) => ({
        '@type': 'Event',
        '@id': `${absolute(spanish ? '/espanol' : '/plan-a-visit')}#service-${s.start.replace(':', '')}`,
        name: spanish ? `${inSpanish(s).name} en ${site.name}` : `${s.title} at ${site.name}`,
        description: spanish ? inSpanish(s).detail : `${s.detail}${s.kidsChurch ? ' Kids church available.' : ''}`,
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
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        inLanguage: s.titleIsSpanish ? 'es' : ['en', 'es'],
        isAccessibleForFree: true,
        image: church.image,
        location: place,
        organizer: { '@id': churchId },
        url: absolute(spanish ? '/espanol' : '/plan-a-visit'),
      }))
    : [];
export const sundayServices = sundayEvents(false);
export const sundayServicesInSpanish = sundayEvents(true);

const ministryId = (id: string) => `${absolute('/ministries')}#${id}`;
/** Ignite's age range isn't here because the church hasn't confirmed it. */
export const ministryGroups: Thing[] = ministries.map((m) => ({
  '@type': 'Organization',
  '@id': ministryId(m.id),
  name: `${m.light} ${m.bold}`,
  description: m.text,
  url: ministryId(m.id),
  parentOrganization: { '@id': churchId },
}));

/** Dated events that haven't happened yet. */
export const specialEvents: Thing[] = gatherings.special
  .filter((s) => s.date >= isoDay(today))
  .map((s) => {
    const ministry = ministries.find((m) => `${m.light} ${m.bold}` === s.title);
    const url = ministry ? ministryId(ministry.id) : absolute('/calendar');
    return {
      '@type': 'Event',
      '@id': `${absolute('/calendar')}#${s.date}-${s.start.replace(':', '')}`,
      name: `${s.title} at ${site.name}`,
      description: ministry?.text ?? s.detail,
      startDate: `${s.date}T${s.start}`,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      image: church.image,
      location: place,
      organizer: ministry ? { '@type': 'Organization', '@id': ministryId(ministry.id), name: s.title } : { '@id': churchId },
      url,
    };
  });

export const pastors: Thing[] = about.leaders.map((l) => ({
  '@type': 'Person',
  '@id': `${absolute('/about')}#${l.name.toLowerCase().replaceAll(' ', '-')}`,
  name: l.name,
  jobTitle: l.role,
  worksFor: { '@id': churchId },
  url: absolute('/about#pastors'),
}));

/** The statements of faith on the About page, each with its first sentence. */
export const beliefs: Thing = {
  '@type': 'DefinedTermSet',
  '@id': `${absolute('/about')}#beliefs`,
  name: `What ${site.name} believes`,
  url: `${absolute('/about')}#beliefs`,
  hasDefinedTerm: about.beliefs.map((b) => ({
    '@type': 'DefinedTerm',
    name: b.title,
    description: b.text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? b.text,
  })),
};

/** A list of links shown on a page, in the order visitors see them. */
export const linkList = (name: string, items: { title: string; text: string; href: string }[]): Thing => ({
  '@type': 'ItemList',
  name,
  numberOfItems: items.length,
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.title,
    description: item.text,
    url: absolute(item.href),
  })),
});

export type PageType = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';

interface PageFacts {
  type: PageType;
  url: string;
  /** Short name for the page. The home page has none. */
  name?: string;
  title: string;
  description: string;
  lang: string;
  image: string;
  imageAlt: string;
  extra: Thing[];
}

/** Everything one page says about itself, ready to print. */
export function pageGraph({ type, url, name, title, description, lang, image, imageAlt, extra }: PageFacts): string {
  const graph: Thing[] = [
    church,
    { '@type': 'WebSite', '@id': websiteId, url: home, name: site.name, inLanguage: ['en', 'es'], publisher: { '@id': churchId } },
    {
      '@type': type,
      '@id': `${url}#page`,
      url,
      name: title,
      description,
      inLanguage: lang,
      isPartOf: { '@id': websiteId },
      about: { '@id': churchId },
      primaryImageOfPage: { '@id': `${url}#image` },
      ...(name && { breadcrumb: { '@id': `${url}#breadcrumb` } }),
    },
    { '@type': 'ImageObject', '@id': `${url}#image`, url: image, contentUrl: image, width: 1200, height: 630, caption: imageAlt, inLanguage: lang },
    ...nav.map((item) => ({ '@type': 'SiteNavigationElement', name: item.label, description: item.detail, url: absolute(item.href) })),
    ...(name
      ? [
          {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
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

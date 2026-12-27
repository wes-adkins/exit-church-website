import { cafeNights, services } from './content';
import { clockTime } from './week.ts';

// The one place to change if the church system moves to a new address.
const CRM_URL = 'https://church-crm.web-ministry.workers.dev';

export const links = {
  give: 'https://exitanderson.churchcenter.com/giving',
  prayer: `${CRM_URL}/pray`,
  findGroup: `${CRM_URL}/find-a-group`,
  signUp: `${CRM_URL}/sign-up`,
};

const times = services.map((s) => clockTime(s.start).replace(/ [ap]\.m\.$/, '')).join(', ');
const nights = cafeNights.map((n) => n.day.slice(0, 3)).join(', ');

export const nav = [
  { href: '/plan-a-visit', label: 'Visit', detail: `Sundays ${times}` },
  { href: '/eleventh-hour-cafe', label: 'Cafe', detail: `Open late ${nights}` },
  { href: '/#shape', label: 'Get Involved', detail: 'Help shape the church' },
  { href: '/next-steps', label: 'Next Steps', detail: 'Explore faith' },
  { href: '/calendar', label: 'Calendar', detail: 'What’s happening' },
  { href: '/about', label: 'About', detail: 'Our story and beliefs' },
];

export const extraNav = [
  { href: '/espanol', label: 'Español', lang: 'es' },
  { href: '/contact', label: 'Contact', lang: undefined },
];

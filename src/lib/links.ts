// The one place to change if the church system moves to a new address.
const CRM_URL = 'https://church-crm.web-ministry.workers.dev';

export const links = {
  give: 'https://exitanderson.churchcenter.com/giving',
  prayer: `${CRM_URL}/pray`,
  findGroup: `${CRM_URL}/find-a-group`,
  signUp: `${CRM_URL}/sign-up`,
};

export const nav = [
  { href: '/plan-a-visit', label: 'Plan a Visit' },
  { href: '/about', label: 'About' },
  { href: '/next-steps', label: 'Next Steps' },
  { href: '/calendar', label: 'Calendar' },
  { href: '/contact', label: 'Contact' },
  { href: '/espanol', label: 'Español', lang: 'es' },
];

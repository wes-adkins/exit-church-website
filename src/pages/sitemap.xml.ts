import type { APIRoute } from 'astro';
import { hiddenPages } from '../lib/pages';

// Lists every page by itself, so a new page needs nothing added here.
const paths = Object.keys(import.meta.glob('./**/*.astro'))
  .map((file) => file.replace(/^\./, '').replace(/\.astro$/, '').replace(/\/index$/, '/'))
  .filter((path) => !hiddenPages.includes(path))
  .sort();

export const GET: APIRoute = ({ site }) => {
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site)}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};

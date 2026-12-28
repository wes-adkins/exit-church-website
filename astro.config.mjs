import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.exitanderson.com',
  // Scripts and styles always go in their own files, because public/_headers blocks any written into a page.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});

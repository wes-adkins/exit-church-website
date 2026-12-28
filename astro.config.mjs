import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.exitanderson.com',
  image: {
    // AVIF at 65 measured the same as the WebP the site used before, in a smaller file.
    service: { entrypoint: 'astro/assets/services/sharp', config: { avif: { quality: 65 } } },
  },
});

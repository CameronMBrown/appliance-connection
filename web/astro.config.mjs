import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'production', fileURLToPath(new URL('.', import.meta.url)), '');

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const designSystem = fileURLToPath(new URL('../design-system', import.meta.url));

export default defineConfig({
  // The public origin: canonical URLs, the sitemap, og:url. Override with SITE_URL
  // for a staging/preview deploy so it never claims the production address.
  site: (process.env.SITE_URL || env.SITE_URL || 'https://theapplianceconnection.ca').replace(/\/+$/, ''),
  integrations: [react()],
  vite: {
    resolve: {
      alias: { '@ds': designSystem },
    },
    server: {
      fs: { allow: [repoRoot] },
    },
  },
});

import { defineConfig } from 'astro/config';

// SITE_URL and BASE_PATH are set by the deploy workflow. Local default serves from "/".
export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  build: { format: 'preserve' },
});

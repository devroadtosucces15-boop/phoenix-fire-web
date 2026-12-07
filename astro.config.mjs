import { defineConfig } from 'astro/config';
import siteFiles from './src/integrations/siteFiles.mjs';

// SITE_URL and BASE_PATH are set by the deploy workflow. Local default serves from "/".
// Pages use flat relative links (index.html, match-123.html), so one build works under any base path.
export default defineConfig({
  output: 'static',
  outDir: process.env.PF_OUT || 'dist',
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  compressHTML: false,
  build: { format: 'preserve', inlineStylesheets: 'never' },
  integrations: [siteFiles()],
});

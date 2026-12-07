# Architecture

Static Astro site. GitHub Pages serves files only; the Cloudflare Worker (in the original repo) remains the backend for login and member data.

## Layers
- `src/pages`: one file per address or family.
- `src/layouts`: BaseLayout (html/head), SiteLayout (header/nav/footer), HubLayout (member shell).
- `src/components`: layout, sections, cards, widgets, ui.
- `src/lib`: build-time code only (data loaders, format, seo).
- `src/scripts`: browser code, loaded per page. `api/workerClient.ts` is the only Worker caller.
- `src/styles`: tokens, base, utilities, themes.
- `tools`: sync-data, build-api, build-redirects, check-parity.

## Data flow
`tools/sync-data.mjs` copies `data/` and config from the original repo, then `src/lib/data` loads and types it, pages render from it, and `tools/build-api.mjs` writes `api/*.json`.

## Build pipeline
1. `astro build` renders every page (`src/pages`, 600+ files) with `SiteLayout`/`HubLayout`/`PlainLayout`.
2. `src/middleware.ts` runs on every page: the emoji and ribbon-icon pass (`lib/site/dress.ts`), the heading-order, focus and crest-size pass (`lib/site/finalize.ts`) and the club theme (`lib/theme/applyTheme.ts` with `styles/themes/<theme>.theme.json`).
3. `src/integrations/siteFiles.mjs` (calls `tools/site-files.mjs`) adds everything that is not a page: themed stylesheets and scripts, `api/*.json` (vendored classic generator in `tools/classic`), assets, manifest, service worker, offline and 404 pages, members.html, tool folders, then the sitemap and the redirect stubs once the pages exist.
4. `PF_SKIP_SITE_FILES=1` builds only the pages (about 5 s) for quick checks.

## Verification tools
- `tools/check-parity.mjs <dist> <reference>`: compares each page with the original generator's output as parsed trees.
- `tools/compare-files.mjs`: byte comparison of everything that is not a page.
- `tools/check-urls.mjs`, `tools/check-links.mjs`: the URL contract and internal links.
- `tools/check-pages.mjs`: axe (WCAG 2.2 AA rules without colour contrast), overflow at 360 px, screenshots, in a real Chromium.
- `tests/`: loader against the original loader, theme rules, build output rules.

## Phases
0 Repo and rules; 1 Stacki trial (go/no-go); 2 Design system; 3 Data layer; 4 Public pages; 5 Member/staff pages; 6 Browser code; 7 Site files; 8 Soak; 9 Cutover (separate approval).
Each phase ends with a check; stop if it fails.

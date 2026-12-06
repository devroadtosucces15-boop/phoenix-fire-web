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

## Phases
0 Repo and rules; 1 Stacki trial (go/no-go); 2 Design system; 3 Data layer; 4 Public pages; 5 Member/staff pages; 6 Browser code; 7 Site files; 8 Soak; 9 Cutover (separate approval).
Each phase ends with a check; stop if it fails.

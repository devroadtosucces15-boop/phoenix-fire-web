# phoenix-fire-web

Astro rebuild of the Phoenix Fire Pro Clubs site. Static output (every page prerendered), deployed to GitHub Pages by a manual workflow.
The original generator repo, the live site, the bot and the Worker are untouched.

Preview: https://devroadtosucces15-boop.github.io/phoenix-fire-web/

## Run
```
npm ci
npm run dev        # local site (serves the generated files too)
npm run build      # pages + every other site file into dist/ (about 25 s)
npm run check      # astro check (types)
npm test           # loader vs original loader, theme rules, build rules (set PF_ORIGINAL for the loader comparison)
```
Pages only (about 5 s): `PF_SKIP_SITE_FILES=1 PF_OUT=dist-x npx astro build`.

## Checks against the original generator
Build the original once (`node phoenix/build.mjs --live --out <ref>` in a checkout of the original repo), then:
```
node tools/check-parity.mjs dist <ref> --all           # every page, as parsed trees
node tools/compare-files.mjs dist <ref>                # every non-page file, byte for byte
npm run check-urls && npm run check-links              # URL contract and internal links
node tools/check-pages.mjs dist --pages index.html,squad.html   # axe, overflow, screenshots (Chromium)
```
Status on 2026-12-07: all 616 pages equal the reference, 1,026 other files are byte-identical (the differing ones are comments and a build timestamp), 0 missing addresses, 0 broken internal links.

## Data
`node tools/sync-data.mjs <checkout of the original repo>` copies `data/` and the config. Nothing writes to the original.

Docs: `docs/` (ARCHITECTURE, NAMING, CONTENT-MODEL, URL-CONTRACT, THEMING, PORTING-GUIDE, DEPLOY). Rules for code agents: `CLAUDE.md`.

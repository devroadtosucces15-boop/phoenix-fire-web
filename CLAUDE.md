# Phoenix Fire web: rules for code agents

Rebuild of the Phoenix Fire Pro Clubs site as a static Astro project. Read `docs/` first.

## Hard constraints
1. Static output only. Every page prerendered. No server routes or request-time middleware.
2. URLs do not change: flat names (`match-<id>.html`, `player-<name>.html`). `build.format: 'preserve'`. Old addresses keep redirect stubs as real files.
3. Site lives under a sub-path. Never write a root-absolute link by hand; use the `href()` helper built on `import.meta.env.BASE_URL`.
4. Byte-compatible files: `api/*.json`, `cards/*.png`, `assets/crest.png`, `manifest.webmanifest`, `sw.js`, `share.png`, `members.html`.
5. The Cloudflare Worker API is a fixed contract. No renamed endpoints or changed request shapes.
6. No secrets and no bot workflows in this repo until cutover.
7. No scheduled workflow until cutover (results would post to Discord twice).

## Never
- Push to, open PRs on, or change settings of `devroadtosucces15-boop/Phoenix-Fire`.
- Add bot workflows, schedules, Actions secrets or Worker deploys here.
- Put page content in HTML strings or `set:html`. Use plain `.astro` markup with simple props (Stacki must be able to edit it).
- Hardcode brand text or colours. They come from `site.config.json` and `src/styles/themes/`.
- Keep stylesheets in generated or copied folders. They live in `src/styles/` or beside their component.

## Where things are
- Pages `src/pages`, layouts `src/layouts`, components `src/components/{layout,sections,cards,widgets,ui}`, build-time code `src/lib`, browser scripts `src/scripts`, styles `src/styles`.
- Every page must stay equal to the original generator's output unless a change is intended and written down (`tools/check-parity.mjs`). Accessibility fixes go in `src/styles/a11y.css`.
- Docs: `docs/ARCHITECTURE.md`, `docs/PORTING-GUIDE.md`, `docs/THEMING.md`, `docs/URL-CONTRACT.md`.

## Working
Follow the phases in `docs/ARCHITECTURE.md`. Phase 1 is a go/no-go in Stacki: stop and ask the owner. Report only checks that actually ran.

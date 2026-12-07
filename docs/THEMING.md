# Theming

Multi-club theming is kept. `src/styles/tokens.css` defines the tokens; each file in `src/styles/themes/` overrides colour tokens only. `site.config.json` sets `theme` and the `club` block; the `THEME` env var overrides it at build time. Components never hardcode brand text or colours. To add a club: add a theme file, a `club` entry and its crest.

## How it works now
- Page markup and shared stylesheets are written in the shared base palette and base club name (the form the original source had).
- `src/styles/themes/<theme>.theme.json` lists colour and name remaps; `src/lib/theme/applyTheme.ts` applies them to page HTML (middleware) and to every copied stylesheet and script (`tools/site-files.mjs`). Rules marked `assetsOnly` (hard-coded Discord invites) are not applied to page HTML, whose links come from `site.config.json`.
- `src/styles/themes/<theme>.css` is the theme layer (loaded last on every page); brand tokens (`plate`, `palette`) are appended from `site.config.json` at build time.
- Theme-only page content (the number of stars in the home hero) is under `hero` in the theme json, read with `themeMeta()`.
- Select a theme with `theme` in `site.config.json` or the `THEME` environment variable. Only `phoenix` exists today.
- `tests/theme.test.mjs` and `tests/build-output.test.mjs` fail if the base club name or palette appears in visible output.

# Theming

Multi-club theming is kept. `src/styles/tokens.css` defines the tokens; each file in `src/styles/themes/` overrides colour tokens only. `site.config.json` sets `theme` and the `club` block; the `THEME` env var overrides it at build time. Components never hardcode brand text or colours. To add a club: add a theme file, a `club` entry and its crest.

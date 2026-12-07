# Deliberate differences from the original generator's output

Everything else is equal (`tools/check-parity.mjs`, `tools/compare-files.mjs`).

| What | Why | Where |
|---|---|---|
| The `aria-label` was removed from player cards (`pc-card`), pitch markers (`pc-marker`, in `src/scripts/ui/pitch.js`), opponent links (`opl`), reel result cards (`scard`), video tiles (`wtp`) and match pitch players (`fm`). Their accessible name now comes from their visible content. | The labels did not contain the visible text (WCAG 2.5.3 Label in Name, level A); axe reported 300+ serious failures. | `PlayerCard.astro`, `VideoTile.astro`, `MatchReel.astro`, `MatchPitch.astro`, `opponents.astro`, `pitch.js` |
| The result mosaic cells are at least 24 px wide (`src/styles/a11y.css`, appended to the theme stylesheet). | WCAG 2.2 target size (2.5.8): they were 16 to 18 px. | `src/styles/a11y.css` |
| The players page search box keeps a usable width (11rem minimum, the row wraps) instead of shrinking to 30 px on phones. | The shrunken box was partly covered by a chip (target size). | `src/styles/a11y.css` |
| Neighbouring cards in the match reel fade to at most 65% (was 30%) and the active reel chip has dark text. | WCAG 1.4.3 contrast; the faded rating and the white-on-orange chip were below 4.5:1. | `src/scripts/ui/widgets.js`, `src/styles/a11y.css` |
| Build comments differ in the generated brand/config scripts, and `api/burners.json` carries the build time. | Not content. | `tools/site-files.mjs` |
| Pages added: `design-system.html`; files added: `tokens.css`, `base.css`, `utilities.css`, `design-system.css`. | Phase 2 design system. | `tools/url-contract.json` `additions` |

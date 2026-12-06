# Naming

| Kind | Rule | Example |
|---|---|---|
| Page file | The address it produces | `squad.astro` gives `squad.html` |
| Layout | PascalCase + Layout | `SiteLayout.astro` |
| Section | Area + what it is | `HomeHero.astro` |
| Component | PascalCase noun | `PlayerCard.astro` |
| UI primitive | Short noun | `Button.astro` |
| Browser module | camelCase behaviour | `liveBanner.ts` |
| Action function | Verb first | `openMatch()` |
| Build-time function | Verb first, pure | `formatScore()` |
| CSS class | block__element--modifier | `player-card__rating--gold` |
| CSS token | --category-name-step | `--color-ember-500` |
| id | Landmarks/anchors only | `id="main"` |
| Behaviour hook | data-action / data-feature | `data-action="open-watch"` |
| Test id | data-testid | `data-testid="player-card"` |

Rename a hook and the script that uses it in the same change.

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

## Where the existing code deviates
The first rebuild keeps the original browser class names and `data-*` hooks (they are a contract with `src/scripts`), so many classes are short (`pc-card`, `sbt`, `wx`). The `block__element--modifier` rule applies to new components. Rename a hook together with the script that uses it.

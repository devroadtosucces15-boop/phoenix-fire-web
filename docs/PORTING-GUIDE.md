# Porting guide: turning a generator builder into Astro pages

The original site is made by string-building JavaScript in the original repo (`next/pages/*.mjs`, `next/lib/widgets.mjs`, `next/lib/ui.mjs`).
Each builder is ported to `.astro` pages and components. A port is **done when `tools/check-parity.mjs` reports the page as "same"** against the reference build.

## Where things are
| Thing | Path |
|---|---|
| Original generator source (read only) | `$PF_ORIGINAL` = `~/Projects/phoenix-fire-reference/original` |
| Reference site, built by the original generator from the same data | `$PF_REF` = `~/Projects/phoenix-fire-reference/ref-site` |
| Data loader (typed) | `src/lib/data/index.ts` (`matches`, `players`, `clubStats`, `leaders`, `cfg` ...) |
| Shell | `src/layouts/SiteLayout.astro` (props `title`, `group`, `page`, `data`; slot `head` for page head parts) |
| Shared cards and primitives | `src/components/cards/*`, `src/components/ui/*` |
| Example of a finished page | `src/pages/about.astro` |

## How to port one builder function
1. Read the builder in `$PF_ORIGINAL/next/pages/<x>.mjs` and the helpers it calls.
2. Write the page in `src/pages/<address>.astro` (file name = address). Use `SiteLayout`.
3. Turn each template-string block into plain Astro markup. Move repeated parts into a component (`src/components/sections/` for a page section, `widgets/` for a visual widget). Components take simple props (strings, numbers, booleans, one data object).
4. Keep every class name, `id`, `data-*` attribute and inline `style` exactly as the original wrote it. Browser scripts depend on them.
5. Keep colours and club names as the original source has them (the shared base palette and the base club name). The active theme remaps them at build time (`src/styles/themes/<theme>.theme.json`, applied by `src/middleware.ts`). Do not hand-edit them to Phoenix values.
6. Do not copy `dress()`, `finalize()` or the theme logic: `src/middleware.ts` applies the emoji pass, the heading and focus pass and the theme to every page.
7. Page-specific `<head>` parts (extra stylesheet links, `<style>` blocks) go in `<Fragment slot="head">`. Use `<style is:inline>` and `<script is:inline src="x.js" defer>` so Astro leaves them where they are and does not bundle them.
8. No page content in HTML strings or `set:html`. Allowed: inline SVG internals from `ICON`, and JSON for scripts (`data-j` attributes built with `JSON.stringify`).
9. Build-time logic that does more than a few lines goes in `src/lib/` (typed, pure, verb-first names).
10. Dynamic families use `getStaticPaths()`. Flat names: `match-[id].astro` gives `match-123.html`. Keep `build.format: 'preserve'`.

## How to check
```
PF_SKIP_SITE_FILES=1 PF_OUT=dist-<yourname> npx astro build      # pages only, about 2 s; own PF_OUT per checkout
node tools/check-parity.mjs dist-<yourname> $PF_REF index.html     # one page
node tools/check-parity.mjs dist-<yourname> $PF_REF --match 'match-*.html' --show 5
```
The checker compares parsed trees (attribute order, empty `class=""` and whitespace between tags are ignored). It prints the first difference.
A page that differs only in values that change with the clock (for example "updated 3 min ago") is acceptable if you explain it; anything else must be fixed.

## What not to do
- Do not edit shared files (`src/layouts`, `src/lib/site`, `src/middleware.ts`, `tools/`) unless the task says so. Report the need instead.
- Do not change a public address or an `api/*.json` shape. Do not touch the original repo or its folder.

# Browser scripts

Plain browser scripts, one file per behaviour. They are served from the site root under their file name (`app.js`, `hubx.js` ...) because pages and other scripts load them by that name; the folders only organise the source.

| Folder | What |
|---|---|
| `core/` | Page boot: session, link resolution, PWA registration, the shared app, cards, hub shell glue. Loaded on every page. |
| `ui/` | Interface behaviours: motion, effects, menus, dialogs, forms, tables, tooltips, header, dock, navigator, widgets. Loaded on every page. |
| `features/public/` | Page features of the public site (join form, news, watch previews, rush, builds ...). Loaded by the page that needs them (declared in that page's head slot). |
| `features/hub/` | Member Hub rooms (clubhouse, handbook, match night, music ...). |
| `features/staff/` | Control Center and staff tools. |
| `vendor/` | Third-party libraries (Lenis, GSAP, ScrollTrigger, three.js), served untouched. |
| `themes/` | Per-club scripts (3D crest, effects, mock API). Not recoloured by the theme step. |
| `inline/` | Small scripts written into `<head>` by the layout (first-visit defaults, storage migration, motion boot). |

The list of scripts every page loads, and their order, is `src/lib/site/assets.ts`. Scripts a page needs on top of that are declared on the page itself.
These files run in the browser and are not type-checked; new behaviour should be written in TypeScript modules here.

## Status of per-page loading
Pages already load their own feature scripts (the head slot). The 40 scripts in the shared shell (`src/lib/site/assets.ts`) still load on every page: they depend on each other through `window` globals and splitting them needs browser tests per feature, so it is not done. `staffhub.js` is not referenced by any page or script (candidate for removal on owner approval); `phoenix-mock.js` is only used by builds that point at the in-page mock API.

# Content model

Every number on the site comes from files in `data/` (synced from the original repo by `tools/sync-data.mjs`; written there by the original repo's 15-minute update job) and from `site.config.json`.
`src/lib/data/index.ts` is the only typed way in. It is checked against the original loader by `tests/data-loader.test.mjs` (14 exports compared on the same data).

| Type | Source file(s) | Loader export | Notes |
|---|---|---|---|
| Site config | `site.config.json` (original `config.json` plus the `theme` key) | `cfg` | Club name, URLs, brand colours, feature flags (`features`), recruitment, streams, effects, Worker URL (`members.api`). No secrets. |
| Club | `data/clubs/<id>.json` (one per EA club in the organisation), `data/org.json` | `clubStats`, `orgInfo`, `players` | Several EA clubs are combined into one "club": members and matches are merged, duplicates counted once. |
| Matches | `data/matches/<matchId>.json` | `matches`, `recent` | One file per archived match; both sides' player lines, EA event counters decoded into `intel`. Newest first. |
| Players | built from the club members plus the match lines | `players`, `leaders`, `records` | `k` is the key (EA gamertag) used in `player-<k>.html`; `id` is the EA player id or `n-<slug>`. Form, hot and cold flags come from the last three ratings. |
| Opponents | derived from matches, `data/world.json` | `opponents` | Record against each club, EA skill rating and rank when known. |
| Burners | `data/burners/*.json` | `burners` | Temporary clubs, kept apart from league totals. |
| Game updates | `data/updates/*.json` | `updates` | FC patch notes, newest first. |
| Game rules | `data/game/*.json` | `game` | Newest dataset; also written to `game.json`. |
| Media | `data/media.json` | `media` | Latest YouTube and Twitch items for the Watch page. |
| Match intelligence | derived | `intel` | Coverage of the archive that carries decoded event counters; also written to `intel.json`. |

## Derived values (ported unchanged from the original loader)
Records (best win, most goals, career leaders), leaders (top 10 per stat), shapes (formation counts), `usualXI()`, `teamTotals()`, form (`form3`, `formAvg`, `hot`, `cold`), archetypes, and the skill/rank tier (`src/lib/format/rankTier.ts`).

## Files written at build time from the same data
`api/*.json` (13 files, by the vendored classic generator in `tools/classic`, byte-identical to the live site apart from the `updated` time in `burners.json`), `game.json`, `intel.json`, `manifest.webmanifest`, `sitemap.xml`, `robots.txt`, the redirect stub pages.

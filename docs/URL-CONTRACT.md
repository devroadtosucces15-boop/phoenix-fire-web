# URL contract

Every address the live site serves must keep working. Addresses are flat file names; GitHub Pages has no server redirects, so retired addresses are real stub files that forward the visitor (meta refresh and script, query and `#fragment` kept).

`tools/url-contract.json` is the machine-readable list (generated from the original generator's build on 2026-12-07). `npm run check-urls` (`tools/check-urls.mjs`) builds the expected set from that file plus the data and fails if any address is missing from `dist/`. Pages the rebuild adds on purpose are listed under `additions` in the same file.

## Fixed addresses (349)
- **48 pages**: 404.html, about.html, builds.html, burners.html, canvas.html, fixtures.html, halloffame.html, hub-alerts.html, hub-cardstudio.html, hub-clubhouse.html, hub-discoveries.html, hub-handbook.html, hub-matchnight.html, hub-medals.html, hub-music.html, hub-profile.html, hub-squad.html, hub-stats.html, hub-watchlist.html, hub.html, index.html, join.html, leaders.html, lookbook.html, matchday-demo.html, member.html, members.html, news.html, offline.html, opponents.html, playbook.html, player-studio.html, players.html, playstyle.html, results.html, rush.html, rushboard.html, scout.html, scouting.html, seasoncards.html, squad.html, staff-controlcenter.html, stats.html, studio.html, tactics.html, themedemo.html, updates.html, watch.html
- **23 retired-address stubs at the root**: apply.html, builder.html, compare.html, docs.html, feed.html, messages.html, staff-announce.html, staff-artwork.html, staff-audit.html, staff-backup.html, staff-boardroom.html, staff-content.html, staff-desk.html, staff-dugout.html, staff-halloffame.html, staff-health.html, staff-insights.html, staff-medals.html, staff-organization.html, staff-schedule.html, staff-switches.html, staff-tools.html, staff.html
- Tool folders: `activity/index.html`, `overlay/index.html`, `overlay/studio.html` (stream overlay and Discord Activity).
- Files other systems read: `api/*.json` (13 files; the bot and the browser scripts read them), `assets/crest.png` and the rest of `assets/` (bot embeds), `manifest.webmanifest`, `sw.js`, `offline.html`, `404.html`, `robots.txt`, `sitemap.xml`, `share.png`, `members.html` (player claim page; Discord links use `members.html#<key>`), the stylesheets and scripts at the root, `game.json`, `intel.json`.

## Data-driven families (computed from `data/`)
| Family | Pattern | Count now |
|---|---|---|
| Matches | `match-<id>.html` | 244 |
| Opponent clubs | `opp-<id>.html` | 208 |
| Players | `player-<name>.html` (name = the player key with `/` and `\\` replaced by `_`; spaces kept) | 93 |
| Old match addresses | `matches/<id>.html` (Discord embeds link here) | 244 |
| Old club addresses | `clubs/<id>.html`, `clubs/<id>-results.html` | 416 |
| Old player addresses | `players/<id>.html` | 93 |

## Rules
- Build with `build.format: 'preserve'`. Never add a trailing-slash or extension-less address.
- Links inside pages are flat and relative (`match-1.html`), so the same build works under any sub-path.
- Removing or renaming an address needs a stub at the old name.

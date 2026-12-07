# Cutover plan (Phase 9): not started, needs the owner's explicit go-ahead

Goal: the live address https://devroadtosucces15-boop.github.io/Phoenix-Fire/ is served by this build. Nothing here is done yet; no step touches the original repo until step 4.

## Before anything (all in this repo)
1. Soak (Phase 8): preview deployed from freshly synced data for 1 to 2 weeks (Actions: "Sync data from the original repo", then "Deploy preview"). Owner sign-off.
2. Owner finishes the Stacki trial (Phase 1) and decides how Stacki's global style blocks are kept (`docs/NAMING.md`).
3. Re-run on the day: `node tools/check-parity.mjs`, `compare-files`, `check-urls`, `check-links`, `check-pages` against a fresh original build.

## What the original update job does that this repo does not yet
`update.yml` in the original repo (every 15 minutes): fetch EA data into `data/`, build with `phoenix/build.mjs --live`, deploy to Pages, post results and alerts to Discord from bot scripts, commit `data/`. This repo has none of that on purpose.
To port (new workflow, secrets copied by the owner into this repo's Actions secrets, never into files):
- fetch step (`scripts/fetch.mjs`, needs EA access and the same env the original uses),
- build with `npm run build` instead of `phoenix/build.mjs` (`SITE_URL`, `BASE_PATH=/Phoenix-Fire/`),
- the Discord posting steps and `data/` commit exactly as in `update.yml`.
Only one repo may run the schedule at a time.

## Switch options (owner picks)
- A. Rename: rename the original repo (for example `Phoenix-Fire-legacy`), rename this one to `Phoenix-Fire`. The live address then points here; the old repo keeps its history and can be switched back. GitHub redirects old repo URLs, so check the Worker's `SITE_URL` and Discord links still match.
- B. Push this build into the original repo's Pages branch: needs write access to the original repo (not used so far).
Recommended: A, after tagging the original `main` as `pre-astro-cutover` (rollback point).

## Steps
1. Owner approval and a quiet window (no match night).
2. Tag original `main`. Copy the Actions secrets needed by the ported update workflow.
3. Test the ported workflow on a branch with Discord posting disabled (dry run), compare its output with the original's last run.
4. Disable the original's schedule, enable this repo's schedule, run once, verify the live pages and the Discord posts.
5. Rename or redirect as in option A. Re-check: `api/*.json` served at the live address, `members.html#<key>` links, `matches/<id>.html` links, bot reading `api/cards.json`.
6. Watch for one day. Rollback: re-enable the original's schedule and swap the repo names back.

## Open items that need the owner
- The Worker's `SITE_URL` is an origin only, so it already accepts the preview and the live address. The Discord OAuth login return address has not been tested from the preview.
- Whether to keep multi-club theming (decided: yes) and who maintains the second theme.
- The shared base palette still says NOREX in sources; output is checked for leaks by `tests/build-output.test.mjs`.

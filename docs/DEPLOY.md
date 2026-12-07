# Deploy

## Preview (now)
Actions, "Deploy preview" (manual, `workflow_dispatch` only): builds with `SITE_URL=https://devroadtosucces15-boop.github.io` and `BASE_PATH=/phoenix-fire-web/`, uploads `dist/` and deploys it to GitHub Pages.
Repo setting: Pages, Source = GitHub Actions. The preview address is https://devroadtosucces15-boop.github.io/phoenix-fire-web/ .

The preview has no schedule and no secrets. Data is whatever was last synced (`node tools/sync-data.mjs <original checkout>`, then commit).

## Limits of the preview
- The Cloudflare Worker only answers the live site's address, so login, member features and the Hub show their signed-out or fallback states here. (Owner decision: the preview address is not on the Worker allow list yet.)
- The canonical URLs, Open Graph tags and sitemap point at the live address (`siteUrl` in `site.config.json`) on purpose, so nothing on the preview competes with the live site in search.
- Installed copies (PWA) use the cache name `pf-v2`; bump it in `tools/lib/swap.mjs`/`tools/site-files.mjs` when the asset layout changes so installed copies refresh.

## Cutover (separate approval, not done)
1. Port `update.yml` (fetch data, build, deploy, post results) to this repo, with the secrets, and test it on a branch of the original repo.
2. Tag the original `main` (rollback point).
3. Switch Pages to this build. Keep `build.format: 'preserve'` and the contract in `docs/URL-CONTRACT.md`.
Do not run two scheduled workflows for the same Discord channels: results would be posted twice.

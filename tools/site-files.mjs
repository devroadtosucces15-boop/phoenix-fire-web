// Writes every file of the site that is not a page: stylesheets, browser scripts, staff manifests, manifest, api/*.json,
// assets/, service worker, offline/404, robots, sitemap, members.html, player studio, tool folders and redirect stubs.
// Run with tsx (it imports the typed build-time code in src/lib):  npx tsx tools/site-files.mjs --out dist [--pages]
// --pages  also writes what depends on the finished pages: sitemap.xml and the redirect stubs.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process';
import { cfg, players, game, intel, matches } from '../src/lib/data/index.ts';
import { applyTheme } from '../src/lib/theme/applyTheme.ts';
import { HASH_TABLE } from '../src/lib/site/linkmap.ts';
import { pageMeta } from '../src/lib/seo/pageMeta.ts';
import firstVisit from '../src/scripts/inline/firstVisit.ts';
import * as SM from '../src/lib/staff/staffmanifest.ts';
import * as SWAP from './lib/swap.mjs';
import { emitLegacyStubs } from './lib/redirects.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const THEME = process.env.THEME || cfg.theme || 'phoenix';
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const textExt = /\.(m?js|css|html|json|webmanifest|txt|svg)$/;

export function emitSiteFiles({ out, withPages = false }) {
  const W = (f, s) => { const d = path.join(out, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, s); };
  const themed = (s) => applyTheme(s, THEME);
  // themed text copy of a folder (the shared base sources are re-coloured and re-named for the active theme, vendor files untouched)
  const copyThemed = (srcDir, dstDir, { filter = () => true, flat = false } = {}) => {
    for (const e of fs.readdirSync(srcDir, { withFileTypes: true })) {
      if (e.name.startsWith('.') || !filter(e.name)) continue;
      const from = path.join(srcDir, e.name), to = path.join(dstDir, e.name);
      if (e.isDirectory()) { copyThemed(from, flat ? dstDir : to, { filter, flat }); continue; } // flat: browser scripts sit in feature folders in the source but are served from the site root
      fs.mkdirSync(dstDir, { recursive: true });
      if (/\.(m?js|css|html)$/.test(e.name) && !/vendor-/.test(e.name)) fs.writeFileSync(to, themed(fs.readFileSync(from, 'utf8'))); else fs.copyFileSync(from, to);
    }
  };
  fs.mkdirSync(out, { recursive: true });
  // 1. shared styles and scripts (themed), the demo pages
  copyThemed(path.join(root, 'src/styles/legacy'), out); for (const d of ['core', 'ui', 'features', 'vendor']) copyThemed(path.join(root, 'src/scripts', d), out, { flat: true }); copyThemed(path.join(root, 'src/legacy/html'), out);
  for (const f of ['tokens', 'base', 'utilities']) fs.copyFileSync(path.join(root, `src/styles/${f}.css`), path.join(out, `${f}.css`)); // the project's own design tokens, base and utilities
  // the demo pages are not Astro pages: give them the same head and tail parts the layout writes (first-visit script, theme css and scripts, robots / social tags)
  for (const f of fs.readdirSync(path.join(root, 'src/legacy/html'))) {
    const p = path.join(out, f); let h = fs.readFileSync(p, 'utf8'); const m = pageMeta(f, (h.match(/<title>([^<]*)<\/title>/) || [, cfg.siteTitle])[1].trim());
    const tags = [m.robots && `<meta name="robots" content="${m.robots}">`, m.description && `<meta name="description" content="${m.description}">`, m.canonical && `<link rel="canonical" href="${m.canonical}">`, ...Object.entries(m.og).map(([k, v]) => `<meta property="og:${k}" content="${v}">`), ...Object.entries(m.twitter).map(([k, v]) => `<meta name="twitter:${k}" content="${v}">`)].filter(Boolean).join('');
    if (!m.robots) h = h.replace(/<meta name="robots" content="[^"]*">/g, ''); // launched: public pages are indexable
    h = h.replace('<head>', `<head><script>${firstVisit.default ?? firstVisit}</script>`).replace('</head>', `<link rel="stylesheet" href="${THEME}.css">${tags}</head>`).replace('</body>', '<script src="phoenix3d.js" defer></script><script src="phoenix-fx.js" defer></script></body>');
    fs.writeFileSync(p, h);
  }
  // 2. theme layer: phoenix.css gets the brand tokens from the site config; theme scripts are already in the club's own colours
  const b = cfg.brand || {};
  const tokens = [['plate-top', b.plate?.top], ['plate-bottom', b.plate?.bottom], ['pal-top', b.palette?.top], ['pal-bottom', b.palette?.bottom], ['pal-veil', b.palette?.veil]];
  if (tokens.some(([, v]) => !v)) throw new Error('site.config.json brand.plate and brand.palette are required (top, bottom, veil)');
  W(`${THEME}.css`, rd(`src/styles/themes/${THEME}.css`) + '\n/* accessibility fixes (src/styles/a11y.css) */\n' + rd('src/styles/a11y.css') + `\n/* brand tokens (site.config.json) */\n:root{${tokens.map(([k, v]) => `--${k}:${v}`).join(';')}}\n`);
  for (const f of fs.readdirSync(path.join(root, 'src/scripts/themes'))) fs.copyFileSync(path.join(root, 'src/scripts/themes', f), path.join(out, f));
  W('phoenix-api.json', applyTheme(rd('src/legacy/phoenix-api.json'), THEME, { colors: false, names: true })); // recorded Worker answers: club names only
  // 3. hooks the generator patched into shared scripts
  const patch = (f, fn) => { const p = path.join(out, f); if (fs.existsSync(p)) fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8'))); };
  patch('app.js', (s) => s.replace('if (!window.NOREX_API) {', 'if (!window.NOREX_API || window.PF_MOCK) {'));
  patch('crest3d.js', (s) => s.replace(/const tex = new T\.TextureLoader\(\)[\s\S]*?p\.position\.z = -i \* 0\.018; group\.add\(p\);\s*\}/, 'const group = new T.Group(); scene.add(group); const built = await window.PhoenixCrest3D.build(T, 2.5); group.add(built.group); cam.position.z = 6.4;'));
  patch('dock.js', (s) => s.replace('/*@STAFF_LISTS@*/', themed(SM.dockLists())));
  W('staffmanifest.js', themed(SM.manifestJs())); W('staffnav.js', themed(SM.navJs()));
  // 4. data files the browser reads
  W('game.json', JSON.stringify(game));
  W('intel.json', JSON.stringify({ coverage: intel.coverage, club: intel.club, players: Object.fromEntries(players.filter((p) => p.intel).map((p) => [p.n, p.intel])), matches: Object.fromEntries(matches.filter((m) => m.intel.us || m.intel.opp).map((m) => [m.id, m.intel])) }));
  const CLUB = cfg.siteTitle || 'CLUB', INK = b.ink || '#080b11';
  W('manifest.webmanifest', JSON.stringify({ id: CLUB.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: CLUB, short_name: CLUB.split(' ')[0], description: 'Results, squad, stats and the members Hub of ' + CLUB + '.', start_url: 'index.html', scope: './', display: 'standalone', orientation: 'portrait', background_color: INK, theme_color: INK, icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }], shortcuts: [{ name: 'Results', url: 'results.html' }, { name: 'Match Night', url: 'hub-matchnight.html' }, { name: 'Stats', url: 'stats.html' }] }));
  // 5. stream overlay and Discord Activity tool folders, branded from the config
  const stream = path.join(root, 'src/legacy/stream');
  for (const d of fs.readdirSync(stream)) copyThemed(path.join(stream, d), path.join(out, d));
  const brand = (crest) => `/* written by tools/site-files.mjs from site.config.json */\nwindow.PF_BRAND = ${JSON.stringify({ name: CLUB, motto: b.motto, accent: b.red, ink: b.ink, goldTop: b.plate?.top, goldBottom: b.plate?.bottom, crest })};\n`;
  W('overlay/overlay-brand.js', brand('../crest-sm.png')); W('activity/overlay-brand.js', brand('crest-sm.png'));
  fs.copyFileSync(path.join(root, 'public/crest-sm.png'), path.join(out, 'activity/crest-sm.png'));
  const ch = /twitch\.tv\/(?:popout\/)?([A-Za-z0-9_]{3,25})/i.exec(cfg.streams?.twitch ?? '')?.[1]?.toLowerCase() ?? '';
  W('activity/activity-config.js', `/* written by tools/site-files.mjs from site.config.json */\nwindow.PF_ACTIVITY = ${JSON.stringify({ channel: ch })};\n`);
  // 6. api/*.json and assets/ from the vendored classic generator
  const classic = path.join(root, '.generated/classic');
  execFileSync('node', [path.join(root, 'tools/build-api.mjs'), classic], { stdio: ['ignore', 'ignore', 'inherit'] });
  fs.cpSync(path.join(classic, 'api'), path.join(out, 'api'), { recursive: true });
  copyThemed(path.join(classic, 'assets'), path.join(out, 'assets'));
  fs.cpSync(path.join(root, 'src/legacy/assets-overlay'), path.join(out, 'assets'), { recursive: true }); // club art over the base assets (bot embeds read assets/crest.png)
  // 7. service worker, offline and 404 pages, robots
  W('sw.js', themed(SWAP.swSource()).replace(/nx-v2/g, 'pf-v2'));
  W('offline.html', themed(SWAP.offlineHtml())); W('404.html', themed(SWAP.notFoundHtml()));
  const site = String(cfg.siteUrl || '').replace(/\/?$/, '/');
  W('robots.txt', cfg.launch?.public === true ? `User-agent: *\nAllow: /\nDisallow: /hub\nDisallow: /staff\nDisallow: /overlay\nDisallow: /activity\n\nSitemap: ${site}sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
  // 8. members.html (player claim), player studio and its helpers
  const api = cfg.members?.api || '';
  W('members.html', rd('src/legacy/claim.html').replace('__PHOENIX_API__', api).replace('__PHOENIX_HASHES__', JSON.stringify(HASH_TABLE)));
  const studio = path.join(root, 'src/legacy/studio');
  for (const name of fs.readdirSync(studio)) { if (name === 'player-studio.html') W(name, fs.readFileSync(path.join(studio, name), 'utf8').replace('__PHOENIX_API__', api)); else fs.copyFileSync(path.join(studio, name), path.join(out, name)); }
  // 9. things that need the finished pages
  if (withPages) {
    const htmls = fs.readdirSync(out).filter((f) => f.endsWith('.html'));
    if (cfg.launch?.public === true) {
      const day = new Date().toISOString().slice(0, 10), x = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const listed = htmls.filter((f) => SWAP.indexable(f) && !/name="robots" content="[^"]*noindex/.test(fs.readFileSync(path.join(out, f), 'utf8'))).sort();
      W('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((f) => `<url><loc>${x(site + (f === 'index.html' ? '' : f))}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
    }
    const stubs = emitLegacyStubs({ out, players: players.map((p) => ({ id: p.id, k: p.k })) });
    console.log(`site files: ${Object.keys(stubs).length} redirect stubs`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf('--out');
  const out = path.resolve(root, i > -1 ? process.argv[i + 1] : '.generated/site');
  emitSiteFiles({ out, withPages: process.argv.includes('--pages') });
  console.log('site files written to', path.relative(root, out));
}

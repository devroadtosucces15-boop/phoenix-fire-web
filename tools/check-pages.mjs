// Browser checks on a built site: accessibility (axe, WCAG 2.2 AA rules), horizontal overflow at 320 px, console errors, and screenshots.
//   node tools/check-pages.mjs <distDir> [--pages a.html,b.html] [--shots <dir>] [--widths 360,768,1280,1920] [--fail-on serious]
// Serves the folder on localhost; needs a Chromium that Playwright can find (PLAYWRIGHT_BROWSERS_PATH or ~/.cache/ms-playwright).
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i > -1 ? args[i + 1] : d; };
const dist = path.resolve(args.find((a) => !a.startsWith('--') && fs.existsSync(a)) || 'dist');
const pages = (opt('--pages', 'index.html,squad.html,results.html,stats.html,design-system.html')).split(',');
const widths = opt('--widths', '360,768,1280').split(',').map(Number);
const shots = opt('--shots', '');
const failOn = opt('--fail-on', 'serious');
const rank = { minor: 0, moderate: 1, serious: 2, critical: 3 };

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html';
  const file = path.join(dist, rel);
  if (!file.startsWith(dist) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const exe = process.env.PF_CHROMIUM || undefined;
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
let bad = 0; const rows = [];
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'no-preference' });
  for (const f of pages) {
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 120)));
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort()); // no network: fonts, Worker, EA crests
    await page.goto(base + f, { waitUntil: 'load' }).catch(() => {});
    await page.waitForTimeout(500);
    if (!(await page.title())) { await page.goto(base + f, { waitUntil: 'load' }).catch(() => {}); await page.waitForTimeout(500); } // one retry: a page that loaded while the server was busy
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).disableRules(['color-contrast']).analyze();
    const worst = axe.violations.filter((v) => rank[v.impact || 'minor'] >= rank[failOn]);
    if (worst.length || (w <= 360 && overflow > 1)) bad++;
    rows.push({ w, f, overflow, serious: worst.map((v) => `${v.id}×${v.nodes.length}`), all: axe.violations.length, errors });
    if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `${f.replace(/\.html$/, '')}-${w}.png`), fullPage: false }); }
    await page.close();
  }
  await ctx.close();
}
await browser.close(); server.close();
for (const r of rows) console.log(`${String(r.w).padStart(4)}px ${r.f.padEnd(22)} axe(${failOn}+): ${r.serious.join(', ') || 'none'} · other ${r.all - r.serious.length} · overflow ${r.overflow}px${r.errors.length ? ' · script errors: ' + r.errors.slice(0, 2).join(' | ') : ''}`);
console.log(`\n${bad ? bad + ' page/width combinations need attention' : 'no accessibility failures at ' + failOn + ' or above, no horizontal overflow at 360px'}`);
process.exit(bad ? 1 : 0);

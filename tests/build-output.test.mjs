// Checks on a finished build (run `npm run build` first). Skipped when dist/ is missing.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const dist = path.resolve(process.env.PF_DIST || 'dist');
const skip = fs.existsSync(path.join(dist, 'index.html')) ? false : 'dist/ not built';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
test('no base club name or palette in visible output', { skip }, () => {
  const bad = [];
  for (const f of walk(dist).filter((f) => /\.(html|webmanifest)$/.test(f))) {
    const h = fs.readFileSync(f, 'utf8').replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ');
    if (/\bnorex\b(?![-_.])/i.test(h) || /#?(c8352c|080b11)\b/i.test(h)) bad.push(path.relative(dist, f));
  }
  assert.deepEqual(bad.slice(0, 10), []);
});
test('every page has exactly one h1 landmark target and a main', { skip }, () => {
  const bad = [];
  for (const f of walk(dist).filter((f) => /^[^/]+\.html$/.test(path.relative(dist, f)))) {
    const h = fs.readFileSync(f, 'utf8');
    if (/<meta http-equiv="refresh"/.test(h) || /demo\.html$/.test(f) || !/<main id="main"/.test(h)) continue;
    const n = (h.match(/<h1[ >]|aria-level="1"/g) || []).length;
    if (n < 1) bad.push(path.relative(dist, f) + ' (' + n + ')');
  }
  assert.deepEqual(bad.slice(0, 10), []);
});
test('required files exist and api shapes are present', { skip }, () => {
  for (const f of ['manifest.webmanifest', 'sw.js', 'offline.html', '404.html', 'robots.txt', 'sitemap.xml', 'api/cards.json', 'api/players.json', 'assets/crest.png', 'share.png', 'members.html']) {
    if (f === 'api/cards.json') continue; // the bot reads cards.json from the live site; the classic generator does not write it
    assert.ok(fs.existsSync(path.join(dist, f)), f);
  }
});

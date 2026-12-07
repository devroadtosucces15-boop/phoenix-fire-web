// URL contract check: every address in tools/url-contract.json must exist in the built site, plus the data-driven families computed from data/.
//   npx tsx tools/check-urls.mjs <distDir>           exit code 1 when something is missing
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { matches, players, opponents } from '../src/lib/data/index.ts';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(process.argv[2] || 'dist');
const contract = JSON.parse(fs.readFileSync(path.join(root, 'tools/url-contract.json'), 'utf8'));
const expected = new Set(contract.fixed);
for (const f of contract.additions ?? []) expected.add(f); // pages and files added by the rebuild
for (const m of matches) { expected.add(`match-${m.id}.html`); expected.add(`matches/${m.id}.html`); }
for (const o of opponents) { expected.add(`opp-${o.id}.html`); expected.add(`clubs/${o.id}.html`); expected.add(`clubs/${o.id}-results.html`); }
for (const p of players) { expected.add(`player-${String(p.k).replace(/[\\/]/g, '_')}.html`); if (p.id != null) expected.add(`players/${p.id}.html`); }
const missing = [...expected].filter((f) => !fs.existsSync(path.join(dist, f))).sort();
const extra = [];
const walk = (d, base = d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, base); else if (!expected.has(path.relative(base, p)) && /\.html$/.test(e.name)) extra.push(path.relative(base, p)); } };
walk(dist);
console.log(`expected ${expected.size} addresses, missing ${missing.length}, extra html pages ${extra.length}`);
if (missing.length) console.log('MISSING:', missing.slice(0, 40).join(' '), missing.length > 40 ? '…' : '');
if (extra.length) console.log('EXTRA (not in the contract):', extra.slice(0, 20).join(' '));
process.exit(missing.length ? 1 : 0);

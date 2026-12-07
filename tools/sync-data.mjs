// Copies the club data and the site config from a checkout of the original repo (read only).
//   node tools/sync-data.mjs <path-to-original-checkout>
// data/ is replaced by the original's data/; site.config.json is the original's config.json plus this project's own keys (kept from the current file).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const from = process.argv[2] && path.resolve(process.argv[2]);
if (!from || !fs.existsSync(path.join(from, 'config.json')) || !fs.existsSync(path.join(from, 'data'))) { console.error('usage: node tools/sync-data.mjs <original checkout with config.json and data/>'); process.exit(2); }
const OWN_KEYS = ['theme']; // keys that belong to this project and are not in the original config
const current = fs.existsSync(path.join(root, 'site.config.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8')) : {};
const incoming = JSON.parse(fs.readFileSync(path.join(from, 'config.json'), 'utf8'));
const next = Object.fromEntries([...OWN_KEYS.map((k) => [k, current[k] ?? 'phoenix']), ...Object.entries(incoming)]);
fs.rmSync(path.join(root, 'data'), { recursive: true, force: true });
fs.cpSync(path.join(from, 'data'), path.join(root, 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'site.config.json'), JSON.stringify(next, null, 2) + '\n');
const count = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0);
console.log(`synced ${count(path.join(root, 'data'))} data files and site.config.json from ${from}`);

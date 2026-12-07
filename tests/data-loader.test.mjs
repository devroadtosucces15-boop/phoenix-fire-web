// The typed loader must give the same numbers as the original generator's loader (next/lib/data.mjs) on the same data.
// PF_ORIGINAL = a checkout of the original repo whose data/ matches this repo's data/ (run tools/sync-data.mjs first).
//   PF_ORIGINAL=~/Projects/phoenix-fire-reference/original npx tsx --test tests/
import test from 'node:test'; import assert from 'node:assert/strict'; import path from 'node:path'; import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const orig = process.env.PF_ORIGINAL;
const ours = await import('../src/lib/data/index.ts');
const skip = !orig || !fs.existsSync(path.join(orig, 'next/lib/data.mjs')) ? 'PF_ORIGINAL not set' : false;
const old = skip ? null : await import(pathToFileURL(path.join(orig, 'next/lib/data.mjs')).href);
const same = (name) => test(`loader: ${name} matches the original`, { skip }, () => assert.deepEqual(JSON.parse(JSON.stringify(ours[name])), JSON.parse(JSON.stringify(old[name]))));
['matches', 'players', 'clubStats', 'recent', 'opponents', 'burners', 'updates', 'media', 'game', 'intel', 'shapes', 'leaders', 'records', 'features'].forEach(same);
test('loader: usualXI matches the original', { skip }, () => assert.deepEqual(JSON.parse(JSON.stringify(ours.usualXI())), JSON.parse(JSON.stringify(old.usualXI()))));
test('loader: sanity', () => { assert.ok(ours.players.length > 50); assert.ok(ours.matches.length > 100); assert.ok(ours.matches.every((m) => ['W', 'D', 'L'].includes(m.res))); });

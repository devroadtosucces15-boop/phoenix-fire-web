// Writes the redirect stub pages (old addresses that GitHub Pages cannot redirect on the server) into a built site folder.
//   npx tsx tools/build-redirects.mjs <distDir>
// Normally the build does this itself (src/integrations/siteFiles.mjs); this command is for re-running it on an existing folder.
import path from 'node:path';
import { players } from '../src/lib/data/index.ts';
import { emitLegacyStubs } from './lib/redirects.mjs';
const out = path.resolve(process.argv[2] || 'dist');
const stubs = emitLegacyStubs({ out, players: players.map((p) => ({ id: p.id, k: p.k })) });
console.log(`${Object.keys(stubs).length} redirect stubs written to ${out}`);

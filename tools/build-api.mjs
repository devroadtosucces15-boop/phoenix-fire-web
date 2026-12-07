// Writes api/*.json (and the classic assets/ folder) exactly as the original generator does.
// The classic generator (tools/classic/scripts/build.mjs) is vendored unchanged; it needs data/ and the site config next to it,
// so it runs in a temp folder. Usage: node tools/build-api.mjs <outDir>
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(process.argv[2] || path.join(root, '.generated/classic'));
const stage = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pf-classic-'));
try {
  fs.cpSync(path.join(root, 'tools/classic'), stage, { recursive: true });
  fs.cpSync(path.join(root, 'data'), path.join(stage, 'data'), { recursive: true });
  const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8')); delete cfg.theme;
  fs.writeFileSync(path.join(stage, 'config.json'), JSON.stringify({ ...cfg, siteTitle: cfg.siteTitle, members: { ...(cfg.members || {}) } }));
  fs.rmSync(out, { recursive: true, force: true });
  execFileSync('node', [path.join(stage, 'scripts/build.mjs')], { stdio: ['ignore', 'ignore', 'inherit'], cwd: stage, env: { ...process.env, NOREX_OUT: out } });
  console.log('classic build ->', path.relative(root, out), fs.readdirSync(path.join(out, 'api')).length + ' api files');
} finally { fs.rmSync(stage, { recursive: true, force: true }); }

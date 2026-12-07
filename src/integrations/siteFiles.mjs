// Adds the files that are not pages (see tools/site-files.mjs): served in dev, written into dist after the build.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { emitSiteFiles } from '../../tools/site-files.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2' };

export default function siteFiles() {
  const root = process.cwd();
  const devDir = path.join(root, '.generated/dev-site');
  return {
    name: 'phoenix-site-files',
    hooks: {
      'astro:server:setup': ({ server, logger }) => {
        emitSiteFiles({ out: devDir, withPages: false });
        logger.info('site files ready in .generated/dev-site');
        server.middlewares.use((req, res, next) => {
          let rel; try { rel = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, ''); } catch { return next(); }
          if (!rel || rel.endsWith('/')) rel += 'index.html';
          const file = path.join(devDir, rel);
          if (!file.startsWith(devDir + path.sep)) return next();
          fs.stat(file, (err, st) => {
            if (err || !st.isFile()) return next();
            res.setHeader('Content-Type', TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
            fs.createReadStream(file).pipe(res);
          });
        });
      },
      'astro:build:done': ({ dir, logger }) => {
        if (process.env.PF_SKIP_SITE_FILES) { logger.info('PF_SKIP_SITE_FILES set: pages only'); return; }
        const out = fileURLToPath(dir);
        const tmp = path.join(root, '.generated/build-site');
        fs.rmSync(tmp, { recursive: true, force: true });
        emitSiteFiles({ out: tmp, withPages: false });
        // files from the generator never overwrite what Astro wrote (pages, public/ files)
        let n = 0;
        const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const from = path.join(d, e.name), to = path.join(out, path.relative(tmp, from)); if (e.isDirectory()) walk(from); else if (!fs.existsSync(to)) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); n++; } } };
        walk(tmp);
        // the sitemap and redirect stubs need the finished pages
        emitSiteFiles({ out, withPages: true });
        logger.info(`${n} site files added to the build`);
      },
    },
  };
}

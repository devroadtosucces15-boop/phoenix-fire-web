// Link check: every internal href / src in the built html pages must resolve to a file in the built site.
//   node tools/check-links.mjs <distDir>        exit code 1 when a link is broken
import fs from 'node:fs'; import path from 'node:path';
import { parse } from 'parse5';
const dist = path.resolve(process.argv[2] || 'dist');
const pages = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.html')) pages.push(p); } }; walk(dist);
let checked = 0; const broken = new Map();
const attrs = { a: 'href', link: 'href', img: 'src', script: 'src', source: 'src', iframe: 'src' };
const visit = (n, file) => {
  if (n.attrs && attrs[n.tagName]) {
    const a = n.attrs.find((x) => x.name === attrs[n.tagName]);
    const v = a?.value?.trim();
    if (v && !/^(https?:|mailto:|tel:|data:|javascript:|#|\/\/)/i.test(v) && !/\$\{|\{\{/.test(v)) {
      const clean = decodeURIComponent(v.split('#')[0].split('?')[0]);
      if (clean) {
        checked++;
        const target = clean.startsWith('/') ? path.join(dist, clean) : path.resolve(path.dirname(file), clean);
        if (!(fs.existsSync(target) && (fs.statSync(target).isFile() || fs.existsSync(path.join(target, 'index.html'))))) { const k = path.relative(dist, file); if (!broken.has(k)) broken.set(k, []); broken.get(k).push(v); }
      }
    }
  }
  (n.childNodes || []).forEach((c) => visit(c, file)); if (n.content) visit(n.content, file);
};
for (const f of pages) visit(parse(fs.readFileSync(f, 'utf8')), f);
console.log(`checked ${checked} internal links in ${pages.length} pages: ${[...broken.values()].reduce((a, b) => a + b.length, 0)} broken in ${broken.size} pages`);
for (const [k, v] of [...broken].slice(0, 15)) console.log(' ', k, '->', [...new Set(v)].slice(0, 6).join(', '));
process.exit(broken.size ? 1 : 0);

// Content parity between a built page and the reference page (the original generator's output).
// Pages are parsed and compared as trees: tag names, attributes (order ignored, empty class ignored), text with whitespace collapsed,
// scripts and styles as written. Comments are ignored. Also reports the text and link differences on their own.
//   node tools/check-parity.mjs <ourDir> <referenceDir> <page.html ...>        one or more pages
//   node tools/check-parity.mjs <ourDir> <referenceDir> --match 'match-*.html'  every page matching a glob
//   node tools/check-parity.mjs <ourDir> <referenceDir> --all                   every top-level html page in the reference
// Exit code 1 when any page differs.
import fs from 'node:fs'; import path from 'node:path';
import { parse } from 'parse5';

const args = process.argv.slice(2);
const flag = (k) => { const i = args.indexOf(k); return i > -1 ? args.splice(i, 2)[1] : null; };
const all = args.includes('--all'); if (all) args.splice(args.indexOf('--all'), 1);
const matchGlob = flag('--match'); const quiet = args.includes('--quiet'); if (quiet) args.splice(args.indexOf('--quiet'), 1);
const limit = +(flag('--show') || 3);
const [ours, ref, ...pages] = args;
if (!ours || !ref) { console.error('usage: check-parity.mjs <ourDir> <referenceDir> [--all | --match glob | pages...]'); process.exit(2); }
const re = matchGlob ? new RegExp('^' + matchGlob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$') : null;
const list = all || re ? fs.readdirSync(ref).filter((f) => f.endsWith('.html') && (all || re.test(f))) : pages;

// Deliberate differences from the original (docs/PARITY-DEVIATIONS.md): an aria-label that did not contain the visible text (WCAG 2.5.3) was removed
// from these links and buttons, so their name now comes from their content. The label is ignored here; everything else must match.
const A11Y_LABEL_DROPPED = /(^|\s)(pc-card|pc-marker|opl|scard|wtp|fm)(\s|$)/;
const ws = (s) => s.replace(/\s+/g, ' ').trim();
// SVG gradient / clip ids of the trophy cups count up across the whole build, so the numbers depend on page order: compare the shape only
const normIds = (s) => s.replace(/\b(cg|cc)c\d+\b/g, '$1cN');
function tokens(html) {
  const out = []; const text = [], links = [];
  const walk = (n, trail) => {
    if (n.nodeName === '#comment') return;
    if (n.nodeName === '#text') { const t = ws(n.value); if (t) { out.push('"' + t + '"'); text.push(t); } return; }
    if (n.nodeName === '#documentType') { out.push('<!doctype>'); return; }
    if (n.nodeName === '#document') { n.childNodes.forEach((c) => walk(c, trail)); return; }
    const tag = n.tagName;
    const attrs = (n.attrs || []).filter((a) => !(a.name === 'class' && !a.value.trim()) && !(a.name === 'aria-label' && A11Y_LABEL_DROPPED.test((n.attrs.find((x) => x.name === 'class') || {}).value || ''))).map((a) => `${a.name}=${JSON.stringify(normIds(a.name === 'class' ? ws(a.value) : a.value))}`).sort();
    out.push(`<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}>`);
    if (tag === 'a') { const h = (n.attrs || []).find((a) => a.name === 'href'); if (h) links.push(h.value); }
    const kids = tag === 'template' ? n.content.childNodes : n.childNodes;
    if (tag === 'script' || tag === 'style') { const v = kids.map((k) => k.value || '').join(''); if (v.trim()) out.push('"' + v.trim() + '"'); }
    else kids.forEach((c) => walk(c, trail));
    out.push(`</${tag}>`);
  };
  walk(parse(html), []);
  return { out, text: text.join(' '), links };
}
const clip = (s, n = 160) => (s.length > n ? s.slice(0, n) + '…' : s);
let bad = 0, same = 0; const missing = [];
for (const f of list) {
  const a = path.join(ours, f), b = path.join(ref, f);
  if (!fs.existsSync(a)) { missing.push(f); continue; }
  const A = tokens(fs.readFileSync(a, 'utf8')), B = tokens(fs.readFileSync(b, 'utf8'));
  if (A.out.length === B.out.length && A.out.every((t, i) => t === B.out[i])) { same++; if (!quiet && list.length <= 12) console.log(`same  ${f}`); continue; }
  bad++;
  const i = A.out.findIndex((t, k) => t !== B.out[k]); const k = i < 0 ? Math.min(A.out.length, B.out.length) : i;
  console.log(`DIFF  ${f}  (tokens ours ${A.out.length} / reference ${B.out.length}; first difference at ${k})`);
  if (bad <= limit) {
    console.log('  ours:      ' + clip(A.out.slice(Math.max(0, k - 2), k + 3).join(' ')));
    console.log('  reference: ' + clip(B.out.slice(Math.max(0, k - 2), k + 3).join(' ')));
    console.log(`  text same: ${A.text === B.text}   links same: ${JSON.stringify(A.links) === JSON.stringify(B.links)}`);
  }
}
console.log(`\n${same} same, ${bad} different, ${missing.length} missing of ${list.length}` + (missing.length ? `\nmissing: ${missing.slice(0, 30).join(' ')}${missing.length > 30 ? ' …' : ''}` : ''));
process.exit(bad || missing.length ? 1 : 0);

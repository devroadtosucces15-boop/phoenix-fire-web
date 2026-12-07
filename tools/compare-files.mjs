// Compares the non-page files of two site folders byte for byte.  node tools/compare-files.mjs <ours> <reference> [--include-pages]
import fs from 'node:fs'; import path from 'node:path';
const [a, b] = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const withPages = process.argv.includes('--include-pages');
const walk = (d, base = d, acc = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p, base, acc) : acc.push(path.relative(base, p)); } return acc; };
const skip = (f) => !withPages && /\.html$/.test(f) && !/\//.test(f);
const A = new Set(walk(a).filter((f) => !skip(f))), B = new Set(walk(b).filter((f) => !skip(f)));
const only = (x, y) => [...x].filter((f) => !y.has(f)).sort();
const diff = [...A].filter((f) => B.has(f) && !fs.readFileSync(path.join(a, f)).equals(fs.readFileSync(path.join(b, f)))).sort();
console.log(`same: ${[...A].filter((f) => B.has(f)).length - diff.length}  different: ${diff.length}  only ours: ${only(A, B).length}  only reference: ${only(B, A).length}`);
if (diff.length) console.log('DIFFERENT:', diff.slice(0, 60).join(' '));
if (only(A, B).length) console.log('ONLY OURS:', only(A, B).slice(0, 60).join(' '));
if (only(B, A).length) console.log('ONLY REFERENCE:', only(B, A).slice(0, 60).join(' '));

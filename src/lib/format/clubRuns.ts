import { matches } from '../data';
export const bestRun = (): number => { let b = 0, c = 0; for (const m of matches.slice().reverse()) { c = m.res === 'W' ? c + 1 : 0; b = Math.max(b, c); } return b; };
export const runNow = (): [number | string, string] => {
  const r = matches[0]?.res; if (!r) return ['—', ''];
  let n = 0; for (const m of matches) { if (m.res === r) n++; else break; }
  return [n, ({ W: 'wins in a row', D: 'draws in a row', L: 'defeats in a row' } as Record<string, string>)[r]];
};

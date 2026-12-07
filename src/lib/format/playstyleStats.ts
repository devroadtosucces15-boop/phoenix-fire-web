// Real numbers behind the play-style document (ported from next/pages/tactics.mjs): what the humans fielded and how each line performs.
import { matches } from '../data';

type Rec = { humans: number; gk: boolean; shape: string; p: number; w: number; d: number; l: number; gf: number; ga: number };
export const fielded: Rec[] = (() => {
  const by = new Map<string, Rec>();
  for (const m of matches) {
    const c: Record<string, number> = { GK: 0, DEF: 0, MID: 0, FWD: 0 }; m.lines.forEach((l) => c[l.line]++);
    const k = `${m.lines.length}|${c.GK}|${c.DEF}-${c.MID}-${c.FWD}`;
    const r = by.get(k) ?? { humans: m.lines.length, gk: c.GK > 0, shape: `${c.DEF}-${c.MID}-${c.FWD}`, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 };
    r.p++; r[m.res.toLowerCase() as 'w' | 'd' | 'l']++; r.gf += m.gf; r.ga += m.ga; by.set(k, r);
  }
  return [...by.values()].sort((a, b) => b.p - a.p || b.humans - a.humans);
})();

export interface LineStat { line: string; apps: number; goals: number; assists: number; saves: number; rating: number | null; pass: number | null }
export const lineStats: LineStat[] = ['GK', 'DEF', 'MID', 'FWD'].map((line) => {
  const L = matches.flatMap((m) => m.lines.filter((l) => l.line === line));
  const s = (k: 'goals' | 'assists' | 'saves' | 'pm' | 'pa') => L.reduce((a, l) => a + (l[k] as number), 0), rated = L.filter((l) => l.rating > 0);
  return { line, apps: L.length, goals: s('goals'), assists: s('assists'), saves: s('saves'),
    rating: rated.length ? +(rated.reduce((a, l) => a + l.rating, 0) / rated.length).toFixed(2) : null,
    pass: s('pa') ? Math.round(s('pm') / s('pa') * 100) : null };
});

/** record of the games where the humans stood in the given outfield shape */
export const shapeRecord = (shape: string) => fielded.filter((r) => r.shape === shape).reduce((a, r) => ({ p: a.p + r.p, w: a.w + r.w, d: a.d + r.d, l: a.l + r.l }), { p: 0, w: 0, d: 0, l: 0 });

// Best XI by rating within each archive line (3-5-2 slot map; slots are illustrative).
import { matches, players } from '../data';
import formations from './formations.json';

export const mainFormations = (): unknown[] => (formations as { formations: { main?: boolean }[] }).formations.filter((f) => f.main);

function lineOf(n: string): string | undefined {
  const c: Record<string, number> = {};
  matches.forEach((m) => m.lines.filter((l) => l.n === n).forEach((l) => { c[l.line] = (c[l.line] || 0) + 1; }));
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0];
}

export function bestXI(): Record<string, string | undefined> {
  const pool = players.filter((p) => p.gp >= 8).map((p) => ({ ...p, al: lineOf(p.n) })).filter((p) => p.al);
  const pick = (line: string, k: number) => pool.filter((p) => p.al === line).sort((a, b) => b.rating - a.rating).slice(0, k);
  const gk = pick('GK', 1), df = pick('DEF', 3), md = pick('MID', 5), fw = pick('FWD', 2);
  const cam = [...md].sort((a, b) => b.assists - a.assists)[0], rest = md.filter((p) => p !== cam).sort((a, b) => b.goals - a.goals);
  return { GK: gk[0]?.k, LCB: df[0]?.k, CB: df[1]?.k, RCB: df[2]?.k, LM: rest[0]?.k, RM: rest[1]?.k, LDM: rest[2]?.k, RDM: rest[3]?.k, CAM: cam?.k, LS: fw[0]?.k, RS: fw[1]?.k };
}

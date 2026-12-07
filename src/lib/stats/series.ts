// Small number helpers shared by the stats widgets.
import { matches } from '../data';

export const pf = (v: number, d = 1): string => (Math.round(v * 10 ** d) / 10 ** d).toFixed(d);
export const pointsTrend = (n = 24): number[] => { const ms = matches.slice(0, n).reverse(); let s = 0; return ms.map((m) => (s += m.res === 'W' ? 3 : m.res === 'D' ? 1 : 0)); };
export const sparkPath = (v: number[]): { line: string; end: [number, number] } => {
  const mx = Math.max(...v), mn = Math.min(...v), d = Math.max(1, mx - mn);
  const pts = v.map((y, i): [number, number] => [(i / Math.max(1, v.length - 1)) * 100, 22 - ((y - mn) / d) * 20]);
  return { line: 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L'), end: pts[pts.length - 1] };
};
export const arc = (v: number, max: number, r = 30): string => { const c = 2 * Math.PI * r, k = Math.max(0, Math.min(1, v / max)); return `stroke-dasharray:${(c * k).toFixed(1)} ${c.toFixed(1)}`; };
export const maxOf = <T>(arr: T[], f: (x: T) => number): number => Math.max(1e-9, ...arr.map(f));
/** A stat as the towers and podiums print it: one decimal when it has a fraction. */
export const showStat = (v: unknown): string | number => (typeof v === 'number' && v % 1 ? v.toFixed(1) : (v as string | number));
export const heat = (v: number, m: number): string => `background:rgba(200,53,44,${(0.08 + 0.5 * v / m).toFixed(2)})`;

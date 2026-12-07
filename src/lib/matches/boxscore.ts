// Box score columns built only from EA's decoded event counters. Pure functions (port of scripts/lib/boxscore.mjs).
// A player without event data gets null, never a 0.
export type Ev = Record<string, number | undefined>;
export const MIN_SECS_PER90 = 600;
export const per90 = (v: number, secs: number): number | null => (secs >= MIN_SECS_PER90 ? Math.round((v / secs) * 5400 * 10) / 10 : null);

const sum = (ev: Ev, keys: string[]): number => keys.reduce((t, k) => t + (ev[k] || 0), 0);
const WON = ['possessionWonDefensiveThird', 'possessionWonMiddleThird', 'possessionWonAttackingThird'];
const LOST = ['possessionLostDefensiveThird', 'possessionLostMiddleThird', 'possessionLostAttackingThird'];

export type BoxCol = [key: string, head: string, long: string, per90: boolean, read: (e: Ev) => number | null];
export const BOX_COLS: BoxCol[] = [
  ['fwd', 'Fwd', 'Forward passes completed', true, (e) => e.passesCompletedForward || 0],
  ['int', 'Int', 'Interceptions', true, (e) => e.interceptions || 0],
  ['won', 'Won', 'Possession won', true, (e) => sum(e, WON)],
  ['lost', 'Lost', 'Possession lost', true, (e) => sum(e, LOST)],
  ['aer', 'Aer', 'Aerial duels won', true, (e) => (e.aerialDuelsWonAttacking || 0) + (e.aerialDuelsWonDefending || 0)],
  ['pos', 'Pos%', 'In position', false, (e) => { const n = (e.inPosition || 0) + (e.outOfPosition || 0); return n ? Math.round(((e.inPosition || 0) / n) * 100) : null; }],
];
const CARD_EXTRA: Record<string, (e: Ev) => number> = { sot: (e) => e.shotsOnTarget || 0, fouls: (e) => e.foulsConceded || 0 };

export type BoxEv = Record<string, number | null>;
export function boxEv(ev?: Ev | null): BoxEv | null {
  if (!ev) return null;
  return { ...Object.fromEntries(BOX_COLS.map(([k, , , , f]) => [k, f(ev)])), ...Object.fromEntries(Object.entries(CARD_EXTRA).map(([k, f]) => [k, f(ev)])) };
}
export function boxCell(box: BoxEv | null, key: string, secs: number): { total: number | null; p90: number | null } {
  const col = BOX_COLS.find((c) => c[0] === key);
  if (!box || !col || box[key] == null) return { total: null, p90: null };
  return { total: box[key] as number, p90: col[3] ? per90(box[key] as number, secs) : null };
}
export const evCoverage = (lines: { ev?: unknown }[]) => ({ have: lines.filter((l) => l.ev).length, all: lines.length });

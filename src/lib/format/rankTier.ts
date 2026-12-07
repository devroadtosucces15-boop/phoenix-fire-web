// Rank tier from what the player actually did (never the card overall). A fixed standard, not a comparison with team-mates:
// average rating (40) · goals + assists per game (25; keepers use win rate) · win rate (15) · passing (10) · tackling (10).
// Needs 10 games. Score 0-100: Bronze under 40, Silver 40-59, Gold 60-79, Elite 80+.
import type { Player } from '../data';
const sc = (v: unknown, lo: number, hi: number) => Math.max(0, Math.min(1, ((+(v as number) || 0) - lo) / (hi - lo)));
export function statScore(p: Player | null | undefined): { score: number; parts: [string, number][] } | null {
  if (!p || (p.gp ?? 0) < 10) return null;
  const gp = Math.max(1, p.gp), gk = p.line === 'GK';
  const parts: [string, number][] = [
    ['Average rating', 40 * sc(p.rating, 6, 8.5)],
    [gk ? 'Win rate' : 'Goals + assists a game', gk ? 25 * sc(p.win, 0.4, 0.9) : 25 * sc(((p.goals || 0) + (p.assists || 0)) / gp, 0, 1.2)],
    ['Win rate', 15 * sc(p.win, 0.4, 0.9)], ['Passing', 10 * sc(p.pass, 60, 90)], ['Tackling', 10 * sc(p.tackleRate, 40, 80)],
  ];
  return { score: Math.round(parts.reduce((a, [, v]) => a + v, 0)), parts: parts.map(([n, v]) => [n, Math.round(v)] as [string, number]) };
}
/** 0 Bronze, 1 Silver, 2 Gold, 3 Elite, -1 not enough games. */
export const tierOf = (p: Player | null | undefined): number => { const s = statScore(p); return s ? (s.score >= 80 ? 3 : s.score >= 60 ? 2 : s.score >= 40 ? 1 : 0) : -1; };

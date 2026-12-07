import type { Match, MatchLine } from '../data';
export const dayKey = (t: number): string => new Date(t * 1000).toISOString().slice(0, 10);
export const dayLabel = (t: number): string => new Date(t * 1000).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', timeZone: 'UTC' }).toUpperCase().replace(',', '');
export const typeLabel = (t: string): string => (({ leagueMatch: 'League', playoffMatch: 'Playoff', friendlyMatch: 'Friendly' } as Record<string, string>)[t] || 'Match');
export const RESULT_WORD: Record<string, string> = { W: 'VICTORY', D: 'DRAW', L: 'DEFEAT' };
export const shortDate = (t: number): string => new Date(t * 1000).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(',', '');
/** Up to three scorers of one side, most goals first. */
export const scorersOf = (L: MatchLine[]): { n: string; goals: number }[] => L.filter((l) => l.goals).sort((a, b) => b.goals - a.goals).slice(0, 3).map((l) => ({ n: l.n, goals: l.goals }));
export interface ReelDay { k: string; t: number; first: number; w: number; l: number; d: number }
/** Match nights: one chip per calendar day of the reel (oldest first). */
export function reelDays(list: Match[]): ReelDay[] {
  const days: ReelDay[] = [];
  list.forEach((m, i) => { const k = dayKey(m.t); let g = days.find((x) => x.k === k); if (!g) days.push(g = { k, t: m.t, first: i, w: 0, l: 0, d: 0 }); g[m.res.toLowerCase() as 'w' | 'l' | 'd']++; });
  return days;
}

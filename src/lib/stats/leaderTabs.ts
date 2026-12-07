// The six tables on the Leaders page and the small summary list under each podium.
import { players, leaders } from '../data';
import type { Player } from '../data';

export type TabKey = 'goals' | 'assists' | 'rating' | 'mom' | 'cs' | 'tackles';
export interface Tab { key: TabKey; label: string; unit: string; show: (p: Player) => string | number }
export const TABS: Tab[] = [
  { key: 'goals', label: 'Goals', unit: 'goals', show: (p) => p.goals },
  { key: 'assists', label: 'Assists', unit: 'assists', show: (p) => p.assists },
  { key: 'rating', label: 'Rating', unit: 'avg rating', show: (p) => p.rating.toFixed(1) },
  { key: 'mom', label: 'MOTM', unit: 'man of the match', show: (p) => p.mom },
  { key: 'cs', label: 'Clean sheets', unit: 'clean sheets', show: (p) => p.cs },
  { key: 'tackles', label: 'Tackles', unit: 'tackles', show: (p) => p.tackles },
];
export const INSIGHT_KEY: Partial<Record<TabKey, string>> = { goals: 'goals', assists: 'assists', rating: 'rating', mom: 'motm' };

export interface Note { leader: string; lead2?: string | number; isAvg: boolean; top3?: string; total?: number; share?: number; qualified: number }
export function leaderNote(k: TabKey): Note | null {
  const a = leaders[k], lead = a[0], sec = a[1];
  if (!lead) return null;
  const tot = players.reduce((t, p) => t + (+(p[k] as number) || 0), 0), isAvg = k === 'rating';
  const note: Note = { leader: lead.n, isAvg, qualified: a.length };
  if (sec) note.lead2 = isAvg ? (lead[k] - sec[k]).toFixed(1) : lead[k] - sec[k];
  if (isAvg) note.top3 = (a.slice(0, 3).reduce((t, p) => t + p.rating, 0) / Math.max(1, Math.min(3, a.length))).toFixed(1);
  else { note.total = tot; note.share = tot ? Math.round(lead[k] / tot * 100) : 0; }
  return note;
}

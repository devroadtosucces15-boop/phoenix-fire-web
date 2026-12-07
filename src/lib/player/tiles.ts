// Stat tiles of the "Per game" panels (original: tile() in player()).
import type { Player } from '../data';
import { sumOf } from './appearances';
import type { Appearance } from './appearances';
export type Tile = [value: string | number, label: string, emoji: string];
const per = (v: number, p: Player): string => (v / Math.max(1, p.gp)).toFixed(2);
export const seasonTiles = (p: Player): Tile[] => [
  [per(p.goals, p), 'goals', '⚽'], [per(p.assists, p), 'assists', '🅰️'], [per(p.goals + p.assists, p), 'goal involvements', '✨'],
  [p.gp ? Math.round(p.mom / p.gp * 100) + '%' : '–', 'MOTM rate', '🏅'],
];
export function recordTiles(apps: Appearance[]): Tile[] {
  const n = apps.length, pm = sumOf(apps, 'pm'), pa = sumOf(apps, 'pa'), tm = sumOf(apps, 'tm'), ta = sumOf(apps, 'ta');
  return [
    [(sumOf(apps, 'shots') / n).toFixed(1), 'shots a game', '🎯'], [pa ? Math.round(pm / pa * 100) + '%' : '–', 'pass accuracy', '📐'],
    [(sumOf(apps, 'drb') / n).toFixed(1), 'dribbles a game', '🏃'], [ta ? `${tm}/${ta}` : '0', 'tackles won', '🛡️'],
  ];
}

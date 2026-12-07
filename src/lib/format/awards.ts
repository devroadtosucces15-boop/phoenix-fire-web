import { players } from '../data';
import type { Player } from '../data';
/** Players with at least 8 games: the pool for awards and radars. */
export const regulars = (): Player[] => players.filter((p) => p.gp >= 8);
export const bestBy = (f: (p: Player) => number): Player => regulars().slice().sort((a, b) => f(b) - f(a))[0];
export type Award = [title: string, emoji: string, who: Player, fmt: (p: Player) => string];
export const awards = (): Award[] => [
  ['Golden Boot', '⚽', bestBy((x) => x.goals), (x) => x.goals + ' goals'],
  ['Playmaker', '🅰️', bestBy((x) => x.assists), (x) => x.assists + ' assists'],
  ['Top rated', '⭐', bestBy((x) => x.rating), (x) => x.rating.toFixed(1) + ' avg'],
  ['Man of the match', '🏅', bestBy((x) => x.mom), (x) => x.mom + ' MOTM'],
  ['The Wall', '🧤', bestBy((x) => x.cs), (x) => x.cs + ' clean sheets'],
  ['Iron man', '⏱️', bestBy((x) => x.gp), (x) => x.gp + ' games'],
];

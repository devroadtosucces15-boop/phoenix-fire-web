// Per-player helpers for the profile page (original: player() in club.mjs).
import { matches } from '../data';
import type { Match, MatchLine, Player } from '../data';
export type Appearance = MatchLine & { m: Match };
/** Every archived game the player appeared in, newest first. */
export const getAppearances = (p: Player): Appearance[] =>
  matches.flatMap((m) => m.lines.filter((l) => l.n === p.n).map((l) => ({ ...l, m }))).sort((a, b) => b.m.t - a.m.t);
/** Ratings of the latest 10 games, oldest first, zeros dropped. */
export const getForm = (apps: Appearance[]): number[] => apps.slice(0, 10).reverse().map((a) => a.rating).filter(Boolean);
/** File-name key of a player page: slashes and backslashes become underscores. */
export const pageKey = (p: Player): string => String(p.k).replace(/[\\/]/g, '_');
export const sumOf = (apps: Appearance[], k: string): number => apps.reduce((a, b) => a + ((b[k] as number) || 0), 0);
export const ratingClass = (r: number): string => (r >= 8 ? 'hi' : r >= 7 ? 'mid' : r < 6 ? 'bad' : '');

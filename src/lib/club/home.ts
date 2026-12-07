import { cfg, features, players, recent, leaders, shapes, updates } from '../data';
import type { Player } from '../data';
import { themeMeta } from '../theme/themeMeta';

/** The Watch panel mode from the site config ('' when off). */
export const homeWatchMode = (): string => (features.homeWatch && features.homeWatch !== 'off' ? features.homeWatch : '');

/** First player with the highest value of a numeric key (ties: first in squad order). */
export const topBy = (arr: Player[], k: 'goals' | 'assists'): Player => [...arr].sort((a, b) => b[k] - a[k])[0];

/** The three players the home page features. */
export function homeStars() {
  return { scorer: topBy(players, 'goals'), rated: leaders.rating[0], assister: topBy(players, 'assists') };
}

/** Last five results, oldest first. */
export const formFive = () => recent.slice(0, 5).reverse();

/** Home headline: the brand motto split at its last sentence ("Rise. Burn." / "Repeat."), else the original line. */
export function heroHeadline(): { first: string; second: string } {
  const motto = String(cfg.brand?.motto ?? '').trim();
  const m = motto.match(/^(.*?[.!?])\s+([^.!?]+[.!?]?)$/);
  return m ? { first: m[1], second: m[2] } : { first: 'One club.', second: 'One crown.' };
}

/** Number of stars in the home eyebrow for the active theme (0 = none). */
export const heroStars = (): number => themeMeta().hero?.stars ?? 0;

/** Shape summary for "How we play". */
export function shapeSummary() {
  return { top: shapes[0]?.[1] ?? 0, total: shapes.reduce((a, s) => a + s[1], 0), name: shapes[0]?.[0]?.replace(/^1-/, '') ?? '3-5-2' };
}

const GAME_PREFIX = /^EA SPORTS FC™ 27 \| /;
export const updateTitle = (u: Record<string, any>): string => String(u.title ?? '').replace(GAME_PREFIX, '');
export const updateDate = (u: Record<string, any>, o: Intl.DateTimeFormatOptions): string => new Date(u.published).toLocaleDateString('en-GB', o);
export const latestUpdates = (n: number) => updates.slice(0, n);

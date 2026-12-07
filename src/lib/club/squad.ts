import { players } from '../data';
import type { Player } from '../data';

export const LINE_NAMES: [string, string][] = [['GK', 'Goalkeepers'], ['DEF', 'Defenders'], ['MID', 'Midfielders'], ['FWD', 'Forwards']];
/** Rated players, best card first (cover-flow). */
export const byOvr = (): Player[] => players.filter((p) => p.ovr).sort((a, b) => (b.ovr as number) - (a.ovr as number));
/** The whole squad for the card stack: rating, then games. */
export const stackOrder = (): Player[] => [...players].sort((a, b) => (b.ovr || 0) - (a.ovr || 0) || b.gp - a.gp);

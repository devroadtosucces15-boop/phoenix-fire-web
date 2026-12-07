// Typed, named access to the club data. Pages and components import from here, never from ./siteData directly.
import * as raw from './siteData';

export type Line = 'GK' | 'DEF' | 'MID' | 'FWD';
export type Result = 'W' | 'D' | 'L';

export interface MatchLine {
  n: string; line: Line; goals: number; assists: number; rating: number; mom: number; saves: number; shots: number;
  pm: number; pa: number; tm: number; ta: number; drb: number; red: number; secs: number; gc: number; cs: number; arch: string;
  [key: string]: unknown;
}
export interface Match {
  id: string; t: number; type: string; oppId: string; crest: string; opp: string; gf: number; ga: number; res: Result;
  dnf: boolean; full: boolean; lines: MatchLine[]; olines: MatchLine[]; intel: { us: unknown; opp: unknown };
  [key: string]: unknown;
}
export interface Player {
  k: string; n: string; id: string; line: Line; ovr: number | null; gp: number; goals: number; assists: number; rating: number;
  mom: number; win: number; cs: number; pass: number; tackles: number; tackleRate: number; arch: string; archived: number;
  form3: number[]; formAvg: number | null; hot: boolean; cold: boolean;
  [key: string]: unknown;
}
export interface Opponent { id: string; crest: string; n: string; p: number; w: number; d: number; l: number; gf: number; ga: number; last: number; sr: number | null; rank: number | null; div: number | null }
export interface ClubStats { name: string; sr: number; div: number; pts: number; gp: number; w: number; d: number; l: number; gf: number; ga: number; streak: number; unbeaten: number; promotions: number; fetched?: string; season: unknown }

export const cfg = raw.cfg as Record<string, any>;
export const matches = raw.matches as Match[];
export const players = raw.players as Player[];
export const clubStats = raw.clubStats as ClubStats;
export const recent = raw.recent as Match[];
export const opponents = raw.opponents as Opponent[];
export const burners = raw.burners as Record<string, any>[];
export const updates = raw.updates as Record<string, any>[];
export const media = raw.media as { youtube: any[]; twitch: any[] };
export const game = raw.game as Record<string, any>;
export const intel = raw.intel as Record<string, any>;
export const orgInfo = raw.orgInfo as Record<string, any>;
export const features = raw.features as Record<string, string>;
export const shapes = raw.shapes as [string, number][];
export const leaders = raw.leaders as Record<'goals' | 'assists' | 'rating' | 'mom' | 'cs' | 'tackles', Player[]>;
export const records = raw.records as Record<string, any>;
export const ARCH = raw.ARCH as string[];
export const teamTotals = raw.teamTotals as (lines: MatchLine[]) => Record<string, number | null>;
export const usualXI = raw.usualXI as () => Record<string, Player | undefined>;
export const fmtDate = raw.fmtDate as (t: number, o?: Intl.DateTimeFormatOptions) => string;

export const loadMatches = (): Match[] => matches;
export const loadPlayers = (): Player[] => players;
export const loadClub = () => ({ stats: clubStats, org: orgInfo, season: clubStats.season });
export const loadOpponents = (): Opponent[] => opponents;
export const loadUpdates = () => updates;
export const findPlayer = (key: string): Player | undefined => players.find((p) => p.k === key);
export const findMatch = (id: string): Match | undefined => matches.find((m) => String(m.id) === String(id));

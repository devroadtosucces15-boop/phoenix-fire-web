// Build-time data for the Lookbook design proposal page: top players, the browser data blob (window.LB), awards and heat-shading.
import { cfg, players, recent, clubStats as C, leaders, fmtDate } from '../data';
import type { Player } from '../data';
import formationData from './formations.json';

export { C, players, cfg };
export const top: Player[] = players.filter((p) => p.ovr).sort((a, b) => (b.ovr as number) - (a.ovr as number)).slice(0, 12);
export const six = top.slice(0, 6);
export const tab = top.slice(0, 8);
export const NAV: [string, string][] = [['look', 'Look'], ['nav', 'Menus'], ['views', 'Views'], ['pitch', 'Pitches'], ['tables', 'Tables'], ['trophy', 'Trophies'], ['trans', 'Transitions'], ['micro', 'Micro'], ['picks', 'My picks']];
export const PROPOSALS = 47;

const q = players.filter((p) => p.gp >= 8);
const mx = (f: (p: Player) => number) => Math.max(1e-9, ...q.map(f));
const AX: [string, (p: Player) => number][] = [['Goals / game', (p) => p.goals / p.gp], ['Assists / game', (p) => p.assists / p.gp], ['Rating', (p) => p.rating], ['Passing', (p) => p.pass], ['Tackling', (p) => p.tackleRate], ['Win rate', (p) => p.win]];
const radar = { axes: AX.map((a) => a[0]), series: q.sort((a, b) => b.rating - a.rating).slice(0, 3).map((p) => ({ n: p.n, v: AX.map(([, f]) => +(f(p) / mx(f)).toFixed(3)) })) };
const raceKeys: [keyof typeof leaders, (p: Player) => number][] = [['goals', (p) => p.goals], ['assists', (p) => p.assists], ['rating', (p) => +p.rating.toFixed(1)], ['mom' as any, (p) => p.mom]];
const LB: Record<string, any> = {
  form: recent.map((m) => ({ opp: m.opp, gf: m.gf, ga: m.ga, res: m.res, d: fmtDate(m.t) })).reverse(), radar,
  race: Object.fromEntries(raceKeys.map(([k, f]) => [k, ((leaders as any)[k] || []).slice(0, 6).map((p: Player) => ({ n: p.n, v: f(p) }))])),
  club: { gp: C.gp, w: C.w, d: C.d, l: C.l, gf: C.gf, ga: C.ga, sr: C.sr, streak: C.streak },
  players: six.map((p) => ({ n: p.n, ovr: p.ovr, g: p.goals, a: p.assists, r: +p.rating.toFixed(1), gp: p.gp, arch: p.arch, line: p.line, mom: p.mom, win: p.win })),
};
const FM = formationData.formations as { id: string; main?: boolean; rows: string[][] }[];
const clubF = FM.find((f) => f.main) || FM[0];
const byLine = (l: string, k: number) => players.filter((x) => x.line === l && x.gp >= 5).sort((a, b) => b.gp - a.gp).slice(0, k);
const XI = [...byLine('GK', 1), ...byLine('DEF', clubF.rows[0].length), ...byLine('MID', clubF.rows.slice(1, -1).reduce((a, r) => a + r.length, 0)), ...byLine('FWD', clubF.rows.at(-1)!.length)];
LB.formation = clubF; LB.xi = XI.map((p) => ({ k: p.k, n: p.n, line: p.line, arch: p.arch, ovr: p.ovr }));
LB.walls = FM.filter((f) => f.main).concat(FM.filter((f) => !f.main).slice(0, 9)).map((f) => ({ id: f.id, rows: f.rows }));
export { LB };
export const lbJson = (): string => JSON.stringify(LB);

const T = players.filter((x) => x.gp >= 8);
export const best = (f: (p: Player) => number): Player => T.slice().sort((a, b) => f(b) - f(a))[0];
export const AW: [string, string, Player, (x: Player) => string][] = [['Golden Boot', '⚽', best((x) => x.goals), (x) => x.goals + ' goals'], ['Playmaker', '🅰️', best((x) => x.assists), (x) => x.assists + ' assists'], ['Top rated', '⭐', best((x) => x.rating), (x) => x.rating.toFixed(1) + ' avg'], ['Man of the match', '🏅', best((x) => x.mom), (x) => x.mom + ' MOTM'], ['The Wall', '🧤', best((x) => x.cs), (x) => x.cs + ' clean sheets'], ['Iron man', '⏱️', best((x) => x.gp), (x) => x.gp + ' games']];
export const mxv = (f: (p: Player) => number): number => Math.max(1e-9, ...tab.map(f));
export const heat = (v: number, m: number): string => `background:rgba(200,53,44,${(0.08 + 0.5 * v / m).toFixed(2)})`;
export const clip = (s: string, n: number): string => (s.length > n ? s.slice(0, n - 1) + '…' : s);

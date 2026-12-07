// Build-time view logic for the matches page family (fixtures, results, match-<id>, opponents, opp-<id>).
import { clubStats, intel, matches, players, fmtDate } from '../data';
import type { Match, MatchLine, Opponent, Player } from '../data';
import { BOX_COLS, boxCell, boxEv, evCoverage } from './boxscore';
import type { Ev } from './boxscore';

export type L = MatchLine & { sa?: number; ev?: Ev; [k: string]: any };
export const TYPE: Record<string, string> = { leagueMatch: 'League', playoffMatch: 'Playoff', friendlyMatch: 'Friendly' };
export const pmap = new Map<string, Player>(players.map((p) => [p.n, p]));
export const ini = (s: string): string => s.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
export const rcls = (r: number): string => (r >= 8 ? 'hi' : r >= 7 ? 'mid' : r >= 6 ? 'lo' : 'bad');
export const pct = (a: number, b: number): number | null => (b ? Math.round(a / b * 100) : null);

// ---------- fixtures ----------
export interface FixtureDay { d: number; ms?: Match[]; cls?: string; title?: string }
export interface FixtureMonth { title: string; offset: number; days: FixtureDay[] }
export function buildFixtureMonths(): FixtureMonth[] {
  const days = new Map<string, Match[]>();
  matches.forEach((m) => { const k = new Date(m.t * 1000).toISOString().slice(0, 10); (days.get(k) ?? days.set(k, []).get(k)!).push(m); });
  const keys = [...days.keys()].sort(); const months = [...new Set(keys.map((k) => k.slice(0, 7)))];
  return months.map((mo) => {
    const [y, mm] = mo.split('-').map(Number); const first = new Date(Date.UTC(y, mm - 1, 1)), n = new Date(Date.UTC(y, mm, 0)).getUTCDate(), off = (first.getUTCDay() + 6) % 7;
    const ds: FixtureDay[] = [];
    for (let dd = 1; dd <= n; dd++) {
      const ms = days.get(`${mo}-${String(dd).padStart(2, '0')}`);
      if (!ms) { ds.push({ d: dd }); continue; }
      const w = ms.filter((x) => x.res === 'W').length, l = ms.filter((x) => x.res === 'L').length;
      ds.push({ d: dd, ms, cls: l ? 'l' : w ? 'w' : 'd', title: ms.map((x) => `${x.opp} ${x.gf}-${x.ga}`).join(' · ') });
    }
    return { title: first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }), offset: off, days: ds };
  });
}

// ---------- results ----------
export interface EvSide { goals: { n: string; k: number }[]; assists: { n: string; k: number }[] }
export function buildEvSide(L: L[] = []): EvSide {
  return {
    goals: L.filter((l) => l.goals).sort((a, b) => b.goals - a.goals).slice(0, 4).map((l) => ({ n: l.n, k: l.goals })),
    assists: L.filter((l) => l.assists).sort((x, y) => y.assists - x.assists).slice(0, 3).map((l) => ({ n: l.n, k: l.assists })),
  };
}
export interface Session { res: string; date: string; count: number; w: number; d: number; l: number; gf: number; ga: number; best: { n: string; r: string } | null; avg: string; games: Match[] }
export function buildSessions(): Session[] {
  const SES: { at: Match[] }[] = [];
  for (const m of matches.slice().sort((a, b) => a.t - b.t)) { const cur = SES[SES.length - 1]; if (cur && m.t - cur.at[cur.at.length - 1].t < 4 * 3600) cur.at.push(m); else SES.push({ at: [m] }); }
  return SES.slice().reverse().map((x) => {
    const ms = x.at, w = ms.filter((m) => m.res === 'W').length, d = ms.filter((m) => m.res === 'D').length, l = ms.filter((m) => m.res === 'L').length;
    const gf = ms.reduce((a, m) => a + m.gf, 0), ga = ms.reduce((a, m) => a + m.ga, 0);
    const tot = new Map<string, { n: string; r: number; c: number; g: number }>();
    for (const m of ms) for (const ln of m.lines) { if (!ln.rating) continue; const t = tot.get(ln.n) || { n: ln.n, r: 0, c: 0, g: 0 }; t.r += ln.rating; t.c++; t.g += ln.goals || 0; tot.set(ln.n, t); }
    const best = [...tot.values()].filter((t) => t.c >= Math.min(2, ms.length)).sort((a, b) => b.r / b.c - a.r / a.c)[0];
    const avg = [...tot.values()].reduce((a, t) => a + t.r, 0) / Math.max(1, [...tot.values()].reduce((a, t) => a + t.c, 0));
    return { res: w > l ? 'W' : l > w ? 'L' : 'D', date: fmtDate(ms[0].t), count: ms.length, w, d, l, gf, ga, best: best ? { n: best.n, r: (best.r / best.c).toFixed(1) } : null, avg: avg ? avg.toFixed(1) : '–', games: ms.slice().reverse() };
  });
}

// ---------- match page: field ----------
const ROWY: Record<string, number> = { GK: 92.5, DEF: 80, MID: 68, FWD: 57.5 }, SOLOY: Record<string, number> = { GK: 89, DEF: 68, MID: 45, FWD: 21 };
export interface Marker { l: L; line: string; side: string; cls: string; style: string; y: number; ys: number; data: string; label: string; p: Player | null; pips: { g: number; a: number; red: number } }
export function buildMarkers(Ls: L[], side: 'us' | 'them'): Marker[] {
  const by: Record<string, L[]> = { GK: [], DEF: [], MID: [], FWD: [] }; Ls.forEach((l) => by[l.line].push(l));
  return Object.entries(by).flatMap(([line, arr]) => arr.sort((a, b) => b.rating - a.rating).map((l, i) => {
    const x = ((i + 1) / (arr.length + 1)) * 100, y = side === 'us' ? ROWY[line] : 100 - ROWY[line], ys = side === 'us' ? SOLOY[line] : 100 - SOLOY[line], p = side === 'us' ? pmap.get(l.n) ?? null : null;
    const st = { n: l.n, line, arch: l.arch, r: l.rating, g: l.goals, a: l.assists, sa: l.sa, sh: l.shots, pm: l.pm, pa: l.pa, drb: l.drb, tm: l.tm, ta: l.ta, sv: l.saves, red: l.red, mom: l.mom, min: Math.round(l.secs / 60), k: p ? p.k : '' };
    return { l, line, side, cls: `fm ${side} ${rcls(l.rating)}${l.mom ? ' mom' : ''}`, style: `left:${x.toFixed(1)}%;--yb:${y}%;--ys:${ys}%`, y, ys, data: JSON.stringify(st), label: `${l.n}, ${line}, rated ${l.rating.toFixed(1)}`, p, pips: { g: l.goals, a: l.assists, red: l.red } };
  }));
}

// ---------- match page: comparisons ----------
export interface CmpRow { win: string; xv: string; label: string; yv: string; xf: string; yf: string }
const CMP: [string, string, string?][] = [['goals', '⚽ Goals'], ['shots', '🎯 Shots'], ['pm', '🔁 Passes'], ['pass', '📐 Pass accuracy', '%'], ['drb', '🏃 Dribbles'], ['sa', '🪄 Pre-assists'], ['tm', '🛡️ Tackles won'], ['tackle', '🧲 Tackle success', '%'], ['saves', '🧤 Saves'], ['rating', '⭐ Avg rating'], ['red', '🟥 Red cards'], ['humans', '🎮 Real players']];
export function buildCompareRows(a: Record<string, any>, b: Record<string, any>): CmpRow[] {
  return CMP.map(([k, l, suf = '']) => {
    const x = a[k] ?? 0, y = b[k] ?? 0, t = (+x) + (+y) || 1, win = k === 'red' ? (x < y ? 'l' : x > y ? 'r' : '') : (x > y ? 'l' : x < y ? 'r' : '');
    return { win, xv: `${x}${suf}`, label: l, yv: `${y}${suf}`, xf: (+x / t).toFixed(3), yf: (+y / t).toFixed(3) };
  });
}
type EvRow = [string, (t: Record<string, any>, r: Record<string, any>) => any, boolean?, string?];
const EVROWS: EvRow[] = [
  ['↗️ Forward passes completed', (t) => t.passesCompletedForward || 0],
  ['🚀 Long passes and crosses completed', (t) => (t.passesCompletedLong || 0) + (t.passesCompletedCross || 0)],
  ['🧲 Possession won', (_t, r) => r.possessionWon],
  ['💨 Possession lost', (_t, r) => r.possessionLost, true],
  ['🎯 Shots inside the box', (t) => (t.shotsOnTargetInsideBox || 0) + (t.shotsOffTargetInsideBox || 0)],
  ['✂️ Interceptions', (t) => t.interceptions || 0],
  ['🛫 Aerial duels won', (t) => (t.aerialDuelsWonAttacking || 0) + (t.aerialDuelsWonDefending || 0)],
  ['🧲 Won in their third', (t) => t.possessionWonAttackingThird || 0],
  ['⚖️ Possession net (won − lost)', (_t, r) => r.possessionNet, false, ''],
  ['🚩 Fouls conceded', (t) => t.foulsConceded || 0, true],
  ['⛳ Corners taken', (t) => t.cornersTaken || 0],
  ['🟨 Yellow cards', (t) => t.yellowCards || 0, true],
  ['📍 In position', (_t, r) => r.positioning ?? 0, false, '%'],
];
export interface EvData { none: boolean; since: string; rows: CmpRow[]; apps: number; total: number; oppApps: number | null; oppTotal: number }
export function buildEventData(m: Match): EvData {
  const a = (m.intel as any)?.us, b = (m.intel as any)?.opp;
  if (!a) { const since = intel.coverage.since; return { none: true, since: since ? fmtDate(since, { day: 'numeric', month: 'short', year: 'numeric' }) : '', rows: [], apps: 0, total: 0, oppApps: null, oppTotal: 0 }; }
  const rows = EVROWS.map(([label, f, lower = false, suf = '']) => {
    const x = f(a.totals, a.rates), y = b ? f(b.totals, b.rates) : null, t = (+x) + (+(y ?? 0)) || 1;
    const win = y == null ? '' : lower ? (x < y ? 'l' : x > y ? 'r' : '') : (x > y ? 'l' : x < y ? 'r' : '');
    return { win, xv: `${x}${suf}`, label, yv: y == null ? '–' : `${y}${suf}`, xf: (+x / t).toFixed(3), yf: (+(y ?? 0) / t).toFixed(3) };
  });
  return { none: false, since: '', rows, apps: a.apps, total: m.lines.length, oppApps: b ? b.apps : null, oppTotal: (m.olines || []).length };
}
export const motmStats = (l: L): [string | number, string][] => [[l.goals, 'Goals'], [l.assists, 'Assists'], [l.shots, 'Shots'], [l.pa ? `${pct(l.pm, l.pa)}%` : '–', 'Passing'], [l.drb, 'Dribbles'], [l.ta ? `${l.tm}/${l.ta}` : '0', 'Tackles']];

// ---------- match page: box score ----------
export const BOX_HEAD = ['Player', 'Pos', 'Rating', 'G', 'A', 'Pre-A', 'Shots', 'Passes', 'Drb', 'Tackles', 'Saves', ''];
export interface BoxCell { total: number | null; p90: number | null }
export interface BoxRow { l: L; p: Player | null; cells: BoxCell[] }
export interface BoxTable { hasEv: boolean; cov: { have: number; all: number }; evHead: { h: string; long: string }[]; rows: BoxRow[]; evTot: { pos: boolean; v: string | number; t: number }[] }
export function buildBoxTable(Ls: L[], us: boolean): BoxTable {
  const hasEv = Ls.some((l) => l.ev);
  const rows = [...Ls].sort((a, b) => b.rating - a.rating).map((l) => { const box = boxEv(l.ev); return { l, p: us ? pmap.get(l.n) ?? null : null, cells: hasEv ? BOX_COLS.map(([k]) => boxCell(box, k, l.secs)) : [] }; });
  const evTot = hasEv ? BOX_COLS.map(([k]) => {
    if (k === 'pos') { const t = Ls.filter((l) => l.ev).reduce((a, l) => (a[0] += l.ev!.inPosition || 0, a[1] += (l.ev!.inPosition || 0) + (l.ev!.outOfPosition || 0), a), [0, 0]); return { pos: true, v: t[1] ? Math.round((t[0] / t[1]) * 100) : '–', t: 0 }; }
    const t = Ls.reduce((a, l) => a + (boxEv(l.ev)?.[k] ?? 0), 0); return { pos: false, v: t, t };
  }) : [];
  return { hasEv, cov: evCoverage(Ls), evHead: hasEv ? BOX_COLS.map(([, h, long]) => ({ h, long })) : [], rows, evTot };
}
export const scorersOfSide = (Ls: L[]): L[] => Ls.filter((l) => l.goals);
export const poster = (m: Match, date: string, tags: string[]) => {
  const motm = m.lines.find((l) => l.mom);
  return { opp: m.opp, crest: m.crest, gf: m.gf, ga: m.ga, res: m.res, date, type: TYPE[m.type] ?? 'Match', us: m.lines.filter((l) => l.goals).map((l) => [l.n, l.goals]), them: (m.olines || []).filter((l) => l.goals).map((l) => [l.n, l.goals]), motm: motm ? [motm.n, motm.rating] : null, tags };
};

// ---------- opponent scouting report ----------
export interface OppPlayer { n: string; g: number; goals: number; assists: number; mom: number; avg: number | null; line: string }
export interface OppReport { ms: Match[]; them: OppPlayer[]; facts: [string, string, string][]; best: Match | null; worst: Match | null; sub: string }
const pl = (n: number, w: string): string => `${n} ${w}${n === 1 ? '' : 's'}`;
export const plural = pl;
export function buildOppReport(o: Opponent): OppReport {
  const ms = matches.filter((m) => m.oppId === o.id);
  const agg = new Map<string, any>();
  for (const m of ms) for (const l of (m.olines || []) as L[]) { const a = agg.get(l.n) ?? { n: l.n, g: 0, goals: 0, assists: 0, mom: 0, r: 0, rn: 0, lines: {} }; a.g++; a.goals += l.goals; a.assists += l.assists; a.mom += l.mom; if (l.rating > 0) { a.r += l.rating; a.rn++; } a.lines[l.line] = (a.lines[l.line] || 0) + 1; agg.set(l.n, a); }
  const them: OppPlayer[] = [...agg.values()].map((a) => ({ ...a, avg: a.rn ? a.r / a.rn : null, line: (Object.entries(a.lines) as [string, number][]).sort((x, y) => y[1] - x[1])[0][0] })).sort((a, b) => (b.goals + b.assists) - (a.goals + a.assists) || b.g - a.g || (b.avg ?? 0) - (a.avg ?? 0));
  const shapeOf = (Ls: L[]) => { const c: Record<string, number> = { DEF: 0, MID: 0, FWD: 0 }; Ls.forEach((l) => c[l.line] != null && c[l.line]++); return `${c.DEF}-${c.MID}-${c.FWD}`; };
  const shp = new Map<string, number>(); ms.forEach((m) => { if ((m.olines || []).length === 11) { const k = shapeOf(m.olines as L[]); shp.set(k, (shp.get(k) || 0) + 1); } });
  const shape = [...shp].sort((a, b) => b[1] - a[1])[0];
  const avg = (Ls: L[]) => { const r = Ls.filter((l) => l.rating > 0); return r.length ? r.reduce((a, l) => a + l.rating, 0) / r.length : null; };
  const ourR = avg(ms.flatMap((m) => m.lines as L[])), theirR = avg(ms.flatMap((m) => (m.olines || []) as L[]));
  const best = ms.reduce<Match | null>((a, m) => (!a || m.gf - m.ga > a.gf - a.ga ? m : a), null), worst = ms.reduce<Match | null>((a, m) => (!a || m.gf - m.ga < a.gf - a.ga ? m : a), null);
  const cs = ms.filter((m) => m.ga === 0).length;
  const t = new Map<string, { n: string; g: number; goals: number; assists: number }>();
  ms.forEach((m) => m.lines.forEach((l) => { const a = t.get(l.n) ?? { n: l.n, g: 0, goals: 0, assists: 0 }; a.g++; a.goals += l.goals; a.assists += l.assists; t.set(l.n, a); }));
  const ourStars = [...t.values()].sort((a, b) => (b.goals + b.assists) - (a.goals + a.assists))[0];
  const facts = ([
    shape && ['🧩', `Usual shape: ${shape[0]}`, `${shape[1]} of ${ms.length} meeting${ms.length === 1 ? '' : 's'} when EA listed all eleven players.`],
    them[0] && them[0].goals + them[0].assists > 0 && ['🎯', `Biggest threat: ${them[0].n}`, `${pl(them[0].goals, 'goal')} and ${pl(them[0].assists, 'assist')} against us in ${pl(them[0].g, 'game')}.`],
    ['🥅', `${o.gf} scored, ${o.ga} conceded`, `${(o.gf / o.p).toFixed(1)} a game for us, ${(o.ga / o.p).toFixed(1)} against.${cs ? ` Clean sheet in ${cs} of ${o.p}.` : ''}`],
    ourR && theirR && ['📈', `Rating: us ${ourR.toFixed(1)} · them ${theirR.toFixed(1)}`, ourR >= theirR ? 'Our players have rated higher in these games.' : 'Their players have rated higher in these games.'],
    ourStars && ourStars.goals + ourStars.assists > 0 && ['⭐', `Best against them: ${ourStars.n}`, `${pl(ourStars.goals, 'goal')} and ${pl(ourStars.assists, 'assist')} in ${pl(ourStars.g, 'game')}.`],
  ].filter(Boolean)) as [string, string, string][];
  const sub = [o.div ? 'Division ' + o.div : '', o.sr ? 'SR ' + o.sr : '', o.rank ? 'Rank #' + o.rank : ''].filter(Boolean).join(' · ') || 'No league standing in our data';
  return { ms, them, facts, best, worst, sub };
}
export const clubName = (): string => clubStats.name;
export { slug } from '../format/html';

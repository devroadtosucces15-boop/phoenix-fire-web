// Build-time data for the timeline, calendar heat map and ledger widgets (ports of next/lib/widgets.mjs).
import { matches, records, fmtDate } from '../data';
import type { Match } from '../data';

export const mdet = (m: Match): string => {
  const L = m.lines || [], mo = L.filter((l) => l.mom).map((l) => l.n), sc = L.filter((l) => l.goals).map((l) => `${l.n} ${l.goals > 1 ? '×' + l.goals : ''}`.trim());
  const top = L.filter((l) => l.rating).sort((a, b) => b.rating - a.rating)[0];
  return [mo.length ? 'MOTM ' + mo.join(', ') : top ? `Top rated ${top.n} ${top.rating}` : '', sc.length ? 'Scorers ' + sc.join(', ') : (m.gf ? '' : 'No goals for us')].filter(Boolean).join(' · ');
};
export const trunc = (s: string, n: number): string => (s.length > n ? s.slice(0, n - 1) + '…' : s);

export interface TimelineData {
  dots: { m: Match; i: number; title: string; det: string; date: string }[];
  openHref: string; openText: string; det: string;
  bars: { m: Match; f: number; a: number }[];
  w: number; d: number; l: number; goals: number; big: { gf: number; ga: number; opp: string } | null;
}
export function buildTimeline(ms: Match[]): TimelineData {
  const rev = ms.slice().reverse(), b = (records as any).biggestWin;
  const mx = Math.max(1, ...ms.map((m) => Math.max(m.gf, m.ga)));
  return {
    dots: rev.map((m, i) => ({ m, i, title: `${fmtDate(m.t)} · ${m.gf}–${m.ga} vs ${m.opp}`, det: mdet(m), date: fmtDate(m.t) })),
    openHref: ms[0] ? `match-${ms[0].id}.html` : 'results.html',
    openText: ms[0] ? `${fmtDate(ms[0].t)} · ${ms[0].gf}–${ms[0].ga} vs ${ms[0].opp} · open` : 'Tap a game',
    det: ms[0] ? mdet(ms[0]) : '',
    bars: rev.map((m) => ({ m, f: Math.max(3, m.gf / mx * 54), a: Math.max(3, m.ga / mx * 54) })),
    w: ms.filter((m) => m.res === 'W').length, d: ms.filter((m) => m.res === 'D').length, l: ms.filter((m) => m.res === 'L').length,
    goals: ms.reduce((a, m) => a + m.gf, 0),
    big: b ? { gf: b.gf, ga: b.ga, opp: b.opp.length > 12 ? b.opp.slice(0, 11) + '…' : b.opp } : null,
  };
}

export interface CalCell { cls: string; title: string; href?: string; day?: number }
export interface CalendarData { months: string[]; cols: CalCell[][]; note: string }
export function buildCalendar(): CalendarData {
  const DAY = 86400, day = (t: number) => Math.floor(t / DAY), by = new Map<number, Match[]>();
  const span = Math.ceil((day(matches[0]?.t ?? 0) - day(matches[matches.length - 1]?.t ?? 0)) / 7) + 1, weeks = Math.max(4, Math.min(14, span));
  for (const m of matches) { const k = day(m.t), a = by.get(k) ?? []; a.push(m); by.set(k, a); }
  const last = day(matches[0]?.t ?? 0), dow = (k: number) => (new Date(k * DAY * 1000).getUTCDay() + 6) % 7;
  const end = last + (6 - dow(last)), start = end - weeks * 7 + 1, cols: number[][] = [];
  for (let k = start; k <= end; k += 7) cols.push(Array.from({ length: 7 }, (_, i) => k + i));
  const cell = (k: number): CalCell => {
    const g = by.get(k) || [], wn = g.filter((m) => m.res === 'W').length, ls = g.filter((m) => m.res === 'L').length;
    const tone = !g.length ? '' : wn > ls ? 'w' : ls > wn ? 'l' : 'd', lv = Math.min(4, g.length);
    const lab = new Date(k * DAY * 1000).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
    return { cls: `${tone} lv${lv}`, title: `${lab}${g.length ? ' · ' + g.map((m) => `${m.res} ${m.gf}–${m.ga} ${m.opp}`).join(', ') : ' · no games'}`, ...(g.length ? { href: `match-${g[0].id}.html`, day: k } : {}) };
  };
  const months = cols.map((c, i) => { const d = new Date(c[0] * DAY * 1000), prev = i ? new Date(cols[i - 1][0] * DAY * 1000) : null; return !prev || prev.getUTCMonth() !== d.getUTCMonth() ? d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) : ''; });
  const total = matches.filter((m) => day(m.t) >= start).length, busiest = [...by.entries()].filter(([k]) => k >= start).sort((a, b) => b[1].length - a[1].length)[0];
  const note = `${total} games in the last ${weeks} weeks${busiest ? ` · busiest day ${busiest[1].length} games (${new Date(busiest[0] * DAY * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })})` : ''}`;
  return { months, cols: cols.map((c) => c.map(cell)), note };
}

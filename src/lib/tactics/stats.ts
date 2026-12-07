// Build-time numbers for the tactics pages, all derived from the match archive (ported from next/pages/tactics.mjs).
import { matches, usualXI, shapes } from '../data';
import formationData from './formations.json';
import roleData from './roles.json';

export interface Rec { p: number; w: number; d: number; l: number; gf: number; ga: number }
export interface Fielded extends Rec { humans: number; gk: boolean; shape: string }
export interface LineStat {
  line: string; apps: number; games: number; goals: number; assists: number; saves: number; tm: number;
  rating: number | null; pass: number | null; tackle: number | null; who: [string, number][];
}
export interface ArchUse { apps: number; who: Set<string>; rs: number; rn: number; rating: string }

export const formations = formationData as { formations: unknown[]; note: unknown };
export const roles = roleData as unknown;

const xi = usualXI();
export const xiKeys = Object.fromEntries(Object.entries(xi).map(([s, p]) => [s, p?.k]));
export const fullGames = shapes.reduce((a, s) => a + s[1], 0);

export const fielded: Fielded[] = (() => {
  const by = new Map<string, Fielded>();
  for (const m of matches) {
    const c: Record<string, number> = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
    m.lines.forEach((l) => c[l.line]++);
    const k = `${m.lines.length}|${c.GK}|${c.DEF}-${c.MID}-${c.FWD}`;
    const r = by.get(k) ?? { humans: m.lines.length, gk: c.GK > 0, shape: `${c.DEF}-${c.MID}-${c.FWD}`, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 };
    r.p++;
    (r as unknown as Record<string, number>)[m.res.toLowerCase()]++;
    r.gf += m.gf; r.ga += m.ga; by.set(k, r);
  }
  return [...by.values()].sort((a, b) => b.p - a.p || b.humans - a.humans);
})();

export const sumRec = (rows: Rec[]): Rec => rows.reduce((a, r) => ({ p: a.p + r.p, w: a.w + r.w, d: a.d + r.d, l: a.l + r.l, gf: a.gf + r.gf, ga: a.ga + r.ga }), { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 });
export const fieldedSplit = {
  full: sumRec(fielded.filter((r) => r.humans === 11)),
  short: sumRec(fielded.filter((r) => r.humans < 11)),
  humanGK: sumRec(fielded.filter((r) => r.gk)),
  aiGK: sumRec(fielded.filter((r) => !r.gk)),
};
export const winPct = (r: { p: number; w: number }) => (r.p ? Math.round(r.w / r.p * 100) : 0);

export const lineStats: LineStat[] = ['GK', 'DEF', 'MID', 'FWD'].map((line) => {
  const L = matches.flatMap((m) => m.lines.filter((l) => l.line === line).map((l) => ({ ...l, res: m.res })));
  const s = (k: string) => L.reduce((a, l) => a + ((l as any)[k] as number), 0);
  const rated = L.filter((l) => l.rating > 0);
  const who: Record<string, number> = {};
  L.forEach((l) => (who[l.n] = (who[l.n] || 0) + 1));
  return {
    line, apps: L.length, games: matches.filter((m) => m.lines.some((l) => l.line === line)).length,
    goals: s('goals'), assists: s('assists'), saves: s('saves'), tm: s('tm'),
    rating: rated.length ? +(rated.reduce((a, l) => a + l.rating, 0) / rated.length).toFixed(2) : null,
    pass: s('pa') ? Math.round(s('pm') / s('pa') * 100) : null,
    tackle: s('ta') ? Math.round(s('tm') / s('ta') * 100) : null,
    who: Object.entries(who).sort((a, b) => b[1] - a[1]).slice(0, 4),
  };
});

export const archUse: Map<string, ArchUse> = (() => {
  const m = new Map<string, ArchUse>();
  for (const x of matches) for (const l of x.lines) {
    if (!l.arch) continue;
    const r = m.get(l.arch) ?? { apps: 0, who: new Set<string>(), rs: 0, rn: 0, rating: '' };
    r.apps++; r.who.add(l.n);
    if (l.rating > 0) { r.rs += l.rating; r.rn++; }
    m.set(l.arch, r);
  }
  for (const r of m.values()) r.rating = r.rn ? (r.rs / r.rn).toFixed(1) : '–';
  return m;
})();
export const archMax = Math.max(1, ...[...archUse.values()].map((r) => r.apps));

export const LN: Record<string, [string, string]> = { GK: ['🧤', 'Goalkeepers'], DEF: ['🛡️', 'Defenders'], MID: ['⚙️', 'Midfielders'], FWD: ['🎯', 'Forwards'] };

export const PITCH_FINISHES: [string, string][] = [['grass', 'Striped grass'], ['night', 'Floodlit night'], ['blue', 'Blueprint'], ['chalk', 'Chalkboard']];

export const RUSH_ROLES: [string, string, string][] = [
  ['🎯', 'Striker', 'Highest player. Finishes chances and presses their last defender so they cannot build calmly.'],
  ['🔁', 'Offensive box-to-box', 'Joins every attack and is the first to press when the ball is lost.'],
  ['🧱', 'Defensive box-to-box', 'Screens the defender, wins second balls and recycles possession.'],
  ['🛡️', 'Stay-back defender', 'Never crosses halfway. Last line in front of the AI keeper; covers when the box-to-box players go forward.'],
];
export const SET_PIECES: Record<string, [string, string, string][]> = {
  rush: [['🚀', 'Attacking restarts', 'our routine and who goes where'], ['🧱', 'Defending restarts', 'who marks whom'], ['🥅', 'Penalties', 'who takes them'], ['⏱️', 'Kick-offs', 'first pass and runs']],
  league: [['🚩', 'Attacking corners', 'routine and who attacks the near post'], ['🧱', 'Defending corners', 'zonal or man-marking'], ['🎯', 'Free kicks and penalties', 'who takes them'], ['↩️', 'Throw-ins and kick-offs', 'the first pass and runs']],
};

export const PS_ROLES: [string, string, string, string][] = [
  ['ST ×2', 'Finisher', 'Be ready for the ball in behind. Quick tiki-taka in the box, pinged pass when it fits. Goal contributions.', 'Low Driven · First Touch · Quick Step · Pinged Pass · Tiki Taka · Press Proven'],
  ['CAM', 'Maestro · Creator · Magician', 'Edge-of-box option for the strikers and a central option for the CDMs. Link midfield and attack. Recycle to the CDMs if forward is off.', 'Tiki Taka · Pinged Pass · Incisive · Long Pass · Technical · Quick Step · Relentless'],
  ['LM / RM', 'Finisher (physical)', "Think defensive box-to-box. Back five out of possession, front four in possession. Stay wide in build-up. Win aerials, have pace and stamina. Look inside to the CDMs and CAM before forcing it wide. 6' max.", 'Relentless · Aerial Fortress · Rapid · Quick Step · Pinged Pass · Incisive · Low Driven'],
  ['CDM ×2', 'Maestro · Recycler', 'Control tempo and cut passing lanes. Cover for the LCB/RCB if pulled wide. Look for strikers in behind with the long ball.', 'Tiki Taka · Pinged Pass · Long Pass · Intercept · Anticipate · Press Proven · Incisive'],
  ['CB ×3', 'Boss · Progressor', 'Defend centrally, do not chase wingers who are no threat. Tiki-taka between CBs, progress to the CDMs. Under pressure cross to the wingers (LCB→RM, RCB→LM).', 'Aerial Fortress · Bruiser · Block · Intercept · Pinged Pass · Long Pass'],
  ['GK', 'Shot Stopper · Sweeper Keeper', 'Play it quickly to an open CB first, wide to the wingers second, very useful when they have proper builds.', '—'],
];
export const PS_LINE: Record<string, string> = { 'ST ×2': 'FWD', CAM: 'MID', 'LM / RM': 'MID', 'CDM ×2': 'MID', 'CB ×3': 'DEF', GK: 'GK' };

export function lineForRole(pos: string): LineStat | null {
  const x = lineStats.find((s) => s.line === PS_LINE[pos]);
  return x?.apps ? x : null;
}
export const rec352 = (): Rec => sumRec(fielded.filter((r) => r.shape === '3-5-2'));

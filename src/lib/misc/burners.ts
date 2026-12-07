// Burner clubs page data: reads data/burners/*.json (kept apart from the club archive) and turns stored matches into records and squads.
import fs from 'node:fs';
import path from 'node:path';
import { clubStats, players as homePlayers } from '../data';

export const TYPE_LABEL: Record<string, string> = { leagueMatch: 'League', playoffMatch: 'Playoff', friendlyMatch: 'Friendly' };

export interface BurnerPlayer { id: string; n: string; gp: number; g: number; a: number; motm: number; rating: number }
export interface BurnerMatch { id: string; ts: number; type: string; res: 'W' | 'D' | 'L'; gf: number; ga: number; opp?: { id?: string; name?: string | null; crest?: string | null }; players: { id: string; n: string; r: number; g: number; a: number; mom: number }[] }
export interface BurnerStats { gp: number; w: number; d: number; l: number; gf: number; ga: number; gd: number; winPct: number; form: string[]; players: BurnerPlayer[]; lastTs: number | null }
export interface BurnerClub { id: string; name: string; crest?: string | null; trackedAt: string; matches?: BurnerMatch[]; stats: BurnerStats }

const root = process.cwd();
const J = (p: string): any => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };

export function burnerStats(matches: BurnerMatch[] = []): BurnerStats {
  const ms = [...matches].sort((a, b) => b.ts - a.ts);
  const t = { gp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 };
  const squad = new Map<string, { id: string; n: string; gp: number; g: number; a: number; motm: number; rSum: number; rN: number }>();
  for (const m of ms) {
    t.gp++; t[m.res.toLowerCase() as 'w' | 'd' | 'l']++; t.gf += m.gf; t.ga += m.ga;
    for (const p of m.players) {
      const e = squad.get(p.id) ?? { id: p.id, n: p.n, gp: 0, g: 0, a: 0, motm: 0, rSum: 0, rN: 0 };
      e.gp++; e.g += p.g; e.a += p.a; e.motm += p.mom; if (p.r) { e.rSum += p.r; e.rN++; }
      squad.set(p.id, e);
    }
  }
  const players = [...squad.values()].map((e) => ({ id: e.id, n: e.n, gp: e.gp, g: e.g, a: e.a, motm: e.motm, rating: e.rN ? e.rSum / e.rN : 0 })).sort((a, b) => b.gp - a.gp || b.rating - a.rating);
  return { ...t, winPct: t.gp ? Math.round((t.w / t.gp) * 100) : 0, gd: t.gf - t.ga, form: ms.slice(0, 10).map((m) => m.res), players, lastTs: ms[0]?.ts ?? null };
}

export const burnerClubs = (): BurnerClub[] => ((J(path.join(root, 'data/burners/index.json')) ?? { ids: [] }).ids ?? [])
  .map((id: string) => J(path.join(root, `data/burners/${id}.json`))).filter(Boolean)
  .map((b: any) => ({ ...b, stats: burnerStats(b.matches ?? []) }))
  .sort((a: BurnerClub, b: BurnerClub) => (b.stats.lastTs ?? 0) - (a.stats.lastTs ?? 0));

export function combineBurners(list: BurnerClub[]) {
  const t: Record<'gp' | 'w' | 'd' | 'l' | 'gf' | 'ga', number> = { gp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 };
  const who = new Map<string, { n: string; gp: number; g: number; a: number }>();
  for (const b of list) {
    for (const k of Object.keys(t) as (keyof typeof t)[]) t[k] += (b.stats as any)[k] || 0;
    for (const p of b.stats.players) { const e = who.get(p.n.toLowerCase()) ?? { n: p.n, gp: 0, g: 0, a: 0 }; e.gp += p.gp; e.g += p.g; e.a += p.a; who.set(p.n.toLowerCase(), e); }
  }
  const ps = [...who.values()];
  return { ...t, winPct: t.gp ? Math.round(t.w / t.gp * 100) : 0, scorer: ps.sort((a, b) => b.g - a.g)[0], assister: ps.sort((a, b) => b.a - a.a)[0], people: ps.length };
}

export const gd = (n: number): string => (n > 0 ? '+' + n : String(n));

/** JSON for the "what if" picker (#bn-data); '<' escaped so it can sit in a script tag. */
export function burnerDataJson(list: BurnerClub[]): string {
  const data = { norex: { name: clubStats.name, rec: { gp: clubStats.gp, w: clubStats.w, d: clubStats.d, l: clubStats.l, gf: clubStats.gf, ga: clubStats.ga }, players: homePlayers.map((p) => ({ n: p.n, gp: p.gp, g: p.goals, a: p.assists, motm: p.mom, rating: p.rating })) },
    burners: list.map((b) => ({ id: b.id, name: b.name, rec: { gp: b.stats.gp, w: b.stats.w, d: b.stats.d, l: b.stats.l, gf: b.stats.gf, ga: b.stats.ga }, players: b.stats.players.map((p) => ({ n: p.n, gp: p.gp, g: p.g, a: p.a, motm: p.motm, rating: p.rating })) })) };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

import type { Match, Player } from '../data';
export const lineLabel = (p: { line?: string }): string => ({ GK: 'GK', DEF: 'DEF', MID: 'MID', FWD: 'FWD' } as Record<string, string>)[p.line ?? ''] ?? '';
export const initials = (n: string): string => n.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
export const cardTier = (o: number | null): 'icon' | 'gold' | 'silver' | 'bronze' | 'plain' => ((o ?? 0) >= 88 ? 'icon' : (o ?? 0) >= 80 ? 'gold' : (o ?? 0) >= 70 ? 'silver' : (o ?? 0) > 0 ? 'bronze' : 'plain');
/** The six numbers on a player card face. */
export const cardStats = (p: Player): [string | number, string][] => [
  [p.goals, 'GLS'], [p.assists, 'AST'], [p.rating ? p.rating.toFixed(1) : '—', 'RAT'],
  [p.pass != null ? p.pass + '%' : '—', 'PAS'], [p.tackleRate != null ? p.tackleRate + '%' : '—', 'TKL'], [p.gp ?? '—', 'GP'],
];
export type MatchTag = [emoji: string, label: string];
/** Small emoji tags for a match (hat-trick, clean sheet, thrashing ...). */
export function matchTags(m: Match): MatchTag[] {
  const L = m.lines || [], t: MatchTag[] = [], margin = m.gf - m.ga;
  const hat = L.find((l) => l.goals >= 3); if (hat) t.push(['🎩', `Hat-trick · ${hat.n}`]);
  else if (L.some((l) => l.goals === 2)) t.push(['✌️', 'Brace']);
  if (m.ga === 0) t.push(['🧤', 'Clean sheet']);
  if (m.gf >= 5) t.push(['🔥', `${m.gf} goals scored`]);
  if (margin >= 4) t.push(['💥', 'Thrashing']);
  if (m.res === 'D' && m.gf >= 2) t.push(['🎭', 'Goal-fest draw']);
  if (m.res === 'W' && margin === 1) t.push(['😅', 'Narrow win']);
  if (m.res === 'L' && margin <= -3) t.push(['🥶', 'Heavy defeat']);
  if (L.some((l) => l.mom)) t.push(['🏅', 'Man of the match']);
  if (L.some((l) => l.rating >= 9)) t.push(['⭐', 'A 9+ performance']);
  if (m.type === 'playoffMatch') t.push(['🏟️', 'Playoff']);
  return t;
}
export const CREST_CDN = 'https://eafc24.content.easports.com/fifa/fltOnlineAssets/24B23FDE-7835-41C2-87A2-F453DFDB2E82/2024/fcweb/crests/256x256/l';

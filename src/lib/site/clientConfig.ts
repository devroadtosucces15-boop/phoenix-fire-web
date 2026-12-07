// The data the browser scripts read from window: NOREX_* globals (the names are a contract with the shared scripts), the club blob and the effects budget.
import { cfg, clubStats, players } from '../data';
import { ICON } from './icons';
import { HASH_TABLE, PAGE_MAP, KEEP_ID } from './linkmap';
import { MAP } from './nav';

export function clientConfigScript(opts: { group: string; page: string; title: string; data?: Record<string, unknown> }): string {
  const { group, page, title, data = {} } = opts;
  const club = {
    club: clubStats.name,
    brand: cfg.siteTitle,
    slug: String(cfg.siteTitle ?? 'club').toLowerCase().replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'club',
    links: {
      discord: cfg.discord?.guildId ? `https://discord.com/channels/${cfg.discord.guildId}` : '',
      botPortal: cfg.discord?.botPortal || '',
      apply: cfg.discord?.applyLink && cfg.discord.applyLink !== '#' ? cfg.discord.applyLink : '',
      youtube: cfg.streams?.youtube || '',
      twitch: cfg.streams?.twitch || '',
    },
    group, page, title,
    nav: MAP.map((g) => ({ k: g.k, l: g.l, href: g.href, subs: g.subs })),
    players: players.map((p) => ({ k: p.k, id: p.id, n: p.n, hot: p.hot || undefined, cold: p.cold || undefined, formAvg: p.formAvg ?? undefined, ovr: p.ovr, line: p.line, goals: p.goals, assists: p.assists, rating: p.rating, gp: p.gp, arch: p.arch })),
    ...data,
  };
  return `window.NOREX_API=${JSON.stringify(cfg.members?.api ?? null)};window.NOREX_ROOT='';window.NOREX_SW='sw.js';window.NOREX_ICONS=${JSON.stringify(ICON)};window.NOREX_LINKS=${JSON.stringify({ map: HASH_TABLE, pages: PAGE_MAP, keep: [...KEEP_ID] })};window.NOREX=${JSON.stringify(club)}`;
}
export const effectsScript = () => `window.PHOENIX_FX=${JSON.stringify(cfg.effects ?? null)};`;

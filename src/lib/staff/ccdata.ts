// Build-time values of the Control Center page (ported from next/pages/hub.mjs).
import { SECTIONS, TOOLS, LEGACY_HASH } from './staffmanifest';
import { usualXI, players } from '../data';
import formationsJson from '../data/formations.json';

export const CC_HREF = 'staff-controlcenter.html';
/** every id the shell understands is an alias of the main column (PhoenixDeeplink) */
export const DL_TOKENS = [...new Set([...SECTIONS.map(([id]: any) => 'deck-' + id), ...TOOLS.map((t: any) => t.id), ...Object.values(LEGACY_HASH).flatMap((m: any) => Object.keys(m).filter(Boolean))])].join(' ');
/** the moved pages' mounts: [tool id, mount id] */
export const PG_MOUNTS: [string, string][] = [['schedule', 'scLive'], ['dugout', 'dgLive'], ['desk', 'dkLive'], ['content', 'ctLive'], ['insights', 'ixLive'], ['artwork', 'csstaff']];
/** window.NOREX extras for the Dugout and Card artwork scripts */
export const ccData = () => ({ full: players, formations: (formationsJson as any).formations, xi: Object.fromEntries(Object.entries(usualXI()).map(([s, p]) => [s, p?.k])) });

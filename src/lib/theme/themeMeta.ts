import fs from 'node:fs';
import path from 'node:path';
import { cfg } from '../data';

/** Theme-specific page content that is not a colour or a name (for example the star row in the home hero). */
export interface ThemeMeta { name: string; hero?: { stars?: number } }
let cached: ThemeMeta | null = null;
export function themeMeta(): ThemeMeta {
  if (cached) return cached;
  const name = String(cfg.theme ?? 'phoenix');
  const file = path.join(process.env.PF_ROOT || process.cwd(), 'src/styles/themes', `${name}.theme.json`);
  cached = JSON.parse(fs.readFileSync(file, 'utf8')) as ThemeMeta;
  return cached;
}

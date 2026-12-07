import fs from 'node:fs';
import path from 'node:path';

interface ColorRule { from: string; to: string; ignoreCase: boolean }
interface NameRule { pattern: string; flags: string; to: string; assetsOnly?: boolean }
interface ThemeFile { name: string; colors: ColorRule[]; names: NameRule[]; skipFiles: string }

const cache = new Map<string, { colors: [RegExp, string][]; names: [RegExp, string, boolean][]; skip: string }>();
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function load(theme: string) {
  let t = cache.get(theme);
  if (t) return t;
  const file = path.join(process.env.PF_ROOT || process.cwd(), 'src/styles/themes', `${theme}.theme.json`);
  const raw = JSON.parse(fs.readFileSync(file, 'utf8')) as ThemeFile;
  t = {
    colors: raw.colors.map((c) => [new RegExp(esc(c.from), c.ignoreCase ? 'gi' : 'g'), c.to] as [RegExp, string]),
    names: raw.names.map((n) => [new RegExp(n.pattern, n.flags), n.to, !!n.assetsOnly] as [RegExp, string, boolean]),
    skip: raw.skipFiles,
  };
  cache.set(theme, t);
  return t;
}

/** Remap the base palette (colours) and the base club name to the active theme. */
export function applyTheme(text: string, theme: string, kinds: { colors?: boolean; names?: boolean; html?: boolean } = { colors: true, names: true }): string {
  const t = load(theme);
  if (kinds.colors !== false) for (const [re, to] of t.colors) text = text.replace(re, to);
  if (kinds.names !== false) for (const [re, to, assetsOnly] of t.names) if (!(assetsOnly && kinds.html)) text = text.replace(re, to);
  return text;
}
export const themeSkips = (theme: string, file: string) => file.includes(load(theme).skip);
